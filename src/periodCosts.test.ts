import { describe, test, expect } from "bun:test";
import { insuranceMonthly, changeInsurancePeriod } from "./periodCosts";
import {
  calculate,
  projectCashFlow,
  defaultProperty,
  defaultProfile,
  defaultProjection,
} from "./calculator";
import { normalizePortfolio, updatePortfolio } from "./portfolio";
describe("monthly equivalent of periodic expenses", () => {
  test("monthly, annual and five-year premiums give the same monthly amount", () => {
    const month = { amount: 1000, period: "month" as const, years: 5 };
    const annual = changeInsurancePeriod(month, "year");
    const multi = changeInsurancePeriod(annual, "multiYear");
    expect(annual.amount).toBe(12000);
    expect(multi.amount).toBe(60000);
    expect(insuranceMonthly(multi)).toBe(1000);
    expect(changeInsurancePeriod(multi, "month").amount).toBe(1000);
  });
  test("new annual tax and total premium replace old monthly fields rather than adding twice", () => {
    const p = {
      ...defaultProperty,
      costs: { tax: 99999, insurance: 99999 },
      propertyTaxAnnual: 120000,
      insuranceBilling: {
        amount: 30000,
        period: "multiYear" as const,
        years: 5,
      },
    };
    const result = calculate(p, defaultProfile);
    expect(result.costs.tax).toBe(10000);
    expect(result.costs.insurance).toBe(500);
    const rows = projectCashFlow(p, defaultProjection);
    expect(rows[0].costs).toBeCloseTo(result.totalCosts * 12-500*12+30000-30000, 6);
    expect(rows[0].cashFlow).toBeCloseTo(result.cf * 12+500*12-30000+30000, 6);
    expect(rows[1].costs).toBeCloseTo(result.totalCosts*12-500*12,6);
  });
  test("legacy monthly costs and explicit zero amounts remain valid", () => {
    expect(
      calculate(
        { ...defaultProperty, costs: { tax: 5000, insurance: 800 } },
        defaultProfile,
      ).costs.tax,
    ).toBe(5000);
    const result = calculate(
      {
        ...defaultProperty,
        propertyTaxAnnual: 0,
        insuranceBilling: { amount: 0, period: "year", years: 5 },
      },
      defaultProfile,
    );
    expect(result.costs.tax).toBe(0);
    expect(result.costs.insurance).toBe(0);
  });
  test("units, years and totals survive saving per property", () => {
    let p = normalizePortfolio(null);
    p = updatePortfolio(p, "propertyTaxAnnual", 150000);
    p = updatePortfolio(p, "insuranceBilling", {
      amount: 48000,
      period: "multiYear",
      years: 4,
    });
    const saved = normalizePortfolio(JSON.parse(JSON.stringify(p)));
    expect(saved.properties[0].facts.propertyTaxAnnual).toBe(150000);
    expect(saved.properties[0].facts.insuranceBilling).toEqual({
      amount: 48000,
      period: "multiYear",
      years: 4,
    });
  });
});
