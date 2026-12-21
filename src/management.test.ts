import { describe, test, expect } from "bun:test";
import { newManagementCompany, companyMonthlyFee } from "./management";
import {
  calculate,
  defaultProperty,
  defaultProfile,
  defaultProjection,
  projectCashFlow,
} from "./calculator";
import {
  normalizePortfolio,
  addProperty,
  compareProperties,
  selectedManagementCompany,
  setPropertyManagementCompany,
} from "./portfolio";

describe("reusable management companies", () => {
  test("company fee overrides legacy per-property agency amount exactly once", () => {
    const company = { ...newManagementCompany("a", "Ａ社"), managementRate: 3 };
    const p = {
      ...defaultProperty,
      costs: { agency: 99999 },
      managementCompany: company,
    };
    const result = calculate(p, defaultProfile);
    expect(result.costs.agency).toBe(2940);
    expect(result.totalCosts).toBe(
      Object.values(result.costs).reduce((s, n) => s + n, 0),
    );
    expect(
      calculate({ ...p, managementCompany: undefined }, defaultProfile).costs
        .agency,
    ).toBe(99999);
  });
  test("fixed and zero fees remain fixed while rent-based fees follow future rent", () => {
    const fixed = {
      ...newManagementCompany("fixed", "定額社"),
      managementMode: "fixed" as const,
      managementMonthly: 0,
    };
    expect(companyMonthlyFee(fixed, 100000)).toBe(0);
    const company = {
      ...newManagementCompany("rate", "割合社"),
      managementRate: 4,
    };
    const rows = projectCashFlow(
      { ...defaultProperty, managementCompany: company },
      { ...defaultProjection, rentGrowth: 10 },
    );
    expect(rows[2].costs - rows[1].costs).toBe(
      12 * (Math.round(rows[2].rent * 0.04) - Math.round(rows[1].rent * 0.04)),
    );
  });
  test("accountant annual fee is included once in monthly and projected cash flows", () => {
    const company = newManagementCompany("a", "Ａ社");
    const p = { ...defaultProperty, managementCompany: company };
    const withAccountant = {
      ...p,
      managementCompany: { ...company, accountant: 120000 },
    };
    expect(
      calculate(p, defaultProfile).cf -
        calculate(withAccountant, defaultProfile).cf,
    ).toBeCloseTo(10000, 6);
    expect(
      projectCashFlow(p, defaultProjection)[0].cashFlow -
        projectCashFlow(withAccountant, defaultProjection)[0].cashFlow,
    ).toBeCloseTo(120000, 6);
  });
  test("one-off fees are saved as event quotes and not silently charged every month", () => {
    const company = newManagementCompany("a", "Ａ社");
    const quotes = {
      ...company,
      brokerage: 100000,
      advertising: 200000,
      photography: 30000,
      renewal: 20000,
      guarantee: 40000,
      cleaning: 50000,
      restoration: 80000,
    };
    expect(
      calculate(
        { ...defaultProperty, managementCompany: quotes },
        defaultProfile,
      ).cf,
    ).toBe(
      calculate(
        { ...defaultProperty, managementCompany: company },
        defaultProfile,
      ).cf,
    );
  });
  test("saved companies and long notes survive selection changes and reload", () => {
    const a = {
      ...newManagementCompany("a", "Ａ社"),
      brokerage: 98000,
      memo: "契約条件の詳細。".repeat(5000),
    };
    const b = { ...newManagementCompany("b", "Ｂ社"), cleaning: 88000 };
    const portfolio = {
      ...normalizePortfolio(null),
      managementCompanies: [a, b],
      selectedManagementCompanyId: "a",
    };
    const restored = normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
    expect(selectedManagementCompany(restored)).toEqual({
      ...a,
      finance: portfolio.finance,
    });
    expect(
      selectedManagementCompany(setPropertyManagementCompany(restored, "b")),
    ).toEqual({ ...b, finance: portfolio.finance });
    expect(
      selectedManagementCompany(setPropertyManagementCompany(restored, "a")),
    ).toEqual({ ...a, finance: portfolio.finance });
  });
  test("the same selected company applies to every property at its own rent", () => {
    const portfolio = addProperty(normalizePortfolio(null), "second");
    portfolio.properties[1].facts.rent = 200000;
    const company = { ...newManagementCompany("a", "Ａ社"), managementRate: 4 };
    const rows = compareProperties(
      {
        ...portfolio,
        properties: portfolio.properties.map((p) => ({
          ...p,
          managementCompanyId: "a",
        })),
        managementCompanies: [company],
      },
      defaultProfile,
      defaultProjection,
    );
    expect(rows[0].result.costs.agency).toBe(3920);
    expect(rows[1].result.costs.agency).toBe(8000);
  });
  test("bad company entries do not erase registered properties or valid companies", () => {
    const portfolio = normalizePortfolio(null);
    const company = newManagementCompany("a", "Ａ社");
    const restored = normalizePortfolio({
      ...portfolio,
      managementCompanies: [null, company],
      selectedManagementCompanyId: "missing",
    });
    expect(restored.properties.map((p) => p.facts)).toEqual(
      portfolio.properties.map((p) => p.facts),
    );
    expect(restored.managementCompanies).toEqual([
      { ...company, finance: portfolio.finance },
    ]);
    expect(selectedManagementCompany(restored)).toBe(undefined);
  });
});

test("property-specific company choices survive switching and reload", () => {
  const a = {
    ...newManagementCompany("a", "Ａ社"),
    managementMode: "fixed" as const,
    managementMonthly: 3000,
  };
  const b = {
    ...newManagementCompany("b", "Ｂ社"),
    managementMode: "fixed" as const,
    managementMonthly: 7000,
  };
  let p = normalizePortfolio(null);
  p = { ...p, managementCompanies: [a, b] };
  p = setPropertyManagementCompany(p, "a");
  const first = p.selectedId;
  p = addProperty(p, "second");
  expect(selectedManagementCompany(p)).toBe(undefined);
  p = setPropertyManagementCompany(p, "b");
  expect(selectedManagementCompany({ ...p, selectedId: first })!.id).toBe("a");
  p = normalizePortfolio(JSON.parse(JSON.stringify(p)));
  const rows = compareProperties(p, defaultProfile, defaultProjection);
  expect(rows[0].result.costs.agency).toBe(3000);
  expect(rows[1].result.costs.agency).toBe(7000);
  p = setPropertyManagementCompany(p, null);
  expect(selectedManagementCompany(p)).toBe(undefined);
  expect(selectedManagementCompany(p, first)!.id).toBe("a");
});

test("company loans and vacancy resolve per property and persist", () => {
  let p = addProperty(normalizePortfolio(null), "second");
  const a = {
    ...newManagementCompany("a", "Ａ社"),
    finance: { down: 100, rate: 1, years: 30, vacancy: 3, bankName: "Ａ銀行" },
  };
  const b = {
    ...newManagementCompany("b", "Ｂ社"),
    finance: { down: 500, rate: 3, years: 20, vacancy: 10, bankName: "Ｂ銀行" },
  };
  p = {
    ...p,
    managementCompanies: [a, b],
    properties: p.properties.map((entry, i) => ({
      ...entry,
      managementCompanyId: i === 0 ? "a" : "b",
    })),
  };
  const rows = compareProperties(p, defaultProfile, defaultProjection);
  expect(rows[0].property.rate).toBe(1);
  expect(rows[0].property.years).toBe(30);
  expect(rows[0].property.vacancy).toBe(3);
  expect(rows[0].property.down).toBe(100);
  expect(rows[1].property.rate).toBe(3);
  expect(rows[1].property.years).toBe(20);
  expect(rows[1].property.vacancy).toBe(10);
  expect(rows[1].property.down).toBe(500);
  expect(
    selectedManagementCompany(
      normalizePortfolio(JSON.parse(JSON.stringify(p))),
    )!.finance!.bankName,
  ).toBe("Ｂ銀行");
});
test("legacy common finance is copied once into saved companies", () => {
  const legacy = {
    ...normalizePortfolio(null),
    finance: { down: 420, rate: 2.4, years: 25, vacancy: 7 },
    managementCompanies: [
      newManagementCompany("a", "Ａ社"),
      newManagementCompany("b", "Ｂ社"),
    ],
  };
  const restored = normalizePortfolio(legacy);
  expect(restored.managementCompanies![0].finance).toEqual(legacy.finance);
  expect(restored.managementCompanies![1].finance).toEqual(legacy.finance);
  expect(
    normalizePortfolio({
      ...restored,
      finance: { down: 0, rate: 0, years: 10, vacancy: 0 },
    }).managementCompanies![0].finance,
  ).toEqual(legacy.finance);
});
