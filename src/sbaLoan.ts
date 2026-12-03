import type { FundingPurpose, PlanInput } from './types.ts';

export type SbaLoanProgram = 'sba_7a_10yr' | 'sba_7a_acq' | 'sba_real_estate_25yr';

export interface SbaLoanProgramPreset {
	id: SbaLoanProgram;
	label: string;
	shortLabel: string;
	defaultTermYears: number;
	defaultInterestRate: number;
	defaultEquityPct: number;
	fundingPurpose: FundingPurpose;
	description: string;
}

export const SBA_LOAN_PROGRAMS: SbaLoanProgramPreset[] = [
	{
		id: 'sba_7a_10yr',
		label: 'Working Capital & Equipment · 10 Yr',
		shortLabel: 'Working Capital & Equipment (10 Yr)',
		defaultTermYears: 10,
		defaultInterestRate: 0.105,
		defaultEquityPct: 0.15,
		fundingPurpose: 'sba_7a',
		description: 'Standard SBA 7(a) term loan for startup buildout, machinery, inventory, and working capital.'
	},
	{
		id: 'sba_7a_acq',
		label: 'Business Acquisition · 10 Yr',
		shortLabel: 'Business Acquisition (10 Yr)',
		defaultTermYears: 10,
		defaultInterestRate: 0.1075,
		defaultEquityPct: 0.10,
		fundingPurpose: 'acquisition',
		description: 'SBA 7(a) change-of-ownership financing with 10% minimum equity injection under SOP 50 10 8.1.'
	},
	{
		id: 'sba_real_estate_25yr',
		label: 'Commercial Real Estate · 25 Yr',
		shortLabel: 'Commercial Real Estate (25 Yr)',
		defaultTermYears: 25,
		defaultInterestRate: 0.095,
		defaultEquityPct: 0.15,
		fundingPurpose: 'sba_504',
		description: 'Owner-occupied commercial real estate acquisition or ground-up construction amortized over 25 years.'
	}
];

export interface SbaLoanInput {
	totalProjectCost: number;
	equityPct: number; // 0.05 to 0.50 (clamped 0..1 for pure math)
	annualInterestRate: number; // e.g., 0.105 for 10.5% (0 supported)
	termYears: number; // 5 to 25 (clamped >= 1 for pure math)
	program: SbaLoanProgram;
}

export interface SbaLoanYearRow {
	year: number;
	openingBalance: number;
	annualPayment: number;
	principalPaid: number;
	interestPaid: number;
	endingBalance: number;
}

export interface SbaLoanResult {
	program: SbaLoanProgram;
	totalProjectCost: number;
	equityPct: number;
	annualInterestRate: number;
	termYears: number;
	termMonths: number;
	ownerEquity: number;
	loanAmount: number;
	monthlyPayment: number;
	annualDebtService: number;
	fiveYearPrincipal: number;
	fiveYearInterest: number;
	totalLifetimeInterest: number;
	minEbitda115: number;
	minEbitda125: number;
	clearsSbaEquityFloor: boolean;
	guaranteedPortion: number;
	guaranteePct: number;
	estimatedSbaGuaranteeFee: number;
	yearlySchedule: SbaLoanYearRow[];
}

function finiteNonNeg(value: number): number {
	return Number.isFinite(value) && value > 0 ? value : 0;
}

export function computeSbaGuaranteeFee(loanAmount: number): {
	guaranteePct: number;
	guaranteedPortion: number;
	fee: number;
} {
	const principal = finiteNonNeg(loanAmount);
	if (principal <= 0) {
		return { guaranteePct: 0.85, guaranteedPortion: 0, fee: 0 };
	}

	const guaranteePct = principal <= 150_000 ? 0.85 : 0.75;
	const guaranteedPortion = principal * guaranteePct;

	let fee = 0;
	if (principal <= 150_000) {
		fee = guaranteedPortion * 0.02;
	} else if (principal <= 700_000) {
		fee = guaranteedPortion * 0.03;
	} else {
		fee = guaranteedPortion * 0.035 + Math.max(0, guaranteedPortion - 1_000_000) * 0.0025;
	}

	return { guaranteePct, guaranteedPortion, fee: Math.round(fee * 100) / 100 };
}

export function computeSbaLoan(input: SbaLoanInput): SbaLoanResult {
	const totalProjectCost = finiteNonNeg(input.totalProjectCost);
	const rawEquity = Number.isFinite(input.equityPct) ? input.equityPct : 0;
	const equityPct = Math.min(1, Math.max(0, rawEquity));
	const annualInterestRate = finiteNonNeg(input.annualInterestRate);
	const rawYears = Number.isFinite(input.termYears) ? Math.round(input.termYears) : 10;
	const termYears = Math.max(1, rawYears);
	const termMonths = termYears * 12;

	const ownerEquity = totalProjectCost * equityPct;
	const loanAmount = Math.max(0, totalProjectCost - ownerEquity);

	let monthlyPayment = 0;
	if (loanAmount > 0) {
		if (annualInterestRate <= 0) {
			monthlyPayment = loanAmount / termMonths;
		} else {
			const r = annualInterestRate / 12;
			const factor = Math.pow(1 + r, termMonths);
			monthlyPayment = (loanAmount * (r * factor)) / (factor - 1);
		}
	}

	const annualDebtService = monthlyPayment * 12;
	const totalLifetimeInterest =
		loanAmount > 0 ? Math.max(0, monthlyPayment * termMonths - loanAmount) : 0;

	const monthlyRate = annualInterestRate / 12;
	const yearlySchedule: SbaLoanYearRow[] = [];
	let balance = loanAmount;
	let fiveYearPrincipal = 0;
	let fiveYearInterest = 0;

	const scheduleYears = 5;
	for (let year = 1; year <= scheduleYears; year += 1) {
		const openingBalance = balance;
		let yearPrincipal = 0;
		let yearInterest = 0;
		let yearPayment = 0;

		for (let m = 1; m <= 12; m += 1) {
			const globalMonth = (year - 1) * 12 + m;
			if (balance <= 1e-6 || globalMonth > termMonths) {
				balance = 0;
				break;
			}
			const interest = balance * monthlyRate;
			let principal = monthlyPayment - interest;
			if (globalMonth === termMonths || principal >= balance - 1e-4) {
				principal = balance;
			}
			const payment = interest + principal;
			balance = Math.max(0, balance - principal);
			if (balance < 0.005) balance = 0;

			yearInterest += interest;
			yearPrincipal += principal;
			yearPayment += payment;
		}

		fiveYearPrincipal += yearPrincipal;
		fiveYearInterest += yearInterest;

		yearlySchedule.push({
			year,
			openingBalance,
			annualPayment: yearPayment,
			principalPaid: yearPrincipal,
			interestPaid: yearInterest,
			endingBalance: balance
		});
	}

	const { guaranteePct, guaranteedPortion, fee } = computeSbaGuaranteeFee(loanAmount);

	return {
		program: input.program,
		totalProjectCost,
		equityPct,
		annualInterestRate,
		termYears,
		termMonths,
		ownerEquity,
		loanAmount,
		monthlyPayment,
		annualDebtService,
		fiveYearPrincipal,
		fiveYearInterest,
		totalLifetimeInterest,
		minEbitda115: annualDebtService * 1.15,
		minEbitda125: annualDebtService * 1.25,
		clearsSbaEquityFloor: equityPct >= 0.1 - 1e-9,
		guaranteedPortion,
		guaranteePct,
		estimatedSbaGuaranteeFee: fee,
		yearlySchedule
	};
}

export function computePresetSbaLoanDefaults(defaults: PlanInput): SbaLoanInput {
	const totalUses =
		defaults.capexEquipmentBuildout +
		defaults.initialInventory +
		defaults.startupFeesLicenses +
		defaults.workingCapitalReserve;
	const totalSources = defaults.ownerEquityInjection + defaults.loanAmount;
	const totalProjectCost = Math.max(10_000, Math.round(totalUses > 0 ? totalUses : totalSources));
	const rawEquityPct = totalProjectCost > 0 ? defaults.ownerEquityInjection / totalProjectCost : 0.15;
	const equityPct = Number(Math.min(0.5, Math.max(0.05, rawEquityPct)).toFixed(4));
	const termYears = Math.min(25, Math.max(5, Math.round((defaults.loanTermMonths || 120) / 12)));
	const annualInterestRate = Number(
		Math.min(0.18, Math.max(0.04, defaults.loanInterestRate || 0.105)).toFixed(4)
	);
	const program: SbaLoanProgram =
		termYears >= 20
			? 'sba_real_estate_25yr'
			: defaults.purpose === 'acquisition'
				? 'sba_7a_acq'
				: 'sba_7a_10yr';

	return {
		totalProjectCost,
		equityPct,
		annualInterestRate,
		termYears,
		program
	};
}
