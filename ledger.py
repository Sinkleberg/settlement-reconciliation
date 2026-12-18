"""Versioned SQLite settlement review. A prior close survives an interrupted retry."""

import argparse
from contextlib import closing
import csv
import json
from pathlib import Path
import sqlite3

from model import CLOSES, PROFILES, load_sources, reconcile


ROOT = Path(__file__).resolve().parent
SAMPLE = ROOT / "sample"
SCHEMA = """
CREATE TABLE revision (
    generation INTEGER PRIMARY KEY, profile TEXT NOT NULL, fingerprint TEXT NOT NULL UNIQUE,
    source_json TEXT NOT NULL, split_json TEXT NOT NULL
) STRICT;
CREATE TABLE close_snapshot (
    generation INTEGER NOT NULL REFERENCES revision(generation), cutoff TEXT NOT NULL,
    body TEXT NOT NULL, PRIMARY KEY (generation, cutoff)
) STRICT;
CREATE TABLE current_revision (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    generation INTEGER NOT NULL REFERENCES revision(generation)
) STRICT;
"""


def compact(value):
    return json.dumps(value, ensure_ascii=True, sort_keys=True, separators=(",", ":"))


def snapshot(db):
    selected = db.execute("""
        SELECT r.generation,r.profile,r.fingerprint,r.source_json,r.split_json FROM revision AS r
        JOIN current_revision AS c USING (generation)
    """).fetchone()
    if selected is None:
        return None
    generation, profile, fingerprint, sources, splits = selected
    closes = [json.loads(body) for body, in db.execute(
        "SELECT body FROM close_snapshot WHERE generation=? ORDER BY cutoff", (generation,),
    )]
    if tuple(row["cutoff"] for row in closes) != CLOSES:
        raise ValueError("Current revision is missing a close snapshot.")
    return {"generation": generation, "profile": profile, "fingerprint": fingerprint,
            "source_sha256": json.loads(sources), "closes": closes, "split_capture": json.loads(splits)}


def apply(database, source, profile, before_commit=None):
    # Validate and fingerprint source bytes before acquiring the output lock.
    staged, sources, fingerprint = load_sources(source, profile)
    generation = PROFILES[profile]
    with closing(sqlite3.connect(database, timeout=3, isolation_level=None)) as db:
        db.execute("PRAGMA foreign_keys = ON")
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='revision'").fetchone() is None:
            db.executescript("BEGIN IMMEDIATE; " + SCHEMA.replace("CREATE TABLE ", "CREATE TABLE IF NOT EXISTS ") + " COMMIT;")
        db.execute("BEGIN IMMEDIATE")
        try:
            last = snapshot(db)
            if last and generation == last["generation"] and fingerprint == last["fingerprint"]:
                result = {"status": "unchanged", "database_mutations": db.total_changes, "state": last}
            else:
                expected_generation = 1 if not last else last["generation"] + 1
                if generation != expected_generation:
                    raise ValueError("Older, skipped or changed source generation. Use the next approved input profile.")
                report = reconcile(staged)
                db.execute("INSERT INTO revision VALUES (?,?,?,?,?)",
                           (generation, profile, fingerprint, compact(sources), compact(report["split_capture"])))
                db.executemany("INSERT INTO close_snapshot VALUES (?,?,?)",
                               [(generation, row["cutoff"], compact(row)) for row in report["closes"]])
                db.execute("""
                    INSERT INTO current_revision (singleton,generation) VALUES (1,?)
                    ON CONFLICT(singleton) DO UPDATE SET generation=excluded.generation
                    """, (generation,))
                result = {"status": "updated", "database_mutations": db.total_changes, "state": snapshot(db)}
                if before_commit is not None:
                    before_commit({"generation": result["state"]["generation"], "pending_mutations": db.total_changes,
                                   "pending_closes": len(result["state"]["closes"])})
            db.commit()
            return result
        except BaseException:
            db.rollback()
            raise


def inspect(database):
    if not database.is_file():
        raise ValueError("No ledger exists at the selected path.")
    with closing(sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        return snapshot(db)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--db", required=True, type=Path, help="SQLite path outside the source data.")
    cli.add_argument("--sample", default=SAMPLE, type=Path)
    action = cli.add_subparsers(dest="command", required=True)
    run = action.add_parser("apply")
    run.add_argument("profile", choices=PROFILES)
    action.add_parser("inspect")
    args = cli.parse_args()
    try:
        if args.db.resolve().is_relative_to(args.sample.resolve()):
            raise ValueError("Put the ledger outside the source data.")
        answer = apply(args.db, args.sample, args.profile) if args.command == "apply" else inspect(args.db)
        print(json.dumps(answer, indent=2, ensure_ascii=True))
    except (OSError, ValueError, csv.Error, sqlite3.Error) as error:
        cli.exit(1, f"Settlement review rejected: {error}\n")


if __name__ == "__main__":
    main()
