# Global lessons

## 2026-12-21 - Single metrics file + reconciliation checks for generated reports

- Date: 2026-12-21
- Project: Walmart Repricer Research (data analysis pipeline)
- Tech Stack: Python 3.14, pandas 3.0.6, Markdown + xlsx outputs
- Issue/Correction: Hand-copied numbers and a placeholder slipped into a generated executive report; a check register figure disagreed with the body by rounding.
- Root Cause: Report text was written separately from the computed metrics and not read back against the checks.
- Prevention Rule: One machine-readable `summary_metrics.json` feeds every chart/table/sentence; re-read exported files and assert row counts and sums against it; grep rendered Markdown for placeholders before delivery.
- Example: `tasks/rb_checks.py` reconciles export counts/sums to `summary_metrics.json` (101 checks, 0 FAIL).

## 2026-12-21 - Use the latest point-in-time state, not stale flags, for current status

- Date: 2026-12-21
- Project: Walmart Repricer Research
- Tech Stack: Python, pandas
- Issue/Correction: PIR `Buybox Win Percentage` and `Buy Box Eligible` disagreed with the 12:43 BuyBox snapshot on a minority of SKUs (539 snapshot winners flagged ineligible; 1,722 PIR-0% SKUs won).
- Root Cause: PIR flags are rolling/price-dependent; the snapshot is the point-in-time truth.
- Prevention Rule: Anchor "current state" to the most recent observation with a precise timestamp; keep older summary flags as prioritisation signals, not hard filters, and state the conflict count.
- Example: Master uses `IsSellerBuyBoxWinner` from `BuyBox_12-21T124318.csv`; eligibility flag is a split/priority column only.
