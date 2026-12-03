import assert from 'node:assert/strict';
import { INDUSTRY_PRESETS } from './presets.ts';
import {
	computePresetSbaLoanDefaults,
	computeSbaGuaranteeFee,
	computeSbaLoan
} from './sbaLoan.ts';

// 1. Standard 10-year SBA 7(a) PMT accuracy & DSCR minimum EBITDA math
{
	const res = computeSbaLoan({
		totalProjectCost: 400_000,
		equityPct: 0.2,
		annualInterestRate: 0.105,
		termYears: 10,
		program: 'sba_7a_10yr'
	});

	assert.equal(res.ownerEquity, 80_000);
	assert.equal(res.loanAmount, 320_000);
	assert.equal(res.clearsSbaEquityFloor, true);

	// Standard PMT: 320000 * (0.105/12 * (1+0.105/12)^120) / ((1+0.105/12)^120 - 1) = 4317.92...
	const r = 0.105 / 12;
	const expectedPmt = (320_000 * (r * Math.pow(1 + r, 120))) / (Math.pow(1 + r, 120) - 1);
	assert.ok(Math.abs(res.monthlyPayment - expectedPmt) < 0.01);
	assert.ok(Math.abs(res.annualDebtService - expectedPmt * 12) < 0.05);
	assert.ok(Math.abs(res.minEbitda115 - res.annualDebtService * 1.15) < 0.01);
	assert.ok(Math.abs(res.minEbitda125 - res.annualDebtService * 1.25) < 0.01);

	// 5-year schedule integrity
	assert.equal(res.yearlySchedule.length, 5);
	assert.ok(Math.abs(res.yearlySchedule[0].openingBalance - 320_000) < 0.01);
	for (let i = 0; i < 5; i += 1) {
		const row = res.yearlySchedule[i];
		assert.equal(row.year, i + 1);
		assert.ok(Math.abs(row.principalPaid + row.interestPaid - row.annualPayment) < 0.01);
		assert.ok(Math.abs(row.openingBalance - row.principalPaid - row.endingBalance) < 0.01);
		if (i > 0) {
			assert.ok(Math.abs(row.openingBalance - res.yearlySchedule[i - 1].endingBalance) < 0.01);
		}
	}
	assert.ok(
		Math.abs(res.fiveYearPrincipal - (320_000 - res.yearlySchedule[4].endingBalance)) < 0.02
	);
	// Tiered SBA guarantee fee: $320k is in $150k-$700k tier -> 75% guaranteed * 3.0% = $7,200
	assert.equal(res.guaranteedPortion, 240_000);
	assert.equal(res.estimatedSbaGuaranteeFee, 7_200);
	console.log('  [PASS] computeSbaLoan standard 10-year PMT, schedule, DSCR EBITDA & fee');
}

// 2. 0% interest edge case (and 5-year full payoff)
{
	const res = computeSbaLoan({
		totalProjectCost: 120_000,
		equityPct: 0.1,
		annualInterestRate: 0,
		termYears: 5,
		program: 'sba_7a_10yr'
	});

	assert.equal(res.loanAmount, 108_000);
	assert.equal(res.monthlyPayment, 1_800);
	assert.equal(res.annualDebtService, 21_600);
	assert.equal(res.fiveYearInterest, 0);
	assert.equal(res.totalLifetimeInterest, 0);
	assert.equal(res.fiveYearPrincipal, 108_000);
	assert.equal(res.yearlySchedule[4].endingBalance, 0);
	assert.equal(res.clearsSbaEquityFloor, true);
	// <= $150k -> 85% guaranteed * 2.0%
	assert.ok(Math.abs(res.estimatedSbaGuaranteeFee - 108_000 * 0.85 * 0.02) < 0.01);
	console.log('  [PASS] computeSbaLoan 0% interest & 5-year full payoff');
}

// 3. 10-year vs 25-year balance paydown & lifetime interest comparison
{
	const loan10 = computeSbaLoan({
		totalProjectCost: 1_000_000,
		equityPct: 0.15,
		annualInterestRate: 0.095,
		termYears: 10,
		program: 'sba_7a_10yr'
	});
	const loan25 = computeSbaLoan({
		totalProjectCost: 1_000_000,
		equityPct: 0.15,
		annualInterestRate: 0.095,
		termYears: 25,
		program: 'sba_real_estate_25yr'
	});

	assert.equal(loan10.loanAmount, 850_000);
	assert.equal(loan25.loanAmount, 850_000);
	assert.ok(loan25.monthlyPayment < loan10.monthlyPayment, '25-year monthly payment must be lower');
	assert.ok(
		loan10.fiveYearPrincipal > loan25.fiveYearPrincipal * 2,
		'10-year loan pays down significantly more principal in first 5 years'
	);
	assert.ok(
		loan25.yearlySchedule[4].endingBalance > loan10.yearlySchedule[4].endingBalance,
		'25-year loan has higher Year-5 ending balance'
	);
	assert.ok(
		loan25.totalLifetimeInterest > loan10.totalLifetimeInterest * 2,
		'25-year loan incurs substantially higher lifetime interest'
	);
	console.log('  [PASS] computeSbaLoan 10-year vs 25-year amortization paydown');
}

// 4. Equity floor flag (< 10% fails, >= 10% passes) & >$1M guaranteed portion surcharge
{
	const lowEq = computeSbaLoan({
		totalProjectCost: 500_000,
		equityPct: 0.05,
		annualInterestRate: 0.11,
		termYears: 10,
		program: 'sba_7a_acq'
	});
	assert.equal(lowEq.clearsSbaEquityFloor, false);

	const exactEq = computeSbaLoan({
		totalProjectCost: 500_000,
		equityPct: 0.1,
		annualInterestRate: 0.11,
		termYears: 10,
		program: 'sba_7a_acq'
	});
	assert.equal(exactEq.clearsSbaEquityFloor, true);

	// $2,000,000 loan -> 75% guaranteed = $1,500,000
	// Fee = 3.5% * $1,500,000 ($52,500) + 0.25% * $500,000 ($1,250) = $53,750
	const largeFee = computeSbaGuaranteeFee(2_000_000);
	assert.equal(largeFee.guaranteedPortion, 1_500_000);
	assert.equal(largeFee.fee, 53_750);
	console.log('  [PASS] computeSbaLoan equity floor flag & large-loan guarantee fee tier');
}

// 5. All 24 industry presets produce valid SBA loan defaults and finite schedules
{
	assert.equal(INDUSTRY_PRESETS.length, 24);
	for (const preset of INDUSTRY_PRESETS) {
		const defaults = computePresetSbaLoanDefaults(preset.defaults);
		const res = computeSbaLoan(defaults);
		assert.ok(Number.isFinite(res.monthlyPayment) && res.monthlyPayment >= 0, preset.slug);
		assert.ok(Number.isFinite(res.estimatedSbaGuaranteeFee), preset.slug);
		assert.equal(res.yearlySchedule.length, 5, preset.slug);
	}
	console.log(`  [PASS] all ${INDUSTRY_PRESETS.length} industry presets produce valid SBA loan models`);
}

console.log('ALL SBA LOAN UNIT TESTS PASSED!');
