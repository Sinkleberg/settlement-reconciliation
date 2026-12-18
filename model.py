"""Read and reconcile fictional settlement sources at order, event, payout and bank grain."""

from contextlib import closing
import csv
from datetime import date
from hashlib import sha256
import io
import json
import re
import sqlite3


CLOSES = ("2026-09-30", "2026-10-31")
KINDS = ("capture", "fee", "refund", "chargeback", "reversal")
PROFILES = {"baseline": 1, "corrected": 2}
SPECS = {
    "orders": ("order_key", "order_date", "depot", "gross_cents"),
    "processor": ("event_id", "order_key", "posted_on", "kind", "cents", "reference"),
    "payouts": ("payout_id", "issued_on", "net_cents"),
    "remittance": ("payout_id", "event_id", "cents"),
    "claims": ("payout_id", "event_id", "cents"),
    "bank": ("bank_id", "posted_on", "payout_ref", "cents"),
}
KEYS = {
    "order_key": r"[0-9]{6}", "event_id": r"EV-[0-9]{3}", "reference": r"EV-[0-9]{3}",
    "payout_id": r"P-[0-9]{4}", "payout_ref": r"P-[0-9]{4}", "bank_id": r"B-[0-9]{4}",
}

SCHEMA = """
PRAGMA foreign_keys = ON;
CREATE TABLE orders (order_key TEXT PRIMARY KEY, order_date TEXT NOT NULL,
    depot TEXT NOT NULL, gross_cents INTEGER NOT NULL CHECK (gross_cents > 0)) STRICT;
CREATE TABLE processor (event_id TEXT PRIMARY KEY, order_key TEXT NOT NULL REFERENCES orders,
    posted_on TEXT NOT NULL, kind TEXT NOT NULL, cents INTEGER NOT NULL CHECK (cents <> 0),
    reference TEXT REFERENCES processor DEFERRABLE INITIALLY DEFERRED) STRICT;
CREATE TABLE payouts (payout_id TEXT PRIMARY KEY, issued_on TEXT NOT NULL,
    net_cents INTEGER NOT NULL CHECK (net_cents > 0)) STRICT;
CREATE TABLE remittance (payout_id TEXT NOT NULL REFERENCES payouts, event_id TEXT NOT NULL REFERENCES processor,
    cents INTEGER NOT NULL CHECK (cents <> 0), PRIMARY KEY(payout_id,event_id)) STRICT;
CREATE TABLE claims (payout_id TEXT NOT NULL REFERENCES payouts, event_id TEXT NOT NULL REFERENCES processor,
    cents INTEGER NOT NULL CHECK (cents <> 0), PRIMARY KEY(payout_id,event_id)) STRICT;
CREATE TABLE bank (bank_id TEXT PRIMARY KEY, posted_on TEXT NOT NULL, payout_ref TEXT NOT NULL,
    cents INTEGER NOT NULL CHECK (cents > 0)) STRICT;
"""


def require(condition, message):
    if not condition:
        raise ValueError(message)


def values(name, raw):
    if name == "reference" and raw == "":
        return None
    require(raw and raw == raw.strip(), f"Blank or untrimmed value for {name}.")
    if name in KEYS:
        require(re.fullmatch(KEYS[name], raw), f"Malformed {name}.")
    if name.endswith("_on") or name == "order_date":
        require(date.fromisoformat(raw).isoformat() == raw, f"Expected ISO date in {name}.")
    if name == "cents" or name.endswith("_cents"):
        require(re.fullmatch(r"-?(?:0|[1-9][0-9]{0,8})", raw), f"Expected integer cents in {name}.")
        return int(raw)
    if name == "kind":
        require(raw in KINDS, "Unknown processor event type.")
    return raw


def load_sources(folder, profile):
    require(profile in PROFILES, "Unknown source profile.")
    confirmed, receipts = {}, {}
    for table, names in SPECS.items():
        filename = (f"claims-{profile}" if table == "claims" else table) + ".csv"
        data = (folder / filename).read_bytes()
        reader = csv.reader(io.StringIO(data.decode("utf-8-sig"), newline=""), strict=True)
        require(next(reader, None) == list(names), f"Unexpected fields in {filename}.")
        rows = []
        for row in reader:
            require(len(row) == len(names), f"Wrong row width in {filename} at line {reader.line_num}.")
            rows.append(tuple(values(name, raw) for name, raw in zip(names, row)))
        require(rows, f"Expected records in {filename}.")
        confirmed[table] = rows
        receipts[filename] = {"sha256": sha256(data).hexdigest(), "records": len(rows)}
    canonical = json.dumps({"profile": profile, "sha256": receipts}, sort_keys=True)
    return confirmed, receipts, sha256(canonical.encode("ascii")).hexdigest()


def first(db, sql):
    return db.execute(sql).fetchone()


def validate(db):
    require(not first(db, """
        SELECT o.order_key FROM orders AS o LEFT JOIN processor AS e
        ON e.order_key = o.order_key AND e.kind = 'capture'
        GROUP BY o.order_key HAVING COUNT(e.event_id) <> 1 OR SUM(e.cents) <> o.gross_cents
    """), "Captures do not tie to the independent order export.")
    require(not first(db, """
        SELECT e.event_id FROM processor AS e JOIN orders AS o USING (order_key)
        WHERE e.posted_on < o.order_date OR (e.kind IN ('capture','reversal')) <> (e.cents > 0)
    """), "Event date or sign conflicts with the order.")
    require(not first(db, """
        SELECT e.event_id FROM processor AS e LEFT JOIN processor AS original ON original.event_id = e.reference
        WHERE (e.kind <> 'reversal' AND e.reference IS NOT NULL)
          OR (e.kind = 'reversal' AND (original.event_id IS NULL OR original.kind <> 'chargeback'
            OR original.order_key <> e.order_key OR original.posted_on > e.posted_on))
    """), "A reversal must reference an earlier chargeback on the same order.")
    require(not first(db, """
        SELECT parent.event_id FROM processor AS child JOIN processor AS parent ON parent.event_id = child.reference
        GROUP BY parent.event_id HAVING SUM(child.cents) > -parent.cents
    """), "Reversed amount exceeds the source chargeback.")
    require(not first(db, """
        SELECT order_key FROM (
          SELECT order_key, SUM(CASE WHEN kind = 'fee' THEN 0 ELSE cents END) OVER (
              PARTITION BY order_key ORDER BY posted_on, event_id
          ) AS running FROM processor
        ) WHERE running < 0
    """), "Principal debits exceed the captured amount at their posting dates.")
    require(not first(db, """
        SELECT p.payout_id FROM payouts AS p LEFT JOIN remittance AS r USING (payout_id)
        GROUP BY p.payout_id HAVING COUNT(r.event_id) = 0 OR SUM(r.cents) <> p.net_cents
    """), "Approved remittance does not tie to the payout header.")
    require(not first(db, """
        SELECT r.event_id FROM remittance AS r JOIN processor AS e USING (event_id)
        JOIN payouts AS p USING (payout_id)
        WHERE p.issued_on < e.posted_on OR (r.cents > 0) <> (e.cents > 0)
    """), "Approved remittance has a premature allocation or the wrong sign.")
    require(not first(db, """
        SELECT r.event_id FROM remittance AS r JOIN processor AS e USING (event_id)
        GROUP BY r.event_id HAVING ABS(SUM(r.cents)) > ABS(e.cents)
    """), "Approved remittance over-allocates a processor event.")


def group_rows(db, sql, group):
    groups = {}
    for row in db.execute(sql):
        groups.setdefault(row[group], []).append(dict(row))
    return groups


def payout_rows(db, cutoff):
    detail = "SELECT payout_id,event_id,order_key,a.cents FROM {} AS a JOIN processor USING(event_id) ORDER BY payout_id,event_id"
    intended = group_rows(db, detail.format("remittance"), "payout_id")
    claimed = group_rows(db, detail.format("claims"), "payout_id")
    bank = {}
    for row in db.execute("SELECT * FROM bank WHERE posted_on <= ? ORDER BY posted_on,bank_id", (cutoff,)):
        bank.setdefault(row["payout_ref"], []).append(dict(row))
    payouts = []
    for header in db.execute("SELECT * FROM payouts WHERE issued_on <= ? ORDER BY issued_on,payout_id", (cutoff,)):
        record = dict(header)
        payout = header["payout_id"]
        expected, actual = intended[payout], claimed.get(payout, [])
        deposits = bank.pop(payout, [])
        deposit_sum = sum(item["cents"] for item in deposits)
        if expected != actual:
            state = "HELD_ALLOCATION"
        elif not deposits:
            state = "PENDING_BANK"
        elif any(item["posted_on"] < header["issued_on"] for item in deposits):
            state = "HELD_BANK_TIMING"
        elif deposit_sum != header["net_cents"]:
            state = "HELD_BANK_AMOUNT"
        else:
            state = "CLEARED"
        payouts.append({**record, "state": state, "expected": expected, "claimed": actual, "deposits": deposits,
                        "bank_cents": deposit_sum, "claimed_cents": sum(item["cents"] for item in actual)})
    all_refs = {row["payout_id"] for row in db.execute("SELECT payout_id FROM payouts")}
    orphans = [{**row, "state": "HELD_EARLY_REFERENCE" if ref in all_refs else "HELD_UNKNOWN_REFERENCE"}
               for ref, rows in bank.items() for row in rows]
    return payouts, orphans


def calculate_close(db, cutoff, prior):
    after = prior["cutoff"] if prior else "0000-00-00"
    opening = prior["processor_bridge"]["ending_cents"] if prior else 0
    bank_opening = prior["bank_bridge"]["ending_held_cents"] if prior else 0
    prev_paid = prior["processor_bridge"]["cumulative_verified_cents"] if prior else 0
    activity = dict.fromkeys(KINDS, 0)
    activity.update(dict(db.execute("""
        SELECT kind,SUM(cents) FROM processor WHERE posted_on > ? AND posted_on <= ? GROUP BY kind
    """, (after, cutoff)).fetchall()))
    net = sum(activity.values())
    payouts, orphans = payout_rows(db, cutoff)
    verified = sum(row["net_cents"] for row in payouts if row["state"] == "CLEARED")
    prior_cleared = {row["payout_id"] for row in prior["payouts"] if row["state"] == "CLEARED"} if prior else set()
    require(prior_cleared <= {row["payout_id"] for row in payouts if row["state"] == "CLEARED"},
            "A previously verified payout now conflicts within this close series.")
    current_clear = verified - prev_paid
    remaining = opening + net - current_clear
    available = db.execute("SELECT COALESCE(SUM(cents),0) FROM processor WHERE posted_on <= ?", (cutoff,)).fetchone()[0]
    issued = sum(item["net_cents"] for item in payouts)
    unissued = available - issued
    pending = sum(item["net_cents"] for item in payouts if item["state"] == "PENDING_BANK")
    held = sum(item["net_cents"] for item in payouts if item["state"].startswith("HELD_"))
    require(remaining == unissued + pending + held, "Ending processor timing categories do not reconcile.")
    bank_current = db.execute("SELECT COALESCE(SUM(cents),0) FROM bank WHERE posted_on > ? AND posted_on <= ?",
                              (after, cutoff)).fetchone()[0]
    known_held = sum(item["bank_cents"] for item in payouts if item["state"] != "CLEARED")
    unlinked = sum(item["cents"] for item in orphans)
    require(bank_opening + bank_current - current_clear == known_held + unlinked,
            "Bank held categories do not reconcile.")
    return {"cutoff": cutoff, "activity_cents": activity, "payouts": payouts, "unlinked_bank_rows": orphans,
            "processor_bridge": {"opening_cents": opening, "net_activity_cents": net, "newly_verified_cents": current_clear,
                                 "ending_cents": remaining, "unissued_cents": unissued, "pending_cents": pending,
                                 "held_cents": held, "cumulative_verified_cents": verified},
            "bank_bridge": {"opening_held_cents": bank_opening, "posted_cents": bank_current,
                            "newly_verified_cents": current_clear, "known_held_cents": known_held,
                            "unlinked_cents": unlinked, "ending_held_cents": known_held + unlinked}}


def reconcile(staged):
    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        db.executescript(SCHEMA)
        for table, rows in staged.items():
            fields = SPECS[table]
            db.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' for _ in fields)})", rows)
        db.commit()
        validate(db)
        found = []
        for cutoff in CLOSES:
            found.append(calculate_close(db, cutoff, found[-1] if found else None))
        splits = [dict(row) for row in db.execute("""
            SELECT e.order_key,e.event_id,r.payout_id,r.cents FROM processor AS e JOIN remittance AS r USING(event_id)
            WHERE e.kind = 'capture' AND e.event_id IN (
              SELECT event_id FROM remittance GROUP BY event_id HAVING COUNT(*) > 1
            ) ORDER BY e.event_id,r.payout_id
        """)]
    return {"closes": found, "split_capture": splits}
