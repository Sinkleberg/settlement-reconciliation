# Settlement reconciliation

![Two corrected payout allocations raise verified October deposits from 361 to 721 dollars while posted deposits stay fixed.](evidence/cover.png)

[Open the offline report](report.html) · [View the buyer preview](evidence/settlement-review.png) · [Inspect the recorded evidence](evidence/result.json)

This Python and SQLite example reconciles fictional order records, processor activity, remittance details, payout exports, and independent bank deposits. The review uses exact cents and payout references at the September and October 2026 cutoffs.

## Verified close bridge

| Corrected review (USD) | September | October |
| --- | ---: | ---: |
| Opening processor balance | $0.00 | $241.00 |
| Captures | $550.00 | $466.00 |
| Fees | ($16.50) | ($13.98) |
| Refunds | ($30.00) | ($28.00) |
| Chargebacks | ($120.00) | $0.00 |
| Chargeback reversals | $0.00 | $120.00 |
| Net current processor activity | $383.50 | $544.02 |
| Verified deposits applied | ($142.50) | ($721.00) |
| **Ending processor balance** | **$241.00** | **$64.02** |
| Bank deposits posted | $142.50 | $785.02 |
| Bank deposits on hold | $0.00 | $64.02 |

- September’s $241.00 balance combines one $244.60 pending payout and a $3.60 processor debit. P-0002 clears in October after two bank deposits of $120.00 and $124.60. The $3.60 debit nets against October activity from the related chargeback reversal. Order 000101 also splits its $250.00 capture across P-0001 and P-0002.
- In the baseline, P-0004 and P-0005 each matched a $180.00 bank deposit. Their claims assigned the wrong orders. The independently supplied [remittance](sample/remittance.csv) identified the swapped rows. The [corrected export](sample/claims-corrected.csv) cleared both, moving October verified cash from $361.00 to $721.00 while bank deposits posted stayed at $785.02.
- October still has a $64.02 pending payout, P-0006. Bank row B-0007 has the same amount but names unknown reference P-9999. The two balances remain open on their respective sides of the reconciliation.
- A worker exited after staging four SQLite changes and before commit. The earlier two closes survived byte for byte. Retrying saved both corrected snapshots. An identical replay made zero database mutations and preserved the SQLite file bytes.

## Five-minute review

1. Open the offline report. Check that September’s balance is $241.00 and October applies $721.00 in verified deposits. Find the split deposits underneath the bridge.
2. Switch from **Corrected review** to **Baseline with holds**. The October payout hold increases by $360.00, even though the posted bank amount stays fixed.
3. Find P-0004 in the [baseline claims](sample/claims-baseline.csv) and compare it with [approved remittance](sample/remittance.csv). Processor rows EV-013–015 belong to order 000105. P-0004 was due the rows for 000104.
4. Confirm why B-0007 stays held, then run the tests or read the recorded crash and replay outcomes in the evidence.

## Reproduce

Use Python 3.12+ with its standard SQLite module (SQLite 3.37+) and a pre-existing writable scratch directory. From this project:

```text
python -B proof.py --scratch <scratch-directory> --output <new-evidence-directory>
python -B -m unittest -v
```

The automated proof builds a fresh temporary database, applies the baseline, terminates a child inside the correction transaction, checks the prior state, reapplies the corrected source, and verifies a zero-write repeat. The public fixtures are unchanged by those commands. To inspect the persistent close model directly:

```text
python -B ledger.py --db <scratch-directory>/settlement.sqlite3 apply baseline
python -B ledger.py --db <scratch-directory>/settlement.sqlite3 apply corrected
python -B ledger.py --db <scratch-directory>/settlement.sqlite3 inspect
```

The source profiles fix the two close dates and their input files. A same-generation byte change, a skipped generation, or an older replay is rejected. Use a new scratch database to repeat the full progression. The optional `node report-smoke.cjs` command recreates the screenshot from the packaged evidence with already installed Playwright and Chromium. Set `SETTLEMENT_NODE_MODULES` and `SETTLEMENT_CHROMIUM` to existing local paths as needed.

## Scope

The source is fictional USD data with two closes, exact references, positive bank deposits, and separate approved remittance. Partial bank amounts stay held until the full reference total matches. Within each review, October cannot invalidate a payout cleared in September. FX, calendar rules beyond the supplied dated window, live vendor data, bank credentials, and professional bookkeeping were outside the demo.

## Three buyer-ready sentences

- I can build a reconciliation that follows order activity through fees, adjustments, split payouts, and independently posted deposits.
- In a fictional two-month close, I caught two wrong-order allocations even though both individual payout totals matched the bank.
- For a reporting pilot, I can show how unresolved cash stays on hold, then verify that a corrected refresh and safe replay leave clean audit evidence.
