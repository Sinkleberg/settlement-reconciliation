"""Acceptance checks for cash timing, disputes, source keys and SQLite recovery."""

import csv
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sqlite3
import tempfile
import unittest

from ledger import ROOT, SAMPLE, apply, inspect
from model import load_sources, reconcile
from proof import run


def fixture(profile):
    rows, _, _ = load_sources(SAMPLE, profile)
    return rows


class SettlementTests(unittest.TestCase):
    def temp(self):
        folder = tempfile.TemporaryDirectory(prefix="settlement-test-")
        self.addCleanup(folder.cleanup)
        return Path(folder.name)

    def test_first_close_and_split_amounts(self):
        report = reconcile(fixture("corrected"))
        first = report["closes"][0]
        expected = {"opening_cents": 0, "net_activity_cents": 38350, "newly_verified_cents": 14250, "ending_cents": 24100,
                    "unissued_cents": -360, "pending_cents": 24460, "held_cents": 0, "cumulative_verified_cents": 14250}
        self.assertEqual(expected, first["processor_bridge"])
        self.assertEqual(
            [("000101", "P-0001", 15000), ("000101", "P-0002", 10000)],
            [(row["order_key"], row["payout_id"], row["cents"]) for row in report["split_capture"]],
        )
        pending = first["payouts"][1]
        self.assertEqual(("P-0002", "PENDING_BANK", []), (pending["payout_id"], pending["state"], pending["deposits"]))

    def test_october_processor_bank_bridge_and_chargeback_reversal(self):
        report = reconcile(fixture("corrected"))
        october = report["closes"][1]
        self.assertEqual({"capture": 46600, "fee": -1398, "refund": -2800, "chargeback": 0, "reversal": 12000},
                         october["activity_cents"])
        self.assertEqual(54402, october["processor_bridge"]["net_activity_cents"])
        self.assertEqual(72100, october["processor_bridge"]["newly_verified_cents"])
        self.assertEqual(6402, october["processor_bridge"]["ending_cents"])
        self.assertEqual(78502, october["bank_bridge"]["posted_cents"])
        self.assertEqual(6402, october["bank_bridge"]["ending_held_cents"])
        dispute = next(row for row in october["payouts"] if row["payout_id"] == "P-0003")
        self.assertEqual([-12000, 12000], [item["cents"] for item in dispute["expected"][-2:]])
        self.assertEqual(11640, dispute["net_cents"])

    def test_same_individual_payout_totals_still_hold_wrong_allocations(self):
        bad, good = (reconcile(fixture(profile))["closes"][1] for profile in ("baseline", "corrected"))
        held = [row for row in bad["payouts"] if row["state"] == "HELD_ALLOCATION"]
        self.assertEqual([("P-0004", 18000, 18000), ("P-0005", 18000, 18000)],
                         [(row["payout_id"], row["claimed_cents"], row["bank_cents"]) for row in held])
        self.assertEqual(["000105", "000104"], [row["claimed"][0]["order_key"] for row in held])
        self.assertEqual(36000, good["bank_bridge"]["newly_verified_cents"] - bad["bank_bridge"]["newly_verified_cents"])
        self.assertEqual(78502, bad["bank_bridge"]["posted_cents"])

    def test_equal_amount_unlinked_bank_deposit_stays_held(self):
        close = reconcile(fixture("corrected"))["closes"][1]
        unknown, = close["unlinked_bank_rows"]
        waiting = next(row for row in close["payouts"] if row["payout_id"] == "P-0006")
        self.assertEqual(("P-9999", 6402, "HELD_UNKNOWN_REFERENCE"), (unknown["payout_ref"], unknown["cents"], unknown["state"]))
        self.assertEqual(("PENDING_BANK", 0, 6402), (waiting["state"], waiting["bank_cents"], waiting["net_cents"]))

    def test_partial_bank_deposit_is_held_until_it_matches_exactly(self):
        data = fixture("corrected")
        data["bank"] = [row for row in data["bank"] if row[0] != "B-0003"]
        close = reconcile(data)["closes"][1]
        partial = next(row for row in close["payouts"] if row["payout_id"] == "P-0002")
        self.assertEqual(("HELD_BANK_AMOUNT", 12000, 24460), (partial["state"], partial["bank_cents"], partial["net_cents"]))
        self.assertEqual(12000, close["bank_bridge"]["known_held_cents"])

    def test_invalid_reversal_and_duplicate_bank_id_fail_closed(self):
        staged = fixture("corrected")
        at = next(i for i,row in enumerate(staged["processor"]) if row[0] == "EV-009")
        event = staged["processor"][at]
        staged["processor"][at] = (*event[:-1], "EV-007")
        with self.assertRaisesRegex(ValueError, "earlier chargeback"):
            reconcile(staged)
        staged = fixture("corrected")
        staged["bank"].append(staged["bank"][0])
        with self.assertRaises(sqlite3.IntegrityError):
            reconcile(staged)

    def test_real_crash_retry_and_byte_identical_replay(self):
        output = run(self.temp())
        self.assertEqual(73, output["crash"]["exit_code"])
        self.assertTrue(output["crash"]["prior_file_preserved"])
        self.assertEqual(4, output["crash"]["before_commit_probe"]["pending_mutations"])
        self.assertEqual({"revisions": 1, "closes": 2, "pointer": 1}, output["crash"]["after"])
        self.assertEqual({"revisions": 2, "closes": 4, "pointer": 2}, output["recovery"]["after"])
        self.assertEqual({"status": "unchanged", "sqlite_mutations": 0, "file_byte_identical": True}, output["replay"])
        self.assertEqual(86350, output["independent_controls"]["bank_verified_cumulative_cents"])

    def test_changed_same_generation_does_not_overwrite_review(self):
        scratch = self.temp()
        db, source = scratch / "profile.sqlite", scratch / "source"
        shutil.copytree(SAMPLE, source)
        old = apply(db, source, "baseline")["state"]
        claims = source / "claims-baseline.csv"
        with claims.open(encoding="utf-8", newline="") as handle:
            rows = list(csv.reader(handle))
        with claims.open("w", encoding="utf-8", newline="") as handle:
            csv.writer(handle).writerows([rows[0], *reversed(rows[1:])])
        previous = sha256(db.read_bytes()).hexdigest()
        with self.assertRaisesRegex(ValueError, "Older, skipped or changed"):
            apply(db, source, "baseline")
        self.assertEqual(old, inspect(db))
        self.assertEqual(previous, sha256(db.read_bytes()).hexdigest())

    def test_packaged_evidence_reproduces_from_exact_sources(self):
        saved = json.loads((ROOT / "evidence/result.json").read_bytes())
        fresh = run(self.temp())
        self.assertRegex(saved.pop("sqlite_version"), r"^3\.[0-9]+\.[0-9]+$")
        self.assertRegex(fresh.pop("sqlite_version"), r"^3\.[0-9]+\.[0-9]+$")
        self.assertEqual(saved, fresh)
        for state in (saved["baseline"], saved["corrected"]):
            for name, record in state["source_sha256"].items():
                self.assertEqual(record["sha256"], sha256((SAMPLE / name).read_bytes()).hexdigest())


if __name__ == "__main__":
    unittest.main()
