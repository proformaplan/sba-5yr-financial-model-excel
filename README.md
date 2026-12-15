# SBA 7(a) Acquisition Business Plan & 24-Month Financial Projections (SOP 50 10 8.1)

Open-source TypeScript underwriting formulas and a redacted 7-tab formula-linked Excel sample workbook (**24-month monthly + 5-year annual projections**) for SBA 7(a) business acquisitions under **SBA SOP 50 10 8.1** (effective October 1, 2026), maintained by [ProFormaPlan](https://www.proformaplan.com/).

## Downloadable Redacted Sample Lender Pack (`samples/`)

Inspect a real Commercial HVAC & Plumbing ($785,000 asking price) SBA 7(a) lender package generated under SOP 50 10 8.1:

- **[proformaplan-sample-hvac-785k-redacted.xlsx](./samples/proformaplan-sample-hvac-785k-redacted.xlsx)** - 7 formula-linked Excel tabs, 1,558 live formulas, bank-required **24-month monthly operating & cash flow projections** (Months 1-24) plus 5-year annual P&L, cash flow, and balance sheet, explicit financed SBA guaranty fee ($15,433.81), 120-month standby seller-note amortization waterfall, 5x5 Purchase Price x Interest Rate DSCR sensitivity matrix, and $0.00 balance sheet tie-out across Opening and Years 1 to 5.
- **[proformaplan-sample-acquisition-plan-hvac-785k.pdf](./samples/proformaplan-sample-acquisition-plan-hvac-785k.pdf)** - 3-page SBA 7(a) Acquisition Business Plan & LOI Reprice Letter showing how $24,000 in lender add-back haircuts drop seller headline DSCR from 1.41x to 1.20x and establish a $749,598 max bankable LOI price.

## Run a Free Deal Reality Check on Your Own Deal

Upload a broker CIM, QuickBooks P&L, or 3-year tax return PDF (or paste BizBuySell listing text) at **[www.proformaplan.com](https://www.proformaplan.com/)** to check:

- **Historical DSCR vs. SOP 50 10 8.1:** 1.25x minimum for Initial Acquisitions / Buyouts; 1.15x minimum for Same-NAICS Expansions.
- **Add-Back Risk Audit:** Flags discretionary personal expenses (50% haircut) and projected synergies (100% disallowed) that SBA PLP underwriters reject.
- **Financed SBA 7(a) Guaranty Fee & Sources/Uses Tie-Out:** Solves the exact financed guaranty fee so Total Sources equal Total Uses to the penny.
- **Max Bankable Purchase Price & Standby Seller Notes:** Computes the maximum purchase price clearing 1.25x historical DSCR and checks full-life standby seller-note equity credit under SOP 50 10 8.1.

## Key SOP 50 10 8.1 Change-of-Ownership Benchmarks

| Metric | SOP 50 10 8.1 Benchmark |
| --- | --- |
| Minimum Historical DSCR (Initial Acquisition) | **1.25x** (based on historical cash flow after buyer replacement salary) |
| Minimum Historical DSCR (Same-NAICS Expansion) | **1.15x** (0% equity option when existing entity meets criteria) |
| Minimum Total Equity Injection | **10%** of total project cost (minimum 5% buyer cash) |
| Qualifying Standby Seller Note | **Full standby (no P&I) for the life of the SBA loan**, capped at 50% of required equity (combined with non-cash equity) |
| Independent Business Valuation | **Required when financed goodwill/business amount exceeds $250,000** |
| Institutional Quality of Earnings (QoE) | **Common lender PLP threshold at $3,000,000+ purchase price** |
| Standard Non-Real-Estate 7(a) Amortization | **10 years (120 months)** |

## Included Formula Modules (`src/`)

- `src/acquisition.ts`: Core acquisition DSCR, buyer cash-on-cash return, equity injection, and SBA 7(a) debt service math.
- `src/sbaLoan.ts`: SBA 7(a) monthly amortization and statutory guaranty fee schedule.
- `src/breakeven.ts`: Unit-economics break-even helper.

## Complete Bank-Required SBA 7(a) Lender Packages

Generate a populated 7-tab formula-linked **24-Month & 5-Year Excel Model (`.xlsx`)**, editable **SBA 7(a) Acquisition Business Plan (`.docx` + `.pdf`)** with 90-Day Post-Close Plan and Forms 1919/413/155/4506-C checklist, and editable **LOI Reprice & Standby Seller-Note Letter (`.docx` + `.pdf`)**:

- **$29 Instant SBA Lender Pack:** Instant self-serve download, one-time fee, 30-day unconditional refund guarantee.
- **$249 24-Hour Custom Deal Package:** Full raw CIM, QuickBooks P&L, and 3-year business tax return reconciliation audit, custom Acquisition Business Plan & 24-month forecast delivered within 24 hours, plus 1 banker revision round.

Start at **[www.proformaplan.com](https://www.proformaplan.com)** or inspect the live walkthrough at **[www.proformaplan.com/sample](https://www.proformaplan.com/sample)**.

*Disclaimer: ProFormaPlan provides financial modeling software for informational and preparation purposes. It is not a CPA firm, law firm, business broker, or SBA lender, and does not guarantee loan approval.*
