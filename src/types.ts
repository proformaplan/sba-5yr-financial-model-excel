export type FundingPurpose =
	| 'sba_7a'
	| 'sba_504'
	| 'bank_loan'
	| 'commercial_lease'
	| 'acquisition'
	| 'investor'
	| 'self_funded';

export interface PlanInput {
	presetId: string;
	businessName: string;
	industryLabel: string;
	naicsCode: string;
	city: string;
	state: string;
	purpose: FundingPurpose;
	businessDescription: string;
	targetCustomer: string;
	competitiveAdvantage: string;
	ownerExperience: string;

	// Financial drivers
	avgTicket: number;
	monthlyUnitsY1Target: number;
	rampMonths: number;
	startCapacityPct: number;
	annualGrowthY2: number;
	annualGrowthY3: number;
	annualGrowthY4: number;
	annualGrowthY5: number;
	cogsPct: number;
	monthlyRent: number;
	monthlyPayroll: number;
	payrollBurdenPct: number;
	headcountY1: number;
	monthlyMarketing: number;
	monthlyUtilitiesInsurance: number;
	monthlySoftwareSupplies: number;
	monthlyOtherOpex: number;
	opexInflationPct: number;
	arDays: number;
	inventoryDays: number;
	apDays: number;
	taxRate: number;

	// Capital structure & startup uses
	capexEquipmentBuildout: number;
	initialInventory: number;
	startupFeesLicenses: number;
	workingCapitalReserve: number;
	ownerEquityInjection: number;
	loanAmount: number;
	loanInterestRate: number;
	loanTermMonths: number;
	historicalSellerEbitda?: number;
}

export interface IndustryPreset {
	id: string;
	slug: string;
	name: string;
	tagline: string;
	naicsCode: string;
	defaults: PlanInput;
}

export interface OpeningBalanceSheet {
	cash: number;
	inventory: number;
	netFixedAssets: number;
	totalAssets: number;
	loanBalance: number;
	totalLiabilities: number;
	paidInCapital: number;
	retainedEarnings: number;
	totalEquity: number;
	balanceCheck: number;
}

export interface MonthlyRow {
	month: number; // 1..60
	year: number; // 1..5
	monthOfYear: number; // 1..12

	// Income Statement
	units: number;
	revenue: number;
	cogs: number;
	grossProfit: number;
	payrollGross: number;
	payrollBurden: number;
	totalPayroll: number;
	rent: number;
	marketing: number;
	utilitiesInsurance: number;
	softwareSupplies: number;
	otherOpex: number;
	totalOpex: number;
	ebitda: number;
	depreciation: number;
	ebit: number;
	interest: number;
	ebt: number;
	taxes: number;
	netIncome: number;

	// Debt Service
	beginningDebt: number;
	debtPayment: number;
	principal: number;
	endingDebt: number;

	// Working Capital
	ar: number;
	inventory: number;
	ap: number;
	dAR: number;
	dInv: number;
	dAP: number;

	// Cash Flow
	operatingCashFlow: number;
	investingCashFlow: number;
	financingCashFlow: number;
	netCashChange: number;
	beginningCash: number;
	endingCash: number;

	// Balance Sheet
	cash: number;
	grossFixedAssets: number;
	accumDepreciation: number;
	netFixedAssets: number;
	totalAssets: number;
	loanBalance: number;
	totalLiabilities: number;
	paidInCapital: number;
	retainedEarnings: number;
	totalEquity: number;
	balanceCheck: number;
}

export interface AnnualRow {
	year: number; // 1..5

	// Income Statement
	units: number;
	revenue: number;
	cogs: number;
	grossProfit: number;
	totalPayroll: number;
	rent: number;
	marketing: number;
	utilitiesInsurance: number;
	softwareSupplies: number;
	otherOpex: number;
	totalOpex: number;
	ebitda: number;
	depreciation: number;
	ebit: number;
	interest: number;
	ebt: number;
	taxes: number;
	netIncome: number;

	// Margins
	grossMarginPct: number;
	ebitdaMarginPct: number;
	netMarginPct: number;

	// Debt Service & DSCR
	annualDebtService: number;
	annualInterest: number;
	annualPrincipal: number;
	dscr: number | null;

	// Cash Flow
	operatingCashFlow: number;
	investingCashFlow: number;
	financingCashFlow: number;
	netCashChange: number;
	beginningCash: number;
	endingCash: number;

	// Year-End Balance Sheet
	cash: number;
	ar: number;
	inventory: number;
	grossFixedAssets: number;
	accumDepreciation: number;
	netFixedAssets: number;
	totalAssets: number;
	ap: number;
	loanBalance: number;
	totalLiabilities: number;
	paidInCapital: number;
	retainedEarnings: number;
	totalEquity: number;
	balanceCheck: number;
}

export interface SbaCheck {
	id: string;
	label: string;
	actual: string;
	benchmark: string;
	status: 'pass' | 'caution' | 'fail';
	detail: string;
}

export interface SbaScorecard {
	overallScore: number; // 0..100
	status: 'strong' | 'caution' | 'needs_revision';
	totalProjectCost: number;
	totalSources: number;
	fundingGap: number;
	equityInjectionPct: number;
	dscrY1: number | null;
	dscrY2: number | null;
	dscrY3: number | null;
	dscr5YrAvg: number | null;
	minCashBalance: number;
	minCashMonth: number;
	breakEvenMonth: number | null;
	ebitdaBreakEvenMonth: number | null;
	monthlyBreakEvenRevenue: number;
	checks: SbaCheck[];
}

export interface ScenarioSummary {
	label: string;
	revenueMultiplier: number;
	y1Revenue: number;
	y2Revenue: number;
	y3Revenue: number;
	y1Ebitda: number;
	y2Ebitda: number;
	y3Ebitda: number;
	dscrY1: number | null;
	dscrY2: number | null;
	dscrY3: number | null;
	minCash: number;
}

export interface UsesSourcesItem {
	label: string;
	amount: number;
	pct: number;
}

export interface ModelOutput {
	input: PlanInput;
	openingBalanceSheet: OpeningBalanceSheet;
	monthly: MonthlyRow[];
	annual: AnnualRow[];
	balanceCheckMaxAbsError: number;
	scorecard: SbaScorecard;
	scenarios: {
		downside: ScenarioSummary;
		base: ScenarioSummary;
		upside: ScenarioSummary;
	};
	usesAndSources: {
		uses: UsesSourcesItem[];
		sources: UsesSourcesItem[];
	};
}

export interface SyncedCalculatorDraft {
	revision: number;
	presetSlug?: string;
	patch: Partial<PlanInput>;
	summaryLabel: string;
}

export interface BusinessPlanNarrative {
	executiveSummary: string;
	companyOverview: string;
	marketAnalysis: string;
	competitivePositioning: string;
	marketingSalesPlan: string;
	operationsStaffing: string;
	financialHighlights: string;
	underwritingMemo: string;
	lenderQuestions: Array<{ question: string; answer: string }>;
	riskMitigation: Array<{ risk: string; mitigation: string }>;
}
