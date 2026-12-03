import { computeSbaGuaranteeFee } from './sbaLoan.ts';

export type AcquisitionDscrStatus = 'strong' | 'borderline' | 'weak';

export interface AcquisitionInput {
	purchasePrice: number;
	annualSde: number;
	buyerReplacementSalary: number;
	buyerCashEquityPct: number; // percentage 0..50 (e.g. 10 for 10%)
	sellerNotePct: number; // percentage 0..40 (e.g. 10 for 10%)
	sellerNoteFullStandby: boolean;
	sellerNoteRatePct: number; // percentage e.g. 6.0
	sellerNoteTermYears: number; // e.g. 5
	sbaInterestRatePct: number; // percentage e.g. 10.5
	sbaTermYears: number; // e.g. 10
	workingCapitalAdded: number; // e.g. 35_000
}

export interface AcquisitionResult {
	purchasePrice: number;
	workingCapitalAdded: number;
	totalProjectCost: number;
	buyerCashEquityPct: number;
	sellerNotePct: number;
	sbaLoanPct: number;
	buyerCashEquity: number;
	sellerNoteAmount: number;
	sbaLoanAmount: number;
	valuationMultiple: number;
	annualSde: number;
	buyerReplacementSalary: number;
	cashFlowAvailableForDebtService: number;
	sbaMonthlyPayment: number;
	sbaAnnualDebtService: number;
	sellerNoteFullStandby: boolean;
	sellerNoteMonthlyPayment: number;
	sellerNoteAnnualDebtService: number;
	totalMonthlyDebtService: number;
	totalAnnualDebtService: number;
	acquisitionDscr: number;
	dscrStatus: AcquisitionDscrStatus;
	qualifyingStandbyCreditPct: number;
	effectiveEquityInjectionPct: number;
	clearsEquityFloor: boolean;
	buyerAnnualFreeCashFlow: number;
	year1CashOnCashReturnPct: number;
	guaranteePct: number;
	guaranteedPortion: number;
	estimatedGuaranteeFee: number;
}

export interface AcquisitionDealArchetype {
	id: string;
	label: string;
	industrySlug: string;
	purchasePrice: number;
	annualSde: number;
	buyerReplacementSalary: number;
	workingCapitalAdded: number;
}

export const ACQUISITION_ARCHETYPES: AcquisitionDealArchetype[] = [
	{
		id: 'cleaning-450k',
		label: '$450K Commercial Cleaning',
		industrySlug: 'cleaning',
		purchasePrice: 450_000,
		annualSde: 175_000,
		buyerReplacementSalary: 65_000,
		workingCapitalAdded: 25_000
	},
	{
		id: 'hvac-750k',
		label: '$750K HVAC & Plumbing',
		industrySlug: 'hvac-plumbing',
		purchasePrice: 750_000,
		annualSde: 260_000,
		buyerReplacementSalary: 90_000,
		workingCapitalAdded: 35_000
	},
	{
		id: 'auto-950k',
		label: '$950K Auto Repair Shop',
		industrySlug: 'auto-repair',
		purchasePrice: 950_000,
		annualSde: 325_000,
		buyerReplacementSalary: 100_000,
		workingCapitalAdded: 45_000
	},
	{
		id: 'dental-1200k',
		label: '$1.2M Dental Practice',
		industrySlug: 'dental-clinic',
		purchasePrice: 1_200_000,
		annualSde: 430_000,
		buyerReplacementSalary: 140_000,
		workingCapitalAdded: 60_000
	},
	{
		id: 'laundromat-600k',
		label: '$600K Laundromat / Car Wash',
		industrySlug: 'laundromat',
		purchasePrice: 600_000,
		annualSde: 195_000,
		buyerReplacementSalary: 45_000,
		workingCapitalAdded: 30_000
	}
];

function finiteNonNeg(value: number): number {
	return Number.isFinite(value) && value > 0 ? value : 0;
}

function clampPct(value: number, max: number): number {
	if (!Number.isFinite(value)) return 0;
	return Math.min(max, Math.max(0, value));
}

function computeMonthlyPmt(principal: number, annualRatePct: number, termYears: number): number {
	if (principal <= 0) return 0;
	const months = Math.max(1, Math.round(termYears * 12));
	const rate = finiteNonNeg(annualRatePct) / 100;
	if (rate <= 0) return principal / months;
	const r = rate / 12;
	const factor = Math.pow(1 + r, months);
	return (principal * (r * factor)) / (factor - 1);
}

export function computeAcquisitionModel(input: AcquisitionInput): AcquisitionResult {
	const purchasePrice = finiteNonNeg(input.purchasePrice);
	const workingCapitalAdded = finiteNonNeg(input.workingCapitalAdded);
	const totalProjectCost = purchasePrice + workingCapitalAdded;

	const annualSde = Number.isFinite(input.annualSde) ? input.annualSde : 0;
	const buyerReplacementSalary = finiteNonNeg(input.buyerReplacementSalary);

	const buyerCashEquityPct = clampPct(input.buyerCashEquityPct, 100);
	const sellerNotePct = clampPct(input.sellerNotePct, 100 - buyerCashEquityPct);
	const sbaLoanPct = Math.max(0, 100 - buyerCashEquityPct - sellerNotePct);

	const buyerCashEquity = (totalProjectCost * buyerCashEquityPct) / 100;
	const sellerNoteAmount = (totalProjectCost * sellerNotePct) / 100;
	const sbaLoanAmount = Math.max(0, totalProjectCost - buyerCashEquity - sellerNoteAmount);

	const valuationMultiple = annualSde > 0 ? purchasePrice / annualSde : 0;
	const cashFlowAvailableForDebtService = annualSde - buyerReplacementSalary;

	const sbaTermYears = Math.max(1, Number.isFinite(input.sbaTermYears) ? input.sbaTermYears : 10);
	const sellerNoteTermYears = Math.max(
		1,
		Number.isFinite(input.sellerNoteTermYears) ? input.sellerNoteTermYears : 5
	);

	const sbaMonthlyPayment = computeMonthlyPmt(sbaLoanAmount, input.sbaInterestRatePct, sbaTermYears);
	const sbaAnnualDebtService = sbaMonthlyPayment * 12;

	const sellerNoteFullStandby = Boolean(input.sellerNoteFullStandby);
	const sellerNoteMonthlyPayment = sellerNoteFullStandby
		? 0
		: computeMonthlyPmt(sellerNoteAmount, input.sellerNoteRatePct, sellerNoteTermYears);
	const sellerNoteAnnualDebtService = sellerNoteMonthlyPayment * 12;

	const totalMonthlyDebtService = sbaMonthlyPayment + sellerNoteMonthlyPayment;
	const totalAnnualDebtService = sbaAnnualDebtService + sellerNoteAnnualDebtService;

	const acquisitionDscr =
		totalAnnualDebtService > 0 ? cashFlowAvailableForDebtService / totalAnnualDebtService : 0;

	let dscrStatus: AcquisitionDscrStatus;
	if (totalAnnualDebtService <= 0) {
		dscrStatus = cashFlowAvailableForDebtService > 0 ? 'strong' : 'weak';
	} else if (acquisitionDscr >= 1.25 - 1e-9) {
		dscrStatus = 'strong';
	} else if (acquisitionDscr >= 1.15 - 1e-9) {
		dscrStatus = 'borderline';
	} else {
		dscrStatus = 'weak';
	}

	// Illustrative SBA SOP 50 10 8.1 guidance: full-standby seller note may count up to 5%
	// toward the 10% minimum equity injection, provided the buyer injects at least 5% cash.
	const qualifyingStandbyCreditPct = sellerNoteFullStandby ? Math.min(sellerNotePct, 5) : 0;
	const effectiveEquityInjectionPct = buyerCashEquityPct + qualifyingStandbyCreditPct;
	const clearsEquityFloor =
		buyerCashEquityPct >= 5 - 1e-9 && effectiveEquityInjectionPct >= 10 - 1e-9;

	const buyerAnnualFreeCashFlow = cashFlowAvailableForDebtService - totalAnnualDebtService;
	const year1CashOnCashReturnPct =
		buyerCashEquity > 0 ? (buyerAnnualFreeCashFlow / buyerCashEquity) * 100 : 0;

	const { guaranteePct, guaranteedPortion, fee: estimatedGuaranteeFee } =
		computeSbaGuaranteeFee(sbaLoanAmount);

	return {
		purchasePrice,
		workingCapitalAdded,
		totalProjectCost,
		buyerCashEquityPct,
		sellerNotePct,
		sbaLoanPct,
		buyerCashEquity,
		sellerNoteAmount,
		sbaLoanAmount,
		valuationMultiple,
		annualSde,
		buyerReplacementSalary,
		cashFlowAvailableForDebtService,
		sbaMonthlyPayment,
		sbaAnnualDebtService,
		sellerNoteFullStandby,
		sellerNoteMonthlyPayment,
		sellerNoteAnnualDebtService,
		totalMonthlyDebtService,
		totalAnnualDebtService,
		acquisitionDscr,
		dscrStatus,
		qualifyingStandbyCreditPct,
		effectiveEquityInjectionPct,
		clearsEquityFloor,
		buyerAnnualFreeCashFlow,
		year1CashOnCashReturnPct,
		guaranteePct,
		guaranteedPortion,
		estimatedGuaranteeFee
	};
}
