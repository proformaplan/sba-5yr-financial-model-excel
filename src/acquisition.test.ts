import assert from 'node:assert/strict';
import {
	ACQUISITION_ARCHETYPES,
	computeAcquisitionModel
} from './acquisition.ts';
import { computeSbaGuaranteeFee } from './sbaLoan.ts';

// 1. Standard 80/10/10 deal: full-standby seller note vs amortizing seller note
{
	const fullStandby = computeAcquisitionModel({
		purchasePrice: 750_000,
		annualSde: 260_000,
		buyerReplacementSalary: 90_000,
		buyerCashEquityPct: 10,
		sellerNotePct: 10,
		sellerNoteFullStandby: true,
		sellerNoteRatePct: 6.0,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 35_000
	});

	assert.equal(fullStandby.totalProjectCost, 785_000);
	assert.equal(fullStandby.buyerCashEquity, 78_500);
	assert.equal(fullStandby.sellerNoteAmount, 78_500);
	assert.equal(fullStandby.sbaLoanAmount, 628_000);
	assert.ok(Math.abs(fullStandby.valuationMultiple - 750_000 / 260_000) < 1e-6);
	assert.equal(fullStandby.cashFlowAvailableForDebtService, 170_000);
	assert.equal(fullStandby.sellerNoteMonthlyPayment, 0);
	assert.equal(fullStandby.sellerNoteAnnualDebtService, 0);

	// Verify exact SBA PMT
	const r = 0.105 / 12;
	const expectedSbaPmt = (628_000 * (r * Math.pow(1 + r, 120))) / (Math.pow(1 + r, 120) - 1);
	assert.ok(Math.abs(fullStandby.sbaMonthlyPayment - expectedSbaPmt) < 0.01);
	assert.ok(Math.abs(fullStandby.totalAnnualDebtService - expectedSbaPmt * 12) < 0.05);
	assert.ok(fullStandby.acquisitionDscr >= 1.25);
	assert.equal(fullStandby.dscrStatus, 'strong');
	assert.equal(fullStandby.qualifyingStandbyCreditPct, 5);
	assert.equal(fullStandby.effectiveEquityInjectionPct, 15);
	assert.equal(fullStandby.clearsEquityFloor, true);

	// Guarantee fee matches sbaLoan.ts
	const expectedFee = computeSbaGuaranteeFee(628_000);
	assert.equal(fullStandby.estimatedGuaranteeFee, expectedFee.fee);

	// Now compare with amortizing seller note (not on full standby)
	const amortizing = computeAcquisitionModel({
		purchasePrice: 750_000,
		annualSde: 260_000,
		buyerReplacementSalary: 90_000,
		buyerCashEquityPct: 10,
		sellerNotePct: 10,
		sellerNoteFullStandby: false,
		sellerNoteRatePct: 6.0,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 35_000
	});

	const rs = 0.06 / 12;
	const expectedSellerPmt = (78_500 * (rs * Math.pow(1 + rs, 60))) / (Math.pow(1 + rs, 60) - 1);
	assert.ok(Math.abs(amortizing.sellerNoteMonthlyPayment - expectedSellerPmt) < 0.01);
	assert.ok(
		amortizing.totalAnnualDebtService > fullStandby.totalAnnualDebtService,
		'Amortizing seller note increases total annual debt service'
	);
	assert.ok(
		amortizing.acquisitionDscr < fullStandby.acquisitionDscr,
		'Amortizing seller note lowers DSCR vs full standby'
	);
	assert.equal(amortizing.qualifyingStandbyCreditPct, 0);
	assert.equal(amortizing.effectiveEquityInjectionPct, 10);
	assert.equal(amortizing.clearsEquityFloor, true);
	assert.ok(amortizing.buyerAnnualFreeCashFlow < fullStandby.buyerAnnualFreeCashFlow);
	console.log('  [PASS] computeAcquisitionModel 80/10/10 full standby vs amortizing seller note');
}

// 2. Equity floor pass: 5% buyer cash + 5% full-standby seller note = 10% effective equity
{
	const res = computeAcquisitionModel({
		purchasePrice: 500_000,
		annualSde: 190_000,
		buyerReplacementSalary: 70_000,
		buyerCashEquityPct: 5,
		sellerNotePct: 5,
		sellerNoteFullStandby: true,
		sellerNoteRatePct: 6,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 0
	});

	assert.equal(res.qualifyingStandbyCreditPct, 5);
	assert.equal(res.effectiveEquityInjectionPct, 10);
	assert.equal(res.clearsEquityFloor, true);

	// Same 5% cash + 5% NON-standby seller note must FAIL equity floor
	const nonStandby = computeAcquisitionModel({
		purchasePrice: 500_000,
		annualSde: 190_000,
		buyerReplacementSalary: 70_000,
		buyerCashEquityPct: 5,
		sellerNotePct: 5,
		sellerNoteFullStandby: false,
		sellerNoteRatePct: 6,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 0
	});
	assert.equal(nonStandby.qualifyingStandbyCreditPct, 0);
	assert.equal(nonStandby.effectiveEquityInjectionPct, 5);
	assert.equal(nonStandby.clearsEquityFloor, false);
	console.log('  [PASS] computeAcquisitionModel 5% cash + 5% full-standby equity floor pass');
}

// 3. Equity floor FAIL: 4% buyer cash + 10% full-standby seller note (buyer cash < 5%)
{
	const res = computeAcquisitionModel({
		purchasePrice: 600_000,
		annualSde: 220_000,
		buyerReplacementSalary: 80_000,
		buyerCashEquityPct: 4,
		sellerNotePct: 10,
		sellerNoteFullStandby: true,
		sellerNoteRatePct: 6,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 0
	});

	assert.equal(res.qualifyingStandbyCreditPct, 5);
	assert.equal(res.effectiveEquityInjectionPct, 9);
	assert.equal(res.clearsEquityFloor, false);
	console.log('  [PASS] computeAcquisitionModel 4% buyer cash + 10% standby fails equity floor');
}

// 4. 0% debt edge case (100% buyer cash)
{
	const res = computeAcquisitionModel({
		purchasePrice: 400_000,
		annualSde: 160_000,
		buyerReplacementSalary: 60_000,
		buyerCashEquityPct: 100,
		sellerNotePct: 0,
		sellerNoteFullStandby: true,
		sellerNoteRatePct: 6,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 20_000
	});

	assert.equal(res.sbaLoanAmount, 0);
	assert.equal(res.sbaAnnualDebtService, 0);
	assert.equal(res.totalAnnualDebtService, 0);
	assert.equal(res.acquisitionDscr, 0);
	assert.equal(res.dscrStatus, 'strong');
	assert.equal(res.buyerAnnualFreeCashFlow, 100_000);
	assert.ok(Math.abs(res.year1CashOnCashReturnPct - (100_000 / 420_000) * 100) < 0.01);
	assert.equal(res.estimatedGuaranteeFee, 0);
	assert.equal(res.clearsEquityFloor, true);
	console.log('  [PASS] computeAcquisitionModel 0% debt edge case');
}

// 5. Negative cash flow edge case (replacement salary exceeds SDE)
{
	const res = computeAcquisitionModel({
		purchasePrice: 500_000,
		annualSde: 80_000,
		buyerReplacementSalary: 110_000,
		buyerCashEquityPct: 15,
		sellerNotePct: 10,
		sellerNoteFullStandby: true,
		sellerNoteRatePct: 6,
		sellerNoteTermYears: 5,
		sbaInterestRatePct: 10.5,
		sbaTermYears: 10,
		workingCapitalAdded: 25_000
	});

	assert.equal(res.cashFlowAvailableForDebtService, -30_000);
	assert.ok(res.acquisitionDscr < 0);
	assert.equal(res.dscrStatus, 'weak');
	assert.ok(res.buyerAnnualFreeCashFlow < -30_000);
	assert.ok(res.year1CashOnCashReturnPct < 0);
	console.log('  [PASS] computeAcquisitionModel negative cash flow edge case');
}

// 6. All 5 deal archetypes produce realistic passing models
{
	assert.equal(ACQUISITION_ARCHETYPES.length, 5);
	for (const arch of ACQUISITION_ARCHETYPES) {
		const res = computeAcquisitionModel({
			purchasePrice: arch.purchasePrice,
			annualSde: arch.annualSde,
			buyerReplacementSalary: arch.buyerReplacementSalary,
			buyerCashEquityPct: 10,
			sellerNotePct: 10,
			sellerNoteFullStandby: true,
			sellerNoteRatePct: 6,
			sellerNoteTermYears: 5,
			sbaInterestRatePct: 10.5,
			sbaTermYears: 10,
			workingCapitalAdded: arch.workingCapitalAdded
		});
		assert.ok(Number.isFinite(res.acquisitionDscr) && res.acquisitionDscr >= 1.25, arch.id);
		assert.equal(res.clearsEquityFloor, true, arch.id);
	}
	console.log(`  [PASS] all ${ACQUISITION_ARCHETYPES.length} deal archetypes produce valid SBA acquisition models`);
}

console.log('ALL ACQUISITION UNIT TESTS PASSED!');
