import { describe, test, expect } from "bun:test";
import {
  payment,
  calculate,
  defaultProperty,
  defaultProfile,
  incomeTax,
  basicDeduction,
  normalizeProfile,
  deductionTotals,
  emptyDeductions,
} from "./calculator";
import {
  projectCashFlow,
  defaultProjection,
  normalizeProjection,
  ratePeriodErrors,
  recoverySummary,
} from "./calculator";
describe("sale and recovery of initial investment", () => {
  test('fixed rent increases add to monthly rent every two years and ignore the inactive percent value',()=>{
    const settings={...defaultProjection,horizon:6,rentGrowth:10,rentGrowthMode:'amount' as const,rentGrowthAmount:3000};
    const rows=projectCashFlow({...defaultProperty,rent:100000},settings);
    expect(rows.map(row=>row.rent)).toEqual([100000,100000,103000,103000,106000,106000]);
    const flat=projectCashFlow({...defaultProperty,rent:100000},{...settings,rentGrowth:0,rentGrowthAmount:0});
    expect(flat[4].rent).toBe(100000);
    expect(projectCashFlow({...defaultProperty,rent:100000},{...settings,rentGrowthMode:'percent'})[4].rent).toBeCloseTo(121000);
  });
  test('fixed rent settings normalize and persist without changing percent calculations',()=>{
    const settings={...defaultProjection,rentGrowthMode:'amount' as const,rentGrowthAmount:2500};
    const restored=normalizeProjection(JSON.parse(JSON.stringify(settings)));
    expect(restored.rentGrowthMode).toBe('amount');expect(restored.rentGrowthAmount).toBe(2500);
    expect(projectCashFlow(defaultProperty,restored)[2].rent).toBe(defaultProperty.rent+2500);
    expect(normalizeProjection({...settings,rentGrowthAmount:-1})).toEqual(defaultProjection);
    expect(projectCashFlow(defaultProperty,{...restored,rentGrowthMode:'percent',rentGrowth:0})[2].rent).toBe(defaultProperty.rent);
  });
  const p = {
    ...defaultProperty,
    price: 120,
    depreciation: 0, // Financing/recovery fixture; transfer-tax cases are tested separately.
    down: 20,
    closing: 12,
    rate: 0,
    years: 10,
    rent: 10000,
    vacancy: 0,
    costs: {
      management: 0,
      reserve: 0,
      agency: 0,
      tax: 0,
      insurance: 0,
      other: 0,
    },
  };
  const settings = { ...defaultProjection, horizon: 20 };
  test("same-price sale recovers closing costs in December; rental-only recovery is later", () => {
    const rows = projectCashFlow(p, settings),
      summary = recoverySummary(rows, settings);
    expect(summary.saleBreakEven!.calendarYear).toBe(2026);
    expect(summary.saleBreakEven!.month).toBe(12);
    expect(summary.saleBreakEven!.saleProfit).toBeCloseTo(0, 6);
    expect(summary.rentalBreakEven!.calendarYear).toBe(2036);
    expect(summary.rentalBreakEven!.month).toBe(12);
    const m = rows[0].months[0];
    expect(m.saleNet).toBeCloseTo(1200000 - m.balance, 6);
    expect(m.saleProfit).toBeCloseTo(-110000, 6);
    expect(rows[0].cumulative).toBeCloseTo(rows[0].cashFlow - 320000, 6);
  });
  test("sale costs delay recovery and lower prices delay it further", () => {
    const withCosts = { ...settings, saleCosts: 6 };
    const result = recoverySummary(projectCashFlow(p, withCosts), withCosts);
    expect(result.saleBreakEven!.calendarYear).toBe(2027);
    expect(result.saleBreakEven!.month).toBe(6);
    const reduced = { ...settings, salePriceRatio: 50 };
    const later = recoverySummary(projectCashFlow(p, reduced), reduced);
    expect(later.saleBreakEven!.calendarYear).toBe(2031);
    expect(later.saleBreakEven!.month).toBe(12);
  });
  test("cash purchase deducts purchase price only once and zero sale can require cash", () => {
    const cash = projectCashFlow({ ...p, down: p.price }, settings)[0]
      .months[0];
    expect(cash.balance).toBe(0);
    expect(cash.saleProfit).toBe(-110000);
    const zero = projectCashFlow(p, { ...settings, salePriceRatio: 0 })[0]
      .months[0];
    expect(zero.saleNet).toBeLessThan(0);
    expect(zero.saleProfit).toBeCloseTo(zero.cumulative - zero.balance, 6);
  });
  test("no recovery is explicit, selected month is bounded and required sale price balances to zero", () => {
    const vacant = recoverySummary(
      projectCashFlow({ ...p, vacancy: 100 }, settings),
      settings,
    );
    expect(vacant.saleBreakEven).toBe(null);
    expect(vacant.rentalBreakEven).toBe(null);
    const chosen = { ...settings, saleAfterMonths: 6 };
    const summary = recoverySummary(projectCashFlow(p, chosen), chosen);
    expect(summary.selected.month).toBe(6);
    expect(summary.selected.calendarYear).toBe(2026);
    const m = summary.selected;
    expect(
      m.cumulative + m.breakEvenSalePrice - m.saleCosts - m.balance,
    ).toBeCloseTo(0, 6);
    expect(
      recoverySummary(projectCashFlow(p, { ...settings, horizon: 1 }), {
        ...settings,
        saleAfterMonths: 600,
      }).selected.elapsedMonths,
    ).toBe(12);
  });
  test("sale settings survive storage normalization and default price follows purchase price", () => {
    const saved = {
      ...settings,
      salePriceRatio: 85,
      saleCosts: 42,
      saleAfterMonths: 50,
    };
    const normalized = normalizeProjection(saved);
    expect(normalized.salePriceRatio).toBe(85);
    expect(normalized.saleCosts).toBe(42);
    expect(normalized.saleAfterMonths).toBe(50);
    expect(
      projectCashFlow({ ...p, price: 200 }, settings)[0].months[0].salePrice,
    ).toBe(2000000);
  });
});
describe("monthly rate schedules", () => {
  const settings = {
    horizon: 8,
    startYear: 2026,
    rentGrowth: 2,
    ratePeriods: [
      { startYear: 2026, endYear: 2028, intervalMonths: 6, step: 0.25 },
      { startYear: 2029, endYear: 2031, intervalMonths: 12, step: 0.3 },
    ],
  };
  test("half-year changes, transition and final freeze follow calendar months", () => {
    const rows = projectCashFlow(defaultProperty, settings);
    expect(rows[0].months[0].rate).toBe(1.8);
    expect(rows[0].months[5].rate).toBe(1.8);
    expect(rows[0].months[6].rate).toBe(2.05);
    expect(rows[1].months[0].rate).toBe(2.3);
    expect(rows[2].rate).toBe(3.05);
    expect(rows[3].months[0].rate).toBe(3.35);
    expect(rows[3].months[6].rate).toBe(3.35);
    expect(rows[5].rate).toBe(3.95);
    expect(rows[6].rate).toBe(3.95);
    expect(rows[7].rate).toBe(3.95);
    expect(rows[2].rent).toBeCloseTo(defaultProperty.rent * 1.02);
  });
  test("midyear review recalculates payment with remaining principal and months", () => {
    const rows = projectCashFlow(defaultProperty, settings);
    let balance = (defaultProperty.price - defaultProperty.down) * 10000,
      interest = 0;
    const first = payment(balance, 1.8, 35);
    for (let m = 0; m < 6; m++) {
      const i = (balance * 1.8) / 1200;
      interest += i;
      balance += i - first;
    }
    const second = payment(balance, 2.05, 34.5);
    for (let m = 6; m < 12; m++) {
      const i = (balance * 2.05) / 1200;
      interest += i;
      balance += i - second;
    }
    expect(rows[0].debt).toBeCloseTo(first * 6 + second * 6, 6);
    expect(rows[0].interest).toBeCloseTo(interest, 6);
    expect(rows[0].balance).toBeCloseTo(balance, 6);
  });
  test("gaps hold the last rate and later reductions respect zero floor", () => {
    const rows = projectCashFlow(defaultProperty, {
      ...settings,
      ratePeriods: [
        { startYear: 2027, endYear: 2027, intervalMonths: 6, step: 1 },
        { startYear: 2029, endYear: 2029, intervalMonths: 6, step: -3 },
      ],
    });
    expect(rows[0].rate).toBe(1.8);
    expect(rows[1].rate).toBe(3.8);
    expect(rows[2].rate).toBe(3.8);
    expect(rows[3].rate).toBe(0);
    expect(rows[4].rate).toBe(0);
  });
  test("overlap and reversed dates are rejected; old settings retain their schedule", () => {
    expect(
      ratePeriodErrors({
        ...settings,
        ratePeriods: [
          settings.ratePeriods[0],
          { ...settings.ratePeriods[1], startYear: 2028 },
        ],
      }).length,
    ).toBeGreaterThan(0);
    expect(
      ratePeriodErrors({
        ...settings,
        ratePeriods: [{ ...settings.ratePeriods[0], endYear: 2025 }],
      }).length,
    ).toBeGreaterThan(0);
    const legacy = { horizon: 6, rateEvery: 2, rateStep: 0.25, rentGrowth: 1 };
    expect(
      projectCashFlow(defaultProperty, normalizeProjection(legacy)),
    ).toEqual(projectCashFlow(defaultProperty, legacy));
    expect(normalizeProjection({ ...settings, ratePeriods: [null] })).toEqual(
      defaultProjection,
    );
  });
  test("no periods means a fixed rate and unlimited period continues", () => {
    expect(
      projectCashFlow(defaultProperty, { ...settings, ratePeriods: [] })[7]
        .rate,
    ).toBe(1.8);
    expect(
      projectCashFlow(defaultProperty, {
        ...settings,
        ratePeriods: [
          { startYear: 2026, endYear: null, intervalMonths: 12, step: 0.3 },
        ],
      })[7].rate,
    ).toBe(3.9);
  });
});
describe("future cash flow", () => {
  test("unchanged conditions match the existing first-year calculation", () => {
    const row = projectCashFlow(defaultProperty, defaultProjection)[0],
      current = calculate(defaultProperty, defaultProfile);
    expect(row.cashFlow).toBeCloseTo(current.cf * 12+current.costs.insurance*12-row.insurancePayment+current.costs.tax*12-row.propertyTaxPayment, 6);
    expect(row.interest).toBeCloseTo(current.interest, 6);
    expect(row.cumulative).toBeCloseTo(
      row.cashFlow - (defaultProperty.down + defaultProperty.closing) * 10000,
      6,
    );
  });
  test("rent compounds at the start of years three and five", () => {
    const rows = projectCashFlow(defaultProperty, {
      ...defaultProjection,
      rentGrowth: 10,
    });
    expect(rows[1].rent).toBe(defaultProperty.rent);
    expect(rows[2].rent).toBeCloseTo(defaultProperty.rent * 1.1);
    expect(rows[4].rent).toBeCloseTo(defaultProperty.rent * 1.21);
    expect(rows[2].costs - rows[1].costs).toBe(
      12 *
        (Math.round(rows[2].rent * 0.055) - Math.round(rows[1].rent * 0.055)),
    );
  });
  test("rate reset uses remaining balance and term, and loan ends on time", () => {
    const p = { ...defaultProperty, years: 4 };
    const rows = projectCashFlow(p, {
      horizon: 5,
      rateEvery: 2,
      rateStep: 1,
      rentGrowth: 0,
    });
    expect(rows[1].rate).toBe(p.rate);
    expect(rows[2].rate).toBe(p.rate + 1);
    expect(rows[2].debt).toBeCloseTo(
      payment(rows[1].balance, p.rate + 1, 2) * 12,
      5,
    );
    expect(rows[3].balance).toBe(0);
    expect(rows[4].debt).toBe(0);
  });
  test("zero rate, falling rates, cash purchase and manual agency fee", () => {
    const p = { ...defaultProperty, years: 1, rate: 0, costs: { agency: 0 } };
    const rows = projectCashFlow(p, {
      horizon: 3,
      rateEvery: 1,
      rateStep: -1,
      rentGrowth: 10,
    });
    expect(rows[0].debt).toBeCloseTo((p.price - p.down) * 10000, 5);
    expect(rows[1].rate).toBe(0);
    expect(rows[1].debt).toBe(0);
    expect(rows[2].costs).toBe(rows[0].costs-rows[0].insurancePayment+rows[0].monthlyOperatingCosts.tax*12-rows[0].propertyTaxPayment);
    expect(
      projectCashFlow({ ...p, down: p.price }, defaultProjection)[0].debt,
    ).toBe(0);
  });
});
describe("loan and cash flow", () => {
  test("zero interest and cash purchase", () => {
    expect(payment(1200000, 0, 10)).toBe(10000);
    const r = calculate(
      { ...defaultProperty, down: defaultProperty.price },
      defaultProfile,
    );
    expect(r.monthlyPayment).toBe(0);
    expect(r.interest).toBe(0);
    expect(r.cf).toBeCloseTo(r.effectiveRent - r.totalCosts);
  });
  test("monthly payment matches amortization and first-year interest", () => {
    const r = calculate(defaultProperty, defaultProfile);
    expect(r.monthlyPayment).toBeCloseTo(67429.21455, 1);
    expect(r.interest).toBeLessThan(r.principal * 0.018);
    expect(r.interest).toBeGreaterThan(360000);
  });
  test("zero rent and full vacancy do not create income", () => {
    expect(
      calculate({ ...defaultProperty, vacancy: 100 }, defaultProfile)
        .effectiveRent,
    ).toBe(0);
    expect(
      calculate({ ...defaultProperty, rent: 0 }, defaultProfile).cf,
    ).toBeLessThan(0);
  });
  test("manual zero cost survives recalculation", () => {
    const r = calculate(
      { ...defaultProperty, costs: { management: 0 } },
      defaultProfile,
    );
    expect(r.costs.management).toBe(0);
  });
});
describe("itemized deductions", () => {
  test("saved legacy totals are preserved without guessing their categories", () => {
    const p = normalizeProfile({
      ...defaultProfile,
      saved: true,
      deductions: 123.4567,
      residentDeductions: 109.8765,
    });
    expect(p.deductionItems!.legacy).toEqual({
      income: 1234567,
      resident: 1098765,
    });
    expect(p.deductionItems!.social.income).toBe(0);
    expect(deductionTotals(p)).toEqual({ income: 1234567, resident: 1098765 });
    expect(calculate(defaultProperty, p).afterTax).toBe(
      calculate(defaultProperty, { ...p, deductionItems: undefined }).afterTax,
    );
  });
  test("sample social insurance is separate from the migrated legacy category", () => {
    const p = normalizeProfile(defaultProfile);
    expect(p.deductionItems!.social.income).toBe(1100000);
    expect(p.deductionItems!.legacy.income).toBe(0);
  });
  test("tax totals use individual yen amounts and keep resident differences", () => {
    const items = emptyDeductions();
    items.social = { income: 1000000, resident: 1000000 };
    items.mutual = { income: 240000, resident: 240000 };
    items.dependent = { income: 380000, resident: 330000 };
    items.life = { income: 120000, resident: 70000 };
    const profile = { ...defaultProfile, deductionItems: items };
    expect(deductionTotals(profile)).toEqual({
      income: 1740000,
      resident: 1640000,
    });
    const equivalent = {
      ...defaultProfile,
      deductions: 174,
      residentDeductions: 164,
    };
    expect(calculate(defaultProperty, profile).afterTax).toBe(
      calculate(defaultProperty, equivalent).afterTax,
    );
    expect(calculate(defaultProperty, profile).residentDifference).toBe(
      calculate(defaultProperty, equivalent).residentDifference,
    );
  });
  test("invalid saved detail falls back to preserved legacy totals", () => {
    const items = emptyDeductions();
    items.life.income = -1;
    expect(
      deductionTotals(
        normalizeProfile({
          ...defaultProfile,
          saved: true,
          deductionItems: items,
        }),
      ),
    ).toEqual({ income: 1100000, resident: 1100000 });
  });
  test("zero details do not retain the old aggregate or add basic allowance twice", () => {
    const p = { ...defaultProfile, deductionItems: emptyDeductions() };
    expect(deductionTotals(p)).toEqual({ income: 0, resident: 0 });
    expect(calculate(defaultProperty, p).beforeTax).toBe(
      calculate(defaultProperty, {
        ...defaultProfile,
        deductions: 0,
        residentDeductions: 0,
      }).beforeTax,
    );
  });
});
describe("tax assumptions", () => {
  test("2026 basic allowance tiers and tax floor", () => {
    expect(basicDeduction(4890000)).toBe(1040000);
    expect(basicDeduction(4890001)).toBe(670000);
    expect(incomeTax(-100)).toBe(0);
    expect(incomeTax(1950000)).toBe(99547);
  });
  test("land interest excluded from loss offset", () => {
    const r = calculate(
      { ...defaultProperty, depreciation: 1500000 },
      defaultProfile,
    );
    expect(r.propertyIncome).toBeLessThan(0);
    expect(r.taxableProperty).toBeCloseTo(
      Math.min(0, r.propertyIncome + r.landInterest),
    );
  });
  test("no withheld tax means no incremental refund", () => {
    const r = calculate(
      { ...defaultProperty, depreciation: 1500000 },
      { ...defaultProfile, withheld: 0 },
    );
    expect(r.refund).toBe(0);
    expect(r.taxDifference).toBeGreaterThan(0);
  });
  test("profitable property increases tax rather than returning money", () => {
    const r = calculate(
      { ...defaultProperty, down: 2400, depreciation: 0 },
      defaultProfile,
    );
    expect(r.taxDifference).toBeLessThan(0);
    expect(r.refund).toBe(0);
    expect(r.residentDifference).toBeLessThan(0);
  });
  test("reserve is paid in cash whether deductible or not", () => {
    const a = calculate(defaultProperty, defaultProfile),
      b = calculate(
        { ...defaultProperty, reserveDeductible: true },
        defaultProfile,
      );
    expect(a.cf).toBe(b.cf);
    expect(a.propertyIncome - b.propertyIncome).toBeCloseTo(
      a.costs.reserve * 12,
    );
  });
});
