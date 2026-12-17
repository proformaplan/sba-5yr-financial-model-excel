# SBA 7(a) Business Plan & 24-Month Seasonal Financial Projections (SOP 50 10 8.1)

Open-source TypeScript underwriting formulas and a redacted bank-ready SBA 7(a) sample package (**8-page Bank Plan PDF + separate 2-page Buyer-Only LOI Brief + 7-tab seasonal 24-month & 5-year Excel workbook**) under **SBA SOP 50 10 8.1** (effective October 1, 2026), maintained by [ProFormaPlan](https://www.proformaplan.com/).

## Downloadable Redacted Sample Lender Pack (`samples/`)

Inspect a real Dallas, TX Commercial HVAC & Plumbing ($785,000 asking price, repriced to $749,598 Option A bankable price) SBA 7(a) lender package under SOP 50 10 8.1:

- **[proformaplan-sample-acquisition-plan-hvac-785k.pdf](./samples/proformaplan-sample-acquisition-plan-hvac-785k.pdf)** - Clean 8-page bank-ready SBA 7(a) Acquisition Business Plan framed strictly on the bankable Option A capital stack ($749,598 price, $657,107 SBA loan, $14,785 financed guaranty fee, 1.25x historical DSCR / 1.35x Year 1 DSCR), seasonal 24-month cash liquidity proof ($12,257 minimum trough cash proving $35K working capital), itemized COGS & OpEx assumptions, redacted principal bio & Texas TDLR TACLA license transition, and $0.00 balance sheet tie-out Y0-Y5.
- **[proformaplan-sample-hvac-785k-redacted.xlsx](./samples/proformaplan-sample-hvac-785k-redacted.xlsx)** - 7 formula-linked Excel tabs, 1,938 live formulas, seasonal Dallas HVAC **24-month monthly operating & cash flow projections** (May-Sep 55% cooling peak vs. Nov-Feb 22.6% shoulder) plus 5-year annual P&L, cash flow, balance sheet, explicit financed SBA guaranty fee, 120-month standby seller-note waterfall, 5x5 Purchase Price x Interest Rate DSCR sensitivity matrix, and $0.00 balance sheet tie-out across Opening and Years 1 to 5.
- **[proformaplan-sample-loi-reprice-memo.pdf](./samples/proformaplan-sample-loi-reprice-memo.pdf)** - Separate 2-page Buyer-Only LOI Negotiation Brief (clearly marked DO NOT SUBMIT TO SBA LENDER) comparing Seller Asking ($785K, 1.20x) vs. Option A ($749,598, 1.25x) vs. Option B ($785K with $114K full-life standby seller note, 1.25x), plus a ready-to-send LOI Reprice Letter.

## Free 100% Ungated SBA 7(a) DSCR Calculator (No Signup)

Test any acquisition or expansion deal right in your browser with zero email gate at **[www.proformaplan.com/calculator](https://www.proformaplan.com/calculator)**:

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

## Custom SBA 7(a) Business Plan & Financial Projections ($0 Upfront)

Need a lender-ready SBA 7(a) package built from your actual P&L, 3-year business tax returns, broker CIM, or deal notes (acquisitions, expansions, equipment loans, or new ventures)?

- **$0 Upfront Custom 2-Hour Draft:** Upload your files or numbers at **[www.proformaplan.com](https://www.proformaplan.com/)** (no credit card required). Receive a custom watermarked SBA 7(a) business plan draft and seasonal 24-month Excel preview within 2 hours.
- **Pay $299 Flat Only After Approval:** Approve your draft to unlock the clean editable Word (`.docx`), bank-ready PDF, unlocked 7-tab formula Excel workbook (`.xlsx`), separate Buyer-Only LOI Brief (for acquisitions), and 1 free banker revision round. Backed by an unconditional 30-day refund guarantee.

Start at **[www.proformaplan.com](https://www.proformaplan.com)**, try the ungated calculator at **[www.proformaplan.com/calculator](https://www.proformaplan.com/calculator)**, or inspect the live sample walkthrough at **[www.proformaplan.com/sample](https://www.proformaplan.com/sample)**.

*Disclaimer: ProFormaPlan provides financial modeling software and preparation tools for informational purposes. It is not a CPA firm, law firm, business broker, or SBA lender, and does not guarantee loan approval.*
