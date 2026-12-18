"""Exercise a real process abort, verified recovery and a zero-write SQLite replay."""

import argparse
from contextlib import closing
import csv
from hashlib import sha256
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile

from ledger import ROOT, SAMPLE, apply, inspect


def check(condition, message):
    if not condition:
        raise AssertionError(message)


# Literal cash controls counted from the dated order, bank and remittance fixtures.
# Processor: opening, period activity, verified bank, ending, unissued, pending, held.
# Bank: opening held, posted in period, verified released, recognized held, unlinked, ending held.
EXPECTED = {
    ("baseline", "2026-09-30"): ((0, 38350, 14250, 24100, -360, 24460, 0), (0, 14250, 14250, 0, 0, 0)),
    ("corrected", "2026-09-30"): ((0, 38350, 14250, 24100, -360, 24460, 0), (0, 14250, 14250, 0, 0, 0)),
    ("baseline", "2026-10-31"): ((24100, 54402, 36100, 42402, 0, 6402, 36000), (0, 78502, 36100, 36000, 6402, 42402)),
    ("corrected", "2026-10-31"): ((24100, 54402, 72100, 6402, 0, 6402, 0), (0, 78502, 72100, 0, 6402, 6402)),
}
P_KEYS = ("opening_cents", "net_activity_cents", "newly_verified_cents", "ending_cents", "unissued_cents", "pending_cents",
          "held_cents")
B_KEYS = ("opening_held_cents", "posted_cents", "newly_verified_cents", "known_held_cents", "unlinked_cents", "ending_held_cents")
CRASH_CODE = """
import json
import os
import sys
from pathlib import Path
from ledger import apply
def terminate(marker):
    print(json.dumps(marker), flush=True)
    os._exit(73)
apply(Path(sys.argv[1]), Path(sys.argv[2]), "corrected", terminate)
"""


def independent_source_checks(baseline, corrected, sample):
    with (sample / "bank.csv").open(encoding="utf-8", newline="") as raw:
        independent = list(csv.DictReader(raw))
    verified_ids = {"P-0001", "P-0002", "P-0003", "P-0004", "P-0005"}
    final = sum(int(r["cents"]) for r in independent if r["payout_ref"] in verified_ids)
    check(final == 86350 == corrected["closes"][1]["processor_bridge"]["cumulative_verified_cents"],
          "Independent cumulative bank readback disagrees.")
    with (sample / "orders.csv").open(encoding="utf-8", newline="") as raw:
        orders = list(csv.DictReader(raw))
    check(sum(int(row["gross_cents"]) for row in orders) == 101600, "Independent gross orders disagree.")
    for state in (baseline, corrected):
        for close in state["closes"]:
            p = tuple(close["processor_bridge"][key] for key in P_KEYS)
            b = tuple(close["bank_bridge"][key] for key in B_KEYS)
            check((p, b) == EXPECTED[state["profile"], close["cutoff"]], "Close differs from literal cash control.")
        sept, october = state["closes"]
        p2 = next(row for row in sept["payouts"] if row["payout_id"] == "P-0002")
        later = next(row for row in october["payouts"] if row["payout_id"] == "P-0002")
        check(p2["state"] == "PENDING_BANK" and p2["bank_cents"] == 0,
              "September must not include subsequent receipts.")
        check(later["state"] == "CLEARED" and [row["cents"] for row in later["deposits"]] == [12000, 12460],
              "Split bank deposits must clear the single known payout in October.")
        orphan, = october["unlinked_bank_rows"]
        p6 = next(row for row in october["payouts"] if row["payout_id"] == "P-0006")
        check(orphan == {"bank_id": "B-0007", "posted_on": "2026-10-30", "payout_ref": "P-9999", "cents": 6402,
                         "state": "HELD_UNKNOWN_REFERENCE"} and p6["state"] == "PENDING_BANK"
              and orphan["cents"] == p6["net_cents"], "Unknown bank reference must stay held despite the same amount.")

    before = [row for row in baseline["closes"][1]["payouts"] if row["state"] == "HELD_ALLOCATION"]
    check([row["payout_id"] for row in before] == ["P-0004", "P-0005"],
          "The two wrong-order payouts were not held.")
    check(all(row["net_cents"] == row["claimed_cents"] == row["bank_cents"] == 18000 for row in before),
          "The wrong-order probe must preserve amounts individually as well as in aggregate.")
    check([{r["order_key"] for r in row["claimed"]} for row in before] == [{"000105"}, {"000104"}],
          "Wrong attribution was not the observed candidate evidence.")
    keys = [(row["payout_id"], row["cents"]) for row in corrected["split_capture"]]
    check(keys == [("P-0001", 15000), ("P-0002", 10000)], "Split order allocations disagree.")
    return {"bank_verified_cumulative_cents": final, "orders_gross_cents": 101600,
            "controls_checked": len(EXPECTED), "equal_total_payouts_held": [row["payout_id"] for row in before]}


def counts(database):
    with closing(sqlite3.connect(database)) as db:
        return dict(zip(("revisions", "closes", "pointer"), db.execute("""
            SELECT (SELECT COUNT(*) FROM revision),(SELECT COUNT(*) FROM close_snapshot),
                   (SELECT generation FROM current_revision)
        """).fetchone()))


def run(directory, sample=SAMPLE):
    database = directory / "settlement.sqlite3"
    baseline = apply(database, sample, "baseline")
    check(baseline["database_mutations"] == 4, "Unexpected initial write count.")
    before_crash = counts(database)
    prior_bytes = sha256(database.read_bytes()).hexdigest()
    process = subprocess.run(
        [sys.executable, "-B", "-c", CRASH_CODE, str(database), str(sample)], cwd=ROOT,
        capture_output=True, text=True, encoding="utf-8", timeout=10,
    )
    check(process.returncode == 73, f"Probe did not terminate as expected: {process.stderr}")
    working = json.loads(process.stdout)
    check(working == {"generation": 2, "pending_mutations": 4, "pending_closes": 2},
          "Crash must occur after the pointer and both snapshots are changed in the transaction.")
    after_crash = counts(database)
    check(before_crash == after_crash == {"revisions": 1, "closes": 2, "pointer": 1}
          and inspect(database) == baseline["state"], "Uncommitted writes survived process abort.")
    crash_preserved_bytes = sha256(database.read_bytes()).hexdigest() == prior_bytes
    check(crash_preserved_bytes, "Recovery did not restore the prior SQLite bytes.")

    recovered = apply(database, sample, "corrected")
    check(recovered["database_mutations"] == 4 and counts(database) == {"revisions": 2, "closes": 4, "pointer": 2},
          "Recovery must add one generation and two checkpoints.")
    verify = independent_source_checks(baseline["state"], recovered["state"], sample)
    before_replay = database.read_bytes()
    repeated = apply(database, sample, "corrected")
    same_file = before_replay == database.read_bytes()
    check(repeated["status"] == "unchanged" and repeated["database_mutations"] == 0 and same_file
          and repeated["state"] == recovered["state"], "Replay must have zero database mutations.")
    return {
        "schema_version": 1, "currency": "USD", "monetary_unit": "integer cents", "fictional": True,
        "sqlite_version": sqlite3.sqlite_version, "baseline": baseline["state"], "corrected": recovered["state"],
        "independent_controls": verify,
        "crash": {"exit_code": process.returncode, "before_commit_probe": working, "before": before_crash, "after": after_crash,
                  "prior_file_preserved": crash_preserved_bytes},
        "recovery": {"sqlite_mutations": recovered["database_mutations"], "after": counts(database)},
        "replay": {"status": repeated["status"], "sqlite_mutations": repeated["database_mutations"], "file_byte_identical": same_file},
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--scratch", type=Path, required=True)
    cli.add_argument("--output", type=Path, required=True)
    args = cli.parse_args()
    with tempfile.TemporaryDirectory(prefix="settlement-check-", dir=args.scratch) as directory:
        result = run(Path(directory))
    args.output.mkdir(parents=True, exist_ok=True)
    evidence = json.dumps(result, indent=2, sort_keys=True, ensure_ascii=True)
    (args.output / "result.json").write_text(evidence + "\n", encoding="utf-8", newline="\n")
    (args.output / "result.js").write_text("window.SETTLEMENT_RESULT = " + evidence + ";\n", encoding="utf-8", newline="\n")
    print("Two close bridges, same-total hold, subsequent clearance, crash rollback, and zero-write replay verified.")


if __name__ == "__main__":
    main()
