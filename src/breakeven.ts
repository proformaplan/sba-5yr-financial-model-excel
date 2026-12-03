import { computeMonthlyLoanPayment } from './engine.ts';
import type { PlanInput } from './types.ts';

export interface BreakEvenInput {
	averageOrderValue: number;
	cogsPct: number; // 0..100 percentage of revenue
	monthlyFixedOpex: number;
	monthlyDebtService: number;
	targetMonthlyUnits: number;
}

export type MarginOfSafetyTone = 'pass' | 'caution' | 'fail';

export interface BreakEvenResult {
	averageOrderValue: number;
	cogsPct: number;
	variableCostPerUnit: number;
	contributionMarginPerUnit: number;
	contributionMarginPct: number;
	monthlyFixedOpex: number;
	monthlyDebtService: number;
	totalMonthlyFixedCosts: number;
	isViable: boolean;
	breakEvenUnitsMonthly: number | null;
	breakEvenUnitsDaily: number | null;
	breakEvenRevenueMonthly: number | null;
	breakEvenRevenueAnnual: number | null;
	targetMonthlyUnits: number;
	targetMonthlyRevenue: number;
	targetMonthlyTotalCost: number;
	targetMonthlyProfit: number;
	marginOfSafetyPct: number | null;
	marginOfSafetyUnits: number | null;
	marginOfSafetyDollars: number | null;
	statusTone: MarginOfSafetyTone;
	statusLabel: string;
}

function nonNeg(v: number): number {
	return Number.isFinite(v) ? Math.max(0, v) : 0;
}

export function computeBreakEven(raw: BreakEvenInput): BreakEvenResult {
	const averageOrderValue = nonNeg(raw.averageOrderValue);
	const cogsPct = Math.min(100, nonNeg(raw.cogsPct));
	const monthlyFixedOpex = nonNeg(raw.monthlyFixedOpex);
	const monthlyDebtService = nonNeg(raw.monthlyDebtService);
	const targetMonthlyUnits = nonNeg(raw.targetMonthlyUnits);

	const variableCostPerUnit = averageOrderValue * (cogsPct / 100);
	const contributionMarginPerUnit = averageOrderValue - variableCostPerUnit;
	const contributionMarginPct =
		averageOrderValue > 0 ? (contributionMarginPerUnit / averageOrderValue) * 100 : 0;
	const totalMonthlyFixedCosts = monthlyFixedOpex + monthlyDebtService;

	const targetMonthlyRevenue = targetMonthlyUnits * averageOrderValue;
	const targetMonthlyTotalCost =
		totalMonthlyFixedCosts + targetMonthlyUnits * variableCostPerUnit;
	const targetMonthlyProfit = targetMonthlyRevenue - targetMonthlyTotalCost;

	if (contributionMarginPerUnit <= 0) {
		return {
			averageOrderValue,
			cogsPct,
			variableCostPerUnit,
			contributionMarginPerUnit,
			contributionMarginPct,
			monthlyFixedOpex,
			monthlyDebtService,
			totalMonthlyFixedCosts,
			isViable: false,
			breakEvenUnitsMonthly: null,
			breakEvenUnitsDaily: null,
			breakEvenRevenueMonthly: null,
			breakEvenRevenueAnnual: null,
			targetMonthlyUnits,
			targetMonthlyRevenue,
			targetMonthlyTotalCost,
			targetMonthlyProfit,
			marginOfSafetyPct: null,
			marginOfSafetyUnits: null,
			marginOfSafetyDollars: null,
			statusTone: 'fail',
			statusLabel: 'No Positive Contribution Margin — Raise Price or Cut COGS'
		};
	}

	const breakEvenUnitsMonthly = totalMonthlyFixedCosts / contributionMarginPerUnit;
	const breakEvenUnitsDaily = breakEvenUnitsMonthly / 30;
	const breakEvenRevenueMonthly = breakEvenUnitsMonthly * averageOrderValue;
	const breakEvenRevenueAnnual = breakEvenRevenueMonthly * 12;

	const marginOfSafetyUnits = targetMonthlyUnits - breakEvenUnitsMonthly;
	const marginOfSafetyDollars = targetMonthlyRevenue - breakEvenRevenueMonthly;

	let marginOfSafetyPct: number;
	let statusTone: MarginOfSafetyTone;
	let statusLabel: string;

	if (targetMonthlyRevenue <= 0) {
		if (totalMonthlyFixedCosts === 0) {
			marginOfSafetyPct = 0;
			statusTone = 'caution';
			statusLabel = 'Enter Fixed Costs & Target Sales';
		} else {
			marginOfSafetyPct = -100;
			statusTone = 'fail';
			statusLabel = 'Below Break-Even — Increase Target Volume';
		}
	} else {
		marginOfSafetyPct = ((targetMonthlyRevenue - breakEvenRevenueMonthly) / targetMonthlyRevenue) * 100;
		if (marginOfSafetyPct >= 20) {
			statusTone = 'pass';
			statusLabel = 'Healthy Cushion — Clears 20% Margin of Safety';
		} else if (marginOfSafetyPct >= 0) {
			statusTone = 'caution';
			statusLabel = 'Thin Cushion — Below 20% Margin of Safety';
		} else {
			statusTone = 'fail';
			statusLabel = 'Below Break-Even — Monthly Shortfall at Target Volume';
		}
	}

	return {
		averageOrderValue,
		cogsPct,
		variableCostPerUnit,
		contributionMarginPerUnit,
		contributionMarginPct,
		monthlyFixedOpex,
		monthlyDebtService,
		totalMonthlyFixedCosts,
		isViable: true,
		breakEvenUnitsMonthly,
		breakEvenUnitsDaily,
		breakEvenRevenueMonthly,
		breakEvenRevenueAnnual,
		targetMonthlyUnits,
		targetMonthlyRevenue,
		targetMonthlyTotalCost,
		targetMonthlyProfit,
		marginOfSafetyPct,
		marginOfSafetyUnits,
		marginOfSafetyDollars,
		statusTone,
		statusLabel
	};
}

export function computePresetMonthlyFixedOpex(d: PlanInput): number {
	return Math.round(
		d.monthlyRent +
			d.monthlyPayroll * (1 + d.payrollBurdenPct) +
			d.monthlyMarketing +
			d.monthlyUtilitiesInsurance +
			d.monthlySoftwareSupplies +
			d.monthlyOtherOpex
	);
}

export function computePresetBreakEvenDefaults(d: PlanInput): BreakEvenInput {
	const monthlyDebt =
		d.loanAmount > 0
			? Math.round(computeMonthlyLoanPayment(d.loanAmount, d.loanInterestRate, d.loanTermMonths))
			: 0;
	return {
		averageOrderValue: d.avgTicket,
		cogsPct: Math.round(d.cogsPct * 1000) / 10,
		monthlyFixedOpex: computePresetMonthlyFixedOpex(d),
		monthlyDebtService: monthlyDebt,
		targetMonthlyUnits: d.monthlyUnitsY1Target
	};
}

export function scaleOpexToMonthlyTotal(
	base: PlanInput,
	targetMonthlyFixedOpex: number
): Partial<PlanInput> {
	const target = Math.max(0, Math.round(targetMonthlyFixedOpex));
	if (target === 0) {
		return {
			monthlyRent: 0,
			monthlyPayroll: 0,
			monthlyMarketing: 0,
			monthlyUtilitiesInsurance: 0,
			monthlySoftwareSupplies: 0,
			monthlyOtherOpex: 0
		};
	}

	const baseTotal = computePresetMonthlyFixedOpex(base);
	if (baseTotal <= 0) {
		return {
			monthlyRent: 0,
			monthlyPayroll: 0,
			monthlyMarketing: 0,
			monthlyUtilitiesInsurance: 0,
			monthlySoftwareSupplies: 0,
			monthlyOtherOpex: target
		};
	}

	const ratio = target / baseTotal;
	const monthlyRent = Math.round(base.monthlyRent * ratio);
	const monthlyPayroll = Math.round(base.monthlyPayroll * ratio);
	const monthlyMarketing = Math.round(base.monthlyMarketing * ratio);
	const monthlyUtilitiesInsurance = Math.round(base.monthlyUtilitiesInsurance * ratio);
	const monthlySoftwareSupplies = Math.round(base.monthlySoftwareSupplies * ratio);

	const loadedSubtotal =
		monthlyRent +
		monthlyPayroll * (1 + base.payrollBurdenPct) +
		monthlyMarketing +
		monthlyUtilitiesInsurance +
		monthlySoftwareSupplies;
	const monthlyOtherOpex = Math.max(0, Math.round(target - loadedSubtotal));

	return {
		monthlyRent,
		monthlyPayroll,
		monthlyMarketing,
		monthlyUtilitiesInsurance,
		monthlySoftwareSupplies,
		monthlyOtherOpex
	};
}
