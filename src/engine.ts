import { getDefaultPreset, getPresetBySlug } from './presets.ts';
import type {
	AnnualRow,
	FundingPurpose,
	ModelOutput,
	MonthlyRow,
	OpeningBalanceSheet,
	PlanInput,
	SbaCheck,
	SbaScorecard,
	ScenarioSummary,
	UsesSourcesItem
} from './types.ts';

const VALID_PURPOSES = new Set<FundingPurpose>([
	'sba_7a',
	'sba_504',
	'bank_loan',
	'commercial_lease',
	'acquisition',
	'investor',
	'self_funded'
]);

function num(value: unknown, fallback: number, min: number, max: number): number {
	const parsed = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(parsed)) return fallback;
	return Math.min(max, Math.max(min, parsed));
}

function str(value: unknown, fallback: string): string {
	if (typeof value !== 'string') return fallback;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : fallback;
}

export function sanitizePlanInput(rawInput: Partial<PlanInput> = {}): PlanInput {
	const preset =
		(rawInput.presetId ? getPresetBySlug(rawInput.presetId) : undefined) ?? getDefaultPreset();
	const base = preset.defaults;

	const purpose: FundingPurpose =
		rawInput.purpose && VALID_PURPOSES.has(rawInput.purpose) ? rawInput.purpose : base.purpose;

	const historicalSellerEbitda =
		rawInput.historicalSellerEbitda !== undefined &&
		rawInput.historicalSellerEbitda !== null &&
		Number.isFinite(Number(rawInput.historicalSellerEbitda))
			? Math.max(0, Number(rawInput.historicalSellerEbitda))
			: base.historicalSellerEbitda;

	return {
		presetId: str(rawInput.presetId, base.presetId),
		businessName: str(rawInput.businessName, base.businessName),
		industryLabel: str(rawInput.industryLabel, base.industryLabel),
		naicsCode: str(rawInput.naicsCode, base.naicsCode),
		city: str(rawInput.city, base.city),
		state:
			typeof rawInput.state === 'string' && rawInput.city === 'United States' && rawInput.state.trim() === ''
				? ''
				: str(rawInput.state, base.state),
		purpose,
		businessDescription: str(rawInput.businessDescription, base.businessDescription),
		targetCustomer: str(rawInput.targetCustomer, base.targetCustomer),
		competitiveAdvantage: str(rawInput.competitiveAdvantage, base.competitiveAdvantage),
		ownerExperience: str(rawInput.ownerExperience, base.ownerExperience),

		avgTicket: num(rawInput.avgTicket, base.avgTicket, 0, 10_000_000),
		monthlyUnitsY1Target: num(rawInput.monthlyUnitsY1Target, base.monthlyUnitsY1Target, 0, 10_000_000),
		rampMonths: Math.round(num(rawInput.rampMonths, base.rampMonths, 1, 12)),
		startCapacityPct: num(rawInput.startCapacityPct, base.startCapacityPct, 0.05, 1.0),
		annualGrowthY2: num(rawInput.annualGrowthY2, base.annualGrowthY2, -0.5, 2.0),
		annualGrowthY3: num(rawInput.annualGrowthY3, base.annualGrowthY3, -0.5, 2.0),
		annualGrowthY4: num(rawInput.annualGrowthY4, base.annualGrowthY4, -0.5, 2.0),
		annualGrowthY5: num(rawInput.annualGrowthY5, base.annualGrowthY5, -0.5, 2.0),
		cogsPct: num(rawInput.cogsPct, base.cogsPct, 0, 0.95),
		monthlyRent: num(rawInput.monthlyRent, base.monthlyRent, 0, 5_000_000),
		monthlyPayroll: num(rawInput.monthlyPayroll, base.monthlyPayroll, 0, 5_000_000),
		payrollBurdenPct: num(rawInput.payrollBurdenPct, base.payrollBurdenPct, 0, 0.5),
		headcountY1: Math.round(num(rawInput.headcountY1, base.headcountY1, 0, 10_000)),
		monthlyMarketing: num(rawInput.monthlyMarketing, base.monthlyMarketing, 0, 5_000_000),
		monthlyUtilitiesInsurance: num(
			rawInput.monthlyUtilitiesInsurance,
			base.monthlyUtilitiesInsurance,
			0,
			5_000_000
		),
		monthlySoftwareSupplies: num(
			rawInput.monthlySoftwareSupplies,
			base.monthlySoftwareSupplies,
			0,
			5_000_000
		),
		monthlyOtherOpex: num(rawInput.monthlyOtherOpex, base.monthlyOtherOpex, 0, 5_000_000),
		opexInflationPct: num(rawInput.opexInflationPct, base.opexInflationPct, 0, 0.3),
		arDays: num(rawInput.arDays, base.arDays, 0, 180),
		inventoryDays: num(rawInput.inventoryDays, base.inventoryDays, 0, 180),
		apDays: num(rawInput.apDays, base.apDays, 0, 180),
		taxRate: num(rawInput.taxRate, base.taxRate, 0, 0.5),

		capexEquipmentBuildout: num(
			rawInput.capexEquipmentBuildout,
			base.capexEquipmentBuildout,
			0,
			50_000_000
		),
		initialInventory: num(rawInput.initialInventory, base.initialInventory, 0, 50_000_000),
		startupFeesLicenses: num(rawInput.startupFeesLicenses, base.startupFeesLicenses, 0, 50_000_000),
		workingCapitalReserve: num(
			rawInput.workingCapitalReserve,
			base.workingCapitalReserve,
			0,
			50_000_000
		),
		ownerEquityInjection: num(
			rawInput.ownerEquityInjection,
			base.ownerEquityInjection,
			0,
			50_000_000
		),
		loanAmount: num(rawInput.loanAmount, base.loanAmount, 0, 50_000_000),
		loanInterestRate: num(rawInput.loanInterestRate, base.loanInterestRate, 0, 0.4),
		loanTermMonths: Math.round(num(rawInput.loanTermMonths, base.loanTermMonths, 12, 360)),
		historicalSellerEbitda
	};
}

export function rampFactorForMonth(
	monthOfYear: number,
	rampMonths: number,
	startCapacityPct: number
): number {
	if (monthOfYear >= rampMonths || rampMonths <= 1) return 1;
	return startCapacityPct + (1 - startCapacityPct) * ((monthOfYear - 1) / (rampMonths - 1));
}

export function computeMonthlyLoanPayment(
	principal: number,
	annualRate: number,
	termMonths: number
): number {
	if (principal <= 0 || termMonths <= 0) return 0;
	const r = annualRate / 12;
	if (r <= 0) return principal / termMonths;
	return (principal * r) / (1 - Math.pow(1 + r, -termMonths));
}

interface CoreProjection {
	openingBalanceSheet: OpeningBalanceSheet;
	monthly: MonthlyRow[];
	annual: AnnualRow[];
}

function runCoreProjection(input: PlanInput, revenueMultiplier: number): CoreProjection {
	const paidInCapital = input.ownerEquityInjection;
	const openingLoan = input.loanAmount;
	const openingNetFA = input.capexEquipmentBuildout;
	const openingInventory = input.initialInventory;
	const openingRetainedEarnings = -input.startupFeesLicenses;
	const openingCash =
		paidInCapital +
		openingLoan -
		openingNetFA -
		openingInventory -
		input.startupFeesLicenses;

	const openingTotalAssets = openingCash + openingInventory + openingNetFA;
	const openingTotalLiabilities = openingLoan;
	const openingTotalEquity = paidInCapital + openingRetainedEarnings;
	const openingBalanceSheet: OpeningBalanceSheet = {
		cash: openingCash,
		inventory: openingInventory,
		netFixedAssets: openingNetFA,
		totalAssets: openingTotalAssets,
		loanBalance: openingLoan,
		totalLiabilities: openingTotalLiabilities,
		paidInCapital,
		retainedEarnings: openingRetainedEarnings,
		totalEquity: openingTotalEquity,
		balanceCheck: openingTotalAssets - (openingTotalLiabilities + openingTotalEquity)
	};

	const monthlyPmt = computeMonthlyLoanPayment(
		input.loanAmount,
		input.loanInterestRate,
		input.loanTermMonths
	);
	const monthlyRate = input.loanInterestRate / 12;
	const monthlyDepreciation = input.capexEquipmentBuildout / 84; // 7-year straight-line

	// Precompute Year 1 monthly units/revenue and Years 2..5 annual revenue
	const y1MonthlyUnits: number[] = [];
	const y1MonthlyRev: number[] = [];
	let y1TotalRev = 0;
	let y1TotalUnits = 0;
	for (let m = 1; m <= 12; m++) {
		const rf = rampFactorForMonth(m, input.rampMonths, input.startCapacityPct);
		const u = input.monthlyUnitsY1Target * rf * revenueMultiplier;
		const rev = input.avgTicket * u;
		y1MonthlyUnits.push(u);
		y1MonthlyRev.push(rev);
		y1TotalUnits += u;
		y1TotalRev += rev;
	}

	const growthRates = [
		0,
		input.annualGrowthY2,
		input.annualGrowthY3,
		input.annualGrowthY4,
		input.annualGrowthY5
	];
	const annualTargetRev: number[] = [y1TotalRev];
	const annualTargetUnits: number[] = [y1TotalUnits];
	for (let y = 1; y < 5; y++) {
		annualTargetRev.push(annualTargetRev[y - 1] * (1 + growthRates[y]));
		annualTargetUnits.push(annualTargetUnits[y - 1] * (1 + growthRates[y]));
	}

	const monthly: MonthlyRow[] = [];
	let prevCash = openingCash;
	let prevAR = 0;
	let prevInv = openingInventory;
	let prevAP = 0;
	let prevDebt = openingLoan;
	let prevAccumDep = 0;
	let prevRetainedEarnings = openingRetainedEarnings;

	for (let month = 1; month <= 60; month++) {
		const year = Math.floor((month - 1) / 12) + 1;
		const monthOfYear = ((month - 1) % 12) + 1;
		const inflationFactor = Math.pow(1 + input.opexInflationPct, year - 1);

		const units = year === 1 ? y1MonthlyUnits[monthOfYear - 1] : annualTargetUnits[year - 1] / 12;
		const revenue = year === 1 ? y1MonthlyRev[monthOfYear - 1] : annualTargetRev[year - 1] / 12;
		const cogs = revenue * input.cogsPct;
		const grossProfit = revenue - cogs;

		const payrollGross = input.monthlyPayroll * inflationFactor;
		const payrollBurden = payrollGross * input.payrollBurdenPct;
		const totalPayroll = payrollGross + payrollBurden;
		const rent = input.monthlyRent * inflationFactor;
		const marketing = input.monthlyMarketing * inflationFactor;
		const utilitiesInsurance = input.monthlyUtilitiesInsurance * inflationFactor;
		const softwareSupplies = input.monthlySoftwareSupplies * inflationFactor;
		const otherOpex = input.monthlyOtherOpex * inflationFactor;
		const totalOpex =
			totalPayroll + rent + marketing + utilitiesInsurance + softwareSupplies + otherOpex;

		const ebitda = grossProfit - totalOpex;
		const remainingDepreciable = Math.max(0, input.capexEquipmentBuildout - prevAccumDep);
		const depreciation = Math.min(remainingDepreciable, monthlyDepreciation);
		const accumDepreciation = prevAccumDep + depreciation;
		const netFixedAssets = input.capexEquipmentBuildout - accumDepreciation;

		const ebit = ebitda - depreciation;

		// Debt amortization
		const beginningDebt = prevDebt;
		const interest = beginningDebt * monthlyRate;
		const debtPayment =
			beginningDebt <= 1e-6 ? 0 : Math.min(beginningDebt + interest, monthlyPmt);
		const principal = Math.max(0, debtPayment - interest);
		const endingDebt = Math.max(0, beginningDebt - principal);

		const ebt = ebit - interest;
		const taxes = ebt > 0 ? ebt * input.taxRate : 0;
		const netIncome = ebt - taxes;

		// Working capital
		const ar = revenue * (input.arDays / 30);
		const inventory = cogs * (input.inventoryDays / 30);
		const ap = cogs * (input.apDays / 30);

		const dAR = ar - prevAR;
		const dInv = inventory - prevInv;
		const dAP = ap - prevAP;

		// Indirect Cash Flow
		const operatingCashFlow = netIncome + depreciation - dAR - dInv + dAP;
		const investingCashFlow = 0;
		const financingCashFlow = -principal;
		const netCashChange = operatingCashFlow + investingCashFlow + financingCashFlow;
		const beginningCash = prevCash;
		const endingCash = beginningCash + netCashChange;

		// Balance Sheet
		const cash = endingCash;
		const totalAssets = cash + ar + inventory + netFixedAssets;
		const loanBalance = endingDebt;
		const totalLiabilities = ap + loanBalance;
		const retainedEarnings = prevRetainedEarnings + netIncome;
		const totalEquity = paidInCapital + retainedEarnings;
		const balanceCheck = totalAssets - (totalLiabilities + totalEquity);

		monthly.push({
			month,
			year,
			monthOfYear,
			units,
			revenue,
			cogs,
			grossProfit,
			payrollGross,
			payrollBurden,
			totalPayroll,
			rent,
			marketing,
			utilitiesInsurance,
			softwareSupplies,
			otherOpex,
			totalOpex,
			ebitda,
			depreciation,
			ebit,
			interest,
			ebt,
			taxes,
			netIncome,
			beginningDebt,
			debtPayment,
			principal,
			endingDebt,
			ar,
			inventory,
			ap,
			dAR,
			dInv,
			dAP,
			operatingCashFlow,
			investingCashFlow,
			financingCashFlow,
			netCashChange,
			beginningCash,
			endingCash,
			cash,
			grossFixedAssets: input.capexEquipmentBuildout,
			accumDepreciation,
			netFixedAssets,
			totalAssets,
			loanBalance,
			totalLiabilities,
			paidInCapital,
			retainedEarnings,
			totalEquity,
			balanceCheck
		});

		prevCash = endingCash;
		prevAR = ar;
		prevInv = inventory;
		prevAP = ap;
		prevDebt = endingDebt;
		prevAccumDep = accumDepreciation;
		prevRetainedEarnings = retainedEarnings;
	}

	const annual: AnnualRow[] = [];
	for (let y = 1; y <= 5; y++) {
		const slice = monthly.slice((y - 1) * 12, y * 12);
		const first = slice[0];
		const last = slice[slice.length - 1];

		let units = 0;
		let revenue = 0;
		let cogs = 0;
		let grossProfit = 0;
		let totalPayroll = 0;
		let rent = 0;
		let marketing = 0;
		let utilitiesInsurance = 0;
		let softwareSupplies = 0;
		let otherOpex = 0;
		let totalOpex = 0;
		let ebitda = 0;
		let depreciation = 0;
		let ebit = 0;
		let interest = 0;
		let ebt = 0;
		let taxes = 0;
		let netIncome = 0;
		let annualDebtService = 0;
		let annualPrincipal = 0;
		let operatingCashFlow = 0;
		let investingCashFlow = 0;
		let financingCashFlow = 0;
		let netCashChange = 0;

		for (const r of slice) {
			units += r.units;
			revenue += r.revenue;
			cogs += r.cogs;
			grossProfit += r.grossProfit;
			totalPayroll += r.totalPayroll;
			rent += r.rent;
			marketing += r.marketing;
			utilitiesInsurance += r.utilitiesInsurance;
			softwareSupplies += r.softwareSupplies;
			otherOpex += r.otherOpex;
			totalOpex += r.totalOpex;
			ebitda += r.ebitda;
			depreciation += r.depreciation;
			ebit += r.ebit;
			interest += r.interest;
			ebt += r.ebt;
			taxes += r.taxes;
			netIncome += r.netIncome;
			annualDebtService += r.debtPayment;
			annualPrincipal += r.principal;
			operatingCashFlow += r.operatingCashFlow;
			investingCashFlow += r.investingCashFlow;
			financingCashFlow += r.financingCashFlow;
			netCashChange += r.netCashChange;
		}

		const grossMarginPct = revenue > 0 ? grossProfit / revenue : 0;
		const ebitdaMarginPct = revenue > 0 ? ebitda / revenue : 0;
		const netMarginPct = revenue > 0 ? netIncome / revenue : 0;
		const dscr = annualDebtService > 1e-6 ? ebitda / annualDebtService : null;

		annual.push({
			year: y,
			units,
			revenue,
			cogs,
			grossProfit,
			totalPayroll,
			rent,
			marketing,
			utilitiesInsurance,
			softwareSupplies,
			otherOpex,
			totalOpex,
			ebitda,
			depreciation,
			ebit,
			interest,
			ebt,
			taxes,
			netIncome,
			grossMarginPct,
			ebitdaMarginPct,
			netMarginPct,
			annualDebtService,
			annualInterest: interest,
			annualPrincipal,
			dscr,
			operatingCashFlow,
			investingCashFlow,
			financingCashFlow,
			netCashChange,
			beginningCash: first.beginningCash,
			endingCash: last.endingCash,
			cash: last.cash,
			ar: last.ar,
			inventory: last.inventory,
			grossFixedAssets: last.grossFixedAssets,
			accumDepreciation: last.accumDepreciation,
			netFixedAssets: last.netFixedAssets,
			totalAssets: last.totalAssets,
			ap: last.ap,
			loanBalance: last.loanBalance,
			totalLiabilities: last.totalLiabilities,
			paidInCapital: last.paidInCapital,
			retainedEarnings: last.retainedEarnings,
			totalEquity: last.totalEquity,
			balanceCheck: last.balanceCheck
		});
	}

	return { openingBalanceSheet, monthly, annual };
}

function fmtUsd(n: number): string {
	const abs = Math.round(Math.abs(n)).toLocaleString('en-US');
	return n < 0 ? `-$${abs}` : `$${abs}`;
}

function fmtPct(n: number): string {
	return `${(n * 100).toFixed(1)}%`;
}

function fmtDscr(n: number | null): string {
	return n === null ? 'N/A (Debt-Free)' : `${n.toFixed(2)}x`;
}

function buildScenarioSummary(
	label: string,
	revenueMultiplier: number,
	proj: CoreProjection
): ScenarioSummary {
	let minCash = proj.openingBalanceSheet.cash;
	for (const m of proj.monthly) {
		if (m.endingCash < minCash) minCash = m.endingCash;
	}
	return {
		label,
		revenueMultiplier,
		y1Revenue: proj.annual[0].revenue,
		y2Revenue: proj.annual[1].revenue,
		y3Revenue: proj.annual[2].revenue,
		y1Ebitda: proj.annual[0].ebitda,
		y2Ebitda: proj.annual[1].ebitda,
		y3Ebitda: proj.annual[2].ebitda,
		dscrY1: proj.annual[0].dscr,
		dscrY2: proj.annual[1].dscr,
		dscrY3: proj.annual[2].dscr,
		minCash
	};
}

function buildScorecard(input: PlanInput, proj: CoreProjection): SbaScorecard {
	const totalProjectCost =
		input.capexEquipmentBuildout +
		input.initialInventory +
		input.startupFeesLicenses +
		input.workingCapitalReserve;
	const totalSources = input.ownerEquityInjection + input.loanAmount;
	const fundingGap = totalProjectCost - totalSources;
	const equityBase = Math.max(totalProjectCost, totalSources, 1);
	const equityInjectionPct = input.ownerEquityInjection / equityBase;

	const dscrY1 = proj.annual[0].dscr;
	const dscrY2 = proj.annual[1].dscr;
	const dscrY3 = proj.annual[2].dscr;

	const totalDebtService5Yr = proj.annual.reduce((acc, a) => acc + a.annualDebtService, 0);
	const totalEbitda5Yr = proj.annual.reduce((acc, a) => acc + a.ebitda, 0);
	const dscr5YrAvg = totalDebtService5Yr > 1e-6 ? totalEbitda5Yr / totalDebtService5Yr : null;

	let minCashBalance = proj.openingBalanceSheet.cash;
	let minCashMonth = 0;
	for (const row of proj.monthly) {
		if (row.endingCash < minCashBalance) {
			minCashBalance = row.endingCash;
			minCashMonth = row.month;
		}
	}

	const ebitdaBreakEvenRow = proj.monthly.find((r) => r.ebitda > 0);
	const ebitdaBreakEvenMonth = ebitdaBreakEvenRow ? ebitdaBreakEvenRow.month : null;

	const y1MonthlyFixedCosts =
		input.monthlyPayroll * (1 + input.payrollBurdenPct) +
		input.monthlyRent +
		input.monthlyMarketing +
		input.monthlyUtilitiesInsurance +
		input.monthlySoftwareSupplies +
		input.monthlyOtherOpex;
	const grossMarginRatio = Math.max(0.01, 1 - input.cogsPct);
	const monthlyBreakEvenRevenue = y1MonthlyFixedCosts / grossMarginRatio;

	const checks: SbaCheck[] = [];

	// 1. SBA SOP 50 10 8.1 Statutory Startup DSCR Floor (1.15x)
	if (input.loanAmount <= 0) {
		checks.push({
			id: 'dscr_sba_floor',
			label: 'SBA SOP 50 10 8.1 Statutory DSCR Floor',
			actual: 'N/A (Debt-Free)',
			benchmark: '>= 1.15x (SBA Floor)',
			status: 'pass',
			detail: 'No loan debt modeled; zero debt service coverage obligation.'
		});
		checks.push({
			id: 'dscr_bank_target',
			label: 'Preferred Bank Lender DSCR Target',
			actual: 'N/A (Debt-Free)',
			benchmark: '>= 1.25x (Lender Target)',
			status: 'pass',
			detail: 'Self-funded structure carries no principal or interest burden.'
		});
	} else {
		const y2Val = dscrY2 ?? 0;
		const y1Val = dscrY1 ?? 0;
		const floorStatus: 'pass' | 'caution' | 'fail' =
			y1Val >= 1.15 && y2Val >= 1.15 ? 'pass' : y2Val >= 1.15 ? 'caution' : 'fail';
		checks.push({
			id: 'dscr_sba_floor',
			label: 'SBA SOP 50 10 8.1 Statutory DSCR Floor',
			actual: `Y1 ${fmtDscr(dscrY1)} / Y2 ${fmtDscr(dscrY2)}`,
			benchmark: '>= 1.15x (SBA Floor)',
			status: floorStatus,
			detail:
				floorStatus === 'pass'
					? 'Exceeds the SBA SOP 50 10 8.1 statutory 1.15x minimum in both Year 1 and Year 2.'
					: floorStatus === 'caution'
						? 'Year 2 clears the 1.15x SBA statutory floor, though Year 1 ramp dips below 1.15x; document working capital buffer.'
						: 'Falls below the SBA SOP 50 10 8.1 statutory 1.15x debt coverage floor; reduce loan size or improve EBITDA.'
		});

		const bankStatus: 'pass' | 'caution' | 'fail' =
			y2Val >= 1.25 && y1Val >= 1.25 ? 'pass' : y2Val >= 1.25 ? 'caution' : 'fail';
		checks.push({
			id: 'dscr_bank_target',
			label: 'Preferred Bank Lender DSCR Target',
			actual: `Y1 ${fmtDscr(dscrY1)} / Y2 ${fmtDscr(dscrY2)}`,
			benchmark: '>= 1.25x (Preferred Lender)',
			status: bankStatus,
			detail:
				bankStatus === 'pass'
					? 'Meets preferred SBA 7(a) bank underwriting cushion of 1.25x+ in Year 1 and Year 2.'
					: bankStatus === 'caution'
						? 'Reaches preferred 1.25x bank underwriting target by Year 2 stabilized operations.'
						: 'Below typical bank credit committee target of 1.25x DSCR.'
		});
	}

	// 3. Equity Injection % vs 10% SBA Minimum
	const eqStatus: 'pass' | 'caution' | 'fail' =
		equityInjectionPct >= 0.15 ? 'pass' : equityInjectionPct >= 0.1 ? 'caution' : 'fail';
	checks.push({
		id: 'equity_injection',
		label: 'Owner Equity Injection',
		actual: `${fmtPct(equityInjectionPct)} (${fmtUsd(input.ownerEquityInjection)})`,
		benchmark: '>= 10.0% SBA Min (15%+ Preferred)',
		status: eqStatus,
		detail:
			eqStatus === 'pass'
				? 'Strong borrower skin-in-the-game exceeding the 10% SBA startup equity requirement.'
				: eqStatus === 'caution'
					? 'Meets the 10% SBA SOP 50 10 8.1 minimum equity injection; 15%–20% strengthens credit approval.'
					: 'Below the 10% minimum equity injection required for SBA 7(a) startups and changes of ownership.'
	});

	// 4. Peak Cash Trough
	const cashStatus: 'pass' | 'caution' | 'fail' =
		minCashBalance < 0
			? 'fail'
			: minCashBalance < y1MonthlyFixedCosts
				? 'caution'
				: 'pass';
	checks.push({
		id: 'peak_cash_trough',
		label: 'Peak Cash Trough & Liquidity Reserve',
		actual: `${fmtUsd(minCashBalance)} (Month ${minCashMonth})`,
		benchmark: `>= ${fmtUsd(y1MonthlyFixedCosts)} (1 Mo Fixed OpEx)`,
		status: cashStatus,
		detail:
			cashStatus === 'pass'
				? 'Cash balance stays positive with at least one full month of fixed operating cushion at the trough.'
				: cashStatus === 'caution'
					? 'Cash stays positive but dips below 1 month of fixed OpEx; consider increasing working capital reserve.'
					: 'Projected cash drops below $0; additional working capital or equity injection is required.'
	});

	// 5. Funding Gap
	const gapStatus: 'pass' | 'fail' = fundingGap <= 0.01 ? 'pass' : 'fail';
	checks.push({
		id: 'funding_gap',
		label: 'Uses & Sources Funding Balance',
		actual: fundingGap <= 0.01 ? 'Fully Funded ($0 gap)' : `${fmtUsd(fundingGap)} Shortfall`,
		benchmark: 'Sources >= Total Project Uses',
		status: gapStatus,
		detail:
			gapStatus === 'pass'
				? `Total sources (${fmtUsd(totalSources)}) fully cover total project uses (${fmtUsd(totalProjectCost)}).`
				: `Total sources (${fmtUsd(totalSources)}) fall short of project uses (${fmtUsd(totalProjectCost)}) by ${fmtUsd(fundingGap)}.`
	});

		// 6. Business Acquisition Historical EBITDA Requirement (when purpose === 'acquisition')
		if (input.purpose === 'acquisition') {
			const annualDS = proj.annual[0].annualDebtService;
			const histEbitda = input.historicalSellerEbitda ?? 0;
			const histDscr = annualDS > 1e-6 ? histEbitda / annualDS : null;
			const acqStatus: 'pass' | 'caution' | 'fail' =
				annualDS <= 1e-6
					? 'pass'
					: histEbitda <= 0
						? 'caution'
						: histDscr !== null && histDscr >= 1.25
							? 'pass'
							: histDscr !== null && histDscr >= 1.15
								? 'caution'
								: 'fail';
			checks.push({
				id: 'acquisition_historical_ebitda',
				label: 'Acquisition Historical Seller EBITDA (SBA 7(a))',
				actual:
					histEbitda > 0
						? `${fmtUsd(histEbitda)} (${fmtDscr(histDscr)} Hist. DSCR)`
						: 'Add Seller EBITDA to Verify',
				benchmark: '>= 1.25x Historical DSCR + >=5% Buyer Cash',
				status: acqStatus,
				detail:
					histEbitda > 0
						? 'SBA 7(a) change-of-ownership underwriting requires 1.25x DSCR supported by historical seller tax returns/EBITDA, and at least 5% of the 10% equity injection must come from buyer cash (up to 5% may be a full-standby seller note).'
						: 'Enter the seller’s trailing 12-month profit (EBITDA) in Step 1 to verify SBA 7(a) 1.25x historical coverage; your full package includes the acquisition underwriting schedule.'
			});
		}

	// Score calculation (0..100)
	let score = 100;
	for (const c of checks) {
		if (c.status === 'fail') score -= 24;
		else if (c.status === 'caution') score -= 10;
	}
	const overallScore = Math.max(0, Math.min(100, score));
	const hasFail = checks.some((c) => c.status === 'fail');
	const status: 'strong' | 'caution' | 'needs_revision' =
		hasFail || overallScore < 65 ? 'needs_revision' : overallScore >= 85 ? 'strong' : 'caution';

	return {
		overallScore,
		status,
		totalProjectCost,
		totalSources,
		fundingGap,
		equityInjectionPct,
		dscrY1,
		dscrY2,
		dscrY3,
		dscr5YrAvg,
		minCashBalance,
		minCashMonth,
		breakEvenMonth: ebitdaBreakEvenMonth,
		ebitdaBreakEvenMonth,
		monthlyBreakEvenRevenue,
		checks
	};
}

function buildUsesAndSources(input: PlanInput): {
	uses: UsesSourcesItem[];
	sources: UsesSourcesItem[];
} {
	const rawUses = [
		{ label: 'Equipment, Buildout & CapEx', amount: input.capexEquipmentBuildout },
		{ label: 'Initial Inventory & Opening Stock', amount: input.initialInventory },
		{ label: 'Startup Fees, Permits & Pre-Opening', amount: input.startupFeesLicenses },
		{ label: 'Working Capital & Cash Reserve', amount: input.workingCapitalReserve }
	];
	const totalUses = rawUses.reduce((s, x) => s + x.amount, 0) || 1;
	const uses: UsesSourcesItem[] = rawUses.map((u) => ({
		label: u.label,
		amount: u.amount,
		pct: u.amount / totalUses
	}));

	const rawSources = [
		{ label: 'Owner Equity Injection', amount: input.ownerEquityInjection },
		{
			label:
				input.purpose === 'sba_504'
					? 'SBA 504 / Commercial Financing'
					: input.purpose === 'bank_loan'
						? 'Commercial Term Loan'
						: 'SBA 7(a) Term Loan',
			amount: input.loanAmount
		}
	];
	const totalSources = rawSources.reduce((s, x) => s + x.amount, 0) || 1;
	const sources: UsesSourcesItem[] = rawSources.map((s) => ({
		label: s.label,
		amount: s.amount,
		pct: s.amount / totalSources
	}));

	return { uses, sources };
}

export function computeFinancialModel(rawInput: Partial<PlanInput> = {}): ModelOutput {
	const input = sanitizePlanInput(rawInput);

	const baseProj = runCoreProjection(input, 1.0);
	const downsideProj = runCoreProjection(input, 0.8);
	const upsideProj = runCoreProjection(input, 1.2);

	const scorecard = buildScorecard(input, baseProj);
	const usesAndSources = buildUsesAndSources(input);
	let balanceCheckMaxAbsError = Math.abs(baseProj.openingBalanceSheet.balanceCheck);
	for (const row of baseProj.monthly) {
		const absErr = Math.abs(row.balanceCheck);
		if (absErr > balanceCheckMaxAbsError) balanceCheckMaxAbsError = absErr;
	}

	return {
		input,
		openingBalanceSheet: baseProj.openingBalanceSheet,
		monthly: baseProj.monthly,
		annual: baseProj.annual,
		balanceCheckMaxAbsError,
		scorecard,
		scenarios: {
			downside: buildScenarioSummary('Downside (-20% Rev)', 0.8, downsideProj),
			base: buildScenarioSummary('Base Case (100%)', 1.0, baseProj),
			upside: buildScenarioSummary('Upside (+20% Rev)', 1.2, upsideProj)
		},
		usesAndSources
	};
}
