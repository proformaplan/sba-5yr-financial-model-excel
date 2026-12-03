import assert from 'node:assert/strict';
import {
	computeBreakEven,
	computePresetBreakEvenDefaults,
	computePresetMonthlyFixedOpex,
	scaleOpexToMonthlyTotal
} from './breakeven.ts';
import { INDUSTRY_PRESETS } from './presets.ts';

// 1. Standard profitable scenario
{
	const res = computeBreakEven({
		averageOrderValue: 50,
		cogsPct: 30,
		monthlyFixedOpex: 14000,
		monthlyDebtService: 3500,
		targetMonthlyUnits: 700
	});

	assert.equal(res.isViable, true);
	assert.equal(res.variableCostPerUnit, 15);
	assert.equal(res.contributionMarginPerUnit, 35);
	assert.equal(res.contributionMarginPct, 70);
	assert.equal(res.totalMonthlyFixedCosts, 17500);
	assert.equal(res.breakEvenUnitsMonthly, 500);
	assert.ok(Math.abs((res.breakEvenUnitsDaily ?? 0) - 500 / 30) < 1e-9);
	assert.equal(res.breakEvenRevenueMonthly, 25000);
	assert.equal(res.breakEvenRevenueAnnual, 300000);
	assert.equal(res.targetMonthlyRevenue, 35000);
	assert.equal(res.targetMonthlyProfit, 7000);
	assert.equal(res.marginOfSafetyUnits, 200);
	assert.equal(res.marginOfSafetyDollars, 10000);
	assert.ok(Math.abs((res.marginOfSafetyPct ?? 0) - (10000 / 35000) * 100) < 1e-9);
	assert.equal(res.statusTone, 'pass');
	console.log('  [PASS] computeBreakEven standard profitable scenario');
}

// 2. Thin cushion (0% <= MoS < 20%) -> caution
{
	const res = computeBreakEven({
		averageOrderValue: 100,
		cogsPct: 50,
		monthlyFixedOpex: 10000,
		monthlyDebtService: 0,
		targetMonthlyUnits: 220
	});

	assert.equal(res.breakEvenUnitsMonthly, 200);
	assert.equal(res.breakEvenRevenueMonthly, 20000);
	assert.equal(res.targetMonthlyProfit, 1000);
	assert.ok((res.marginOfSafetyPct ?? 0) > 0 && (res.marginOfSafetyPct ?? 0) < 20);
	assert.equal(res.statusTone, 'caution');
	console.log('  [PASS] computeBreakEven thin cushion caution threshold');
}

// 3. Below break-even -> negative margin of safety & fail
{
	const res = computeBreakEven({
		averageOrderValue: 20,
		cogsPct: 25,
		monthlyFixedOpex: 15000,
		monthlyDebtService: 0,
		targetMonthlyUnits: 800
	});

	assert.equal(res.breakEvenUnitsMonthly, 1000);
	assert.equal(res.breakEvenRevenueMonthly, 20000);
	assert.equal(res.targetMonthlyRevenue, 16000);
	assert.equal(res.targetMonthlyProfit, -3000);
	assert.equal(res.marginOfSafetyDollars, -4000);
	assert.equal(res.marginOfSafetyPct, -25);
	assert.equal(res.statusTone, 'fail');
	console.log('  [PASS] computeBreakEven below break-even shortfall');
}

// 4. Zero / 100% COGS (zero contribution margin) edge case
{
	const zeroMargin = computeBreakEven({
		averageOrderValue: 40,
		cogsPct: 100,
		monthlyFixedOpex: 8000,
		monthlyDebtService: 1000,
		targetMonthlyUnits: 500
	});
	assert.equal(zeroMargin.isViable, false);
	assert.equal(zeroMargin.contributionMarginPerUnit, 0);
	assert.equal(zeroMargin.breakEvenUnitsMonthly, null);
	assert.equal(zeroMargin.breakEvenRevenueMonthly, null);
	assert.equal(zeroMargin.marginOfSafetyPct, null);
	assert.equal(zeroMargin.statusTone, 'fail');

	const zeroPrice = computeBreakEven({
		averageOrderValue: 0,
		cogsPct: 30,
		monthlyFixedOpex: 5000,
		monthlyDebtService: 0,
		targetMonthlyUnits: 300
	});
	assert.equal(zeroPrice.isViable, false);
	assert.equal(zeroPrice.breakEvenUnitsMonthly, null);
	assert.equal(zeroPrice.statusTone, 'fail');
	console.log('  [PASS] computeBreakEven zero price & 100% COGS edge cases');
}

// 5. All 24 industry presets produce finite viable break-even results & opex scaling matches
{
	assert.equal(INDUSTRY_PRESETS.length, 24, 'Expected 24 industry presets');
	for (const preset of INDUSTRY_PRESETS) {
		const defaults = computePresetBreakEvenDefaults(preset.defaults);
		const res = computeBreakEven(defaults);
		assert.equal(res.isViable, true, `${preset.slug} should have positive contribution margin`);
		assert.ok(
			res.breakEvenUnitsMonthly !== null && Number.isFinite(res.breakEvenUnitsMonthly),
			`${preset.slug} break-even units must be finite`
		);
		assert.ok(
			res.breakEvenRevenueMonthly !== null && res.breakEvenRevenueMonthly > 0,
			`${preset.slug} break-even revenue must be positive`
		);

		const scaledPatch = scaleOpexToMonthlyTotal(preset.defaults, 25000);
		const merged = { ...preset.defaults, ...scaledPatch };
		const newTotal = computePresetMonthlyFixedOpex(merged);
		assert.ok(
			Math.abs(newTotal - 25000) <= 5,
			`${preset.slug} scaled opex expected ~25000, got ${newTotal}`
		);
	}
	console.log(`  [PASS] all ${INDUSTRY_PRESETS.length} industry presets viable & opex scaling accurate`);
}

console.log('ALL BREAK-EVEN UNIT TESTS PASSED!');
