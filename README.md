# SBA 7(a) Acquisition Underwriting Reference (SOP 50 10 8.1)

Open-source TypeScript formulas for SBA 7(a) business acquisition underwriting under **SBA SOP 50 10 8.1** (effective October 1, 2026), maintained by [ProFormaPlan](https://www.proformaplan.com).

## Live Acquisition Underwriting Desk

Run an instant **Deal Reality Check** on a seller CIM, BizBuySell listing, or QuickBooks P&L at **[proformaplan.com](https://www.proformaplan.com)**:

- **Historical DSCR vs. SOP 50 10 8.1 (1.25x minimum):** Separates seller headline SDE from lender-adjusted cash flow after buyer replacement salary.
- **Add-Back Risk Audit:** Flags discretionary personal expenses and projected synergies that SBA PLP underwriters routinely haircut or disallow.
- **Max Bankable Purchase Price:** Solves for the highest purchase price that clears 1.25x historical DSCR and shows standby seller-note structures that bridge valuation gaps.
- **Full-Standby Equity Injection Check:** Verifies the 10% minimum equity injection floor and life-of-loan full-standby seller note compliance.

## Key SOP 50 10 8.1 Change-of-Ownership Benchmarks

| Metric | SOP 50 10 8.1 Benchmark |
| --- | --- |
| Minimum Historical DSCR (Acquisitions & Buyouts) | **1.25x** (based on historical cash flow, not projections) |
| Minimum Total Equity Injection | **10%** of total project cost |
| Qualifying Standby Seller Note | **Full standby (no P&I) for the life of the SBA loan**, capped at 50% of required equity (5% max with >=5% buyer cash) |
| Standard Non-Real-Estate 7(a) Amortization | **10 years (120 months)** |

## Included Formula Modules (`src/`)

- `src/acquisition.ts` — Core acquisition DSCR, buyer cash-on-cash return, equity injection, and SBA 7(a) debt service math
- `src/sbaLoan.ts` — SBA 7(a) monthly amortization and statutory guarantee fee schedule
- `src/breakeven.ts` — Unit-economics break-even helper

## Complete Lender-Ready Deal Kits

For populated 7-tab formula-linked Excel underwriting models (`.xlsx`), 120-month standby seller-note waterfalls, 5x5 price/rate sensitivity matrices, and lender-ready SBA 7(a) Credit Memos (`.docx` + `.pdf`), visit **[www.proformaplan.com](https://www.proformaplan.com)**.

*Disclaimer: ProFormaPlan provides financial modeling software for informational and preparation purposes. It is not a CPA firm, law firm, or SBA lender, and does not guarantee loan approval.*
