import { describe, expect, test } from "bun:test";
import {
  defaultProperty,
  defaultProfile,
  defaultProjection,
  calculate,
  projectCashFlow,
  recoverySummary,
} from "./calculator";
import {
  addProperty,
  compareProperties,
  normalizePortfolio,
  splitProperty,
  updatePortfolio,
  updatePropertyProjection,
  withSharedFinance,
  validPropertyFacts,
} from "./portfolio";

describe("registered properties and shared conditions", () => {
  test('new registrations enable reserve deduction while existing settings and copies are preserved',()=>{
    const existing=updatePortfolio(normalizePortfolio(null),'reserveDeductible',false);
    const added=addProperty(existing,'reserve-on');
    expect(added.properties[0].facts.reserveDeductible).toBe(false);
    expect(added.properties[1].facts.reserveDeductible).toBe(true);
    const copy=addProperty(existing,'reserve-copy',true);
    expect(copy.properties[1].facts.reserveDeductible).toBe(false);
    const saved=normalizePortfolio(JSON.parse(JSON.stringify(added)));
    expect(saved.properties[0].facts.reserveDeductible).toBe(false);
    expect(saved.properties[1].facts.reserveDeductible).toBe(true);
  });
  test('condominium total unit count persists and copies without multiplying rent or costs',()=>{
    let p=normalizePortfolio(null);p=updatePortfolio(p,'unitCount',50);
    const saved=normalizePortfolio(JSON.parse(JSON.stringify(p)));
    expect(saved.properties[0].facts.unitCount).toBe(50);
    expect(addProperty(saved,'copy-units',true).properties[1].facts.unitCount).toBe(50);
    const property=withSharedFinance(saved.properties[0].facts,saved.finance);
    expect(calculate(property,defaultProfile)).toEqual(calculate({...property,unitCount:undefined},defaultProfile));
    expect(validPropertyFacts({...saved.properties[0].facts,unitCount:0})).toBe(false);
    expect(validPropertyFacts({...saved.properties[0].facts,unitCount:1.5})).toBe(false);
  });
  test('legacy property data is classified as a condominium without changing financial inputs',()=>{
    const {propertyType,...legacy}=defaultProperty;
    const migrated=normalizePortfolio(null,legacy);
    expect(migrated.properties[0].facts.propertyType).toBe('condominium');
    expect(migrated.properties[0].facts.price).toBe(legacy.price);
    expect(migrated.properties[0].facts.rent).toBe(legacy.rent);
    const oldPortfolio={...migrated,properties:migrated.properties.map(entry=>{const {propertyType,...facts}=entry.facts;return {...entry,facts};})};
    expect(normalizePortfolio(oldPortfolio).properties[0].facts.propertyType).toBe('condominium');
  });
  test('apartment type and unit count persist independently per property and survive duplication',()=>{
    let p=addProperty(normalizePortfolio(null),'apartment');
    p=updatePortfolio(p,'propertyType','apartmentBuilding');p=updatePortfolio(p,'unitCount',12);
    const saved=normalizePortfolio(JSON.parse(JSON.stringify(p)));
    expect(saved.properties[0].facts.propertyType).toBe('condominium');
    expect(saved.properties[0].facts.unitCount).toBe(undefined);
    expect(saved.properties[1].facts.propertyType).toBe('apartmentBuilding');
    expect(saved.properties[1].facts.unitCount).toBe(12);
    expect(addProperty(saved,'copy',true).properties[2].facts.unitCount).toBe(12);
    expect(validPropertyFacts({...saved.properties[1].facts,unitCount:0})).toBe(false);
    expect(validPropertyFacts({...saved.properties[1].facts,unitCount:1.5})).toBe(false);
    const property=withSharedFinance(saved.properties[1].facts,saved.finance);
    expect(calculate(property,defaultProfile).cf).toBe(calculate({...property,unitCount:1},defaultProfile).cf);
  });
  test('fixed rent growth persists per property and drives each comparison independently',()=>{
    let portfolio=normalizePortfolio(null,defaultProperty,2026,defaultProjection);
    portfolio=addProperty(portfolio,'fixed-rent');
    portfolio=updatePropertyProjection(portfolio,{...defaultProjection,rentGrowthMode:'amount',rentGrowthAmount:3000,saleAfterMonths:36});
    const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)),defaultProperty,2026,defaultProjection);
    expect(restored.properties[1].projection!.rentGrowthAmount).toBe(3000);
    const rows=compareProperties(restored,defaultProfile,defaultProjection);
    const projected=projectCashFlow(rows[1].property,rows[1].projection);
    expect(projected[2].rent).toBe(rows[1].property.rent+3000);
    expect(rows[1].recovery!.selected.saleProfit).toBe(projected[2].months[11].saleProfit);
    expect(projectCashFlow(rows[0].property,rows[0].projection)[2].rent).toBe(rows[0].property.rent);
  });
  test("existing common simulation settings migrate to every property independently",()=>{
    const legacy=addProperty(normalizePortfolio(null),'second');
    const settings={...defaultProjection,horizon:12,startYear:2028,rentGrowth:3,saleAfterMonths:55,salePriceRatio:115,saleCosts:33,
      ratePeriods:[{startYear:2028,endYear:2030,intervalMonths:6,step:.25}]};
    const migrated=normalizePortfolio(legacy,defaultProperty,2028,settings);
    expect(migrated.properties[0].projection).toEqual(migrated.properties[1].projection);
    expect(migrated.properties[0].projection!.saleAfterMonths).toBe(55);
    migrated.properties[1].projection!.ratePeriods![0].step=.5;
    expect(migrated.properties[0].projection!.ratePeriods![0].step).toBe(.25);
    expect(settings.ratePeriods[0].step).toBe(.25);
  });
  test("editing, switching, JSON reload and adding preserve independent simulation settings",()=>{
    let portfolio=normalizePortfolio(null,defaultProperty,2026,defaultProjection);
    const firstId=portfolio.selectedId;
    portfolio=addProperty(portfolio,'second');
    const first=structuredClone(portfolio.properties[0].projection!);
    portfolio=updatePropertyProjection(portfolio,{...first,horizon:9,startYear:2027,saleAfterMonths:30,salePriceRatio:80,rentGrowth:2});
    expect(portfolio.properties[0].projection).toEqual(first);
    const saved=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)),defaultProperty,2026,defaultProjection);
    expect(saved.properties[1].projection!.startYear).toBe(2027);
    const copy=addProperty(saved,'copy',true);
    const fresh=addProperty(saved,'fresh');
    expect(copy.properties[2].projection).toEqual(saved.properties[1].projection);
    expect(fresh.properties[2].projection).toEqual(saved.properties[1].projection);
    const switched=updatePropertyProjection({...saved,selectedId:firstId},{...first,saleCosts:99});
    expect(switched.properties[1].projection).toEqual(saved.properties[1].projection);
  });
  test("comparison uses each property's sale conditions, dates and rate errors",()=>{
    let portfolio=normalizePortfolio(null,defaultProperty,2026,defaultProjection);
    portfolio=updatePropertyProjection(portfolio,{...defaultProjection,startYear:2026,horizon:8,saleAfterMonths:12,salePriceRatio:80});
    portfolio=addProperty(portfolio,'second');
    portfolio=updatePropertyProjection(portfolio,{...defaultProjection,startYear:2030,horizon:4,saleAfterMonths:30,salePriceRatio:120});
    const rows=compareProperties(portfolio,defaultProfile,defaultProjection);
    expect(rows[0].recovery!.selected.calendarYear).toBe(2026);
    expect(rows[1].recovery!.selected.calendarYear).toBe(2032);
    expect(rows[1].recovery!.selected.salePrice).toBeCloseTo(rows[1].property.price*12000);
    portfolio=updatePropertyProjection(portfolio,{...portfolio.properties[1].projection!,ratePeriods:[
      {startYear:2030,endYear:2032,intervalMonths:6,step:.25},{startYear:2031,endYear:null,intervalMonths:12,step:.3}]});
    const invalid=compareProperties(portfolio,defaultProfile,defaultProjection);
    expect(invalid[0].recovery!.selected.calendarYear).toBe(2026);
    expect(invalid[1].recovery).toBe(null);
  });
  test("legacy property is preserved and its finance becomes shared", () => {
    const legacy = {
      ...defaultProperty,
      name: "既存物件",
      down: 450,
      rate: 2.25,
      vacancy: 8,
      costs: { management: 0, reserve: 12000 },
      closing: 99,
    };
    const portfolio = normalizePortfolio(null, legacy);
    expect(portfolio.properties.length).toBe(1);
    expect(portfolio.finance).toEqual({
      down: 450,
      rate: 2.25,
      years: 35,
      vacancy: 8,
    });
    expect(
      withSharedFinance(portfolio.properties[0].facts, portfolio.finance),
    ).toEqual(legacy);
    expect("rate" in portfolio.properties[0].facts).toBe(false);
  });
  test("finance edits apply to every registered property without changing facts", () => {
    let portfolio = addProperty(normalizePortfolio(null), "second");
    portfolio = updatePortfolio(portfolio, "price", 1800);
    const before = structuredClone(portfolio.properties);
    portfolio = updatePortfolio(portfolio, "rate", 3.1);
    portfolio = updatePortfolio(portfolio, "vacancy", 15);
    portfolio = updatePortfolio(portfolio, "years", 20);
    portfolio = updatePortfolio(portfolio, "down", 200);
    expect(portfolio.properties).toEqual(before);
    for (const row of compareProperties(
      portfolio,
      defaultProfile,
      defaultProjection,
    )) {
      expect(row.property.rate).toBe(3.1);
      expect(row.property.vacancy).toBe(15);
      expect(row.property.years).toBe(20);
      expect(row.property.down).toBe(200);
      expect(row.result.cf).toBe(calculate(row.property, defaultProfile).cf);
    }
  });
  test("property edits and duplicate cost objects remain independent", () => {
    let portfolio = normalizePortfolio(null, {
      ...defaultProperty,
      costs: { management: 5000 },
    });
    portfolio = addProperty(portfolio, "copy", true);
    portfolio = updatePortfolio(portfolio, "rent", 200000);
    portfolio = updatePortfolio(portfolio, "depreciation", 990000);
    portfolio = updatePortfolio(portfolio, "closing", 222);
    portfolio = updatePortfolio(portfolio, "costs", { management: 0 });
    expect(portfolio.properties[0].facts.rent).toBe(98000);
    expect(portfolio.properties[0].facts.depreciation).toBe(480000);
    expect(portfolio.properties[0].facts.closing).toBe(168);
    expect(portfolio.properties[0].facts.costs.management).toBe(5000);
    expect(portfolio.properties[1].facts.costs.management).toBe(0);
    expect(portfolio.properties[1].facts.rent).toBe(200000);
  });
  test("all properties survive JSON storage and missing selection falls back safely", () => {
    const portfolio = addProperty(normalizePortfolio(null), "new");
    expect(normalizePortfolio(JSON.parse(JSON.stringify(portfolio)))).toEqual(
      portfolio,
    );
    expect(
      normalizePortfolio({ ...portfolio, selectedId: "missing" }).selectedId,
    ).toBe(portfolio.properties[0].id);
    expect(normalizePortfolio({ ...portfolio, properties: [] })).toEqual(
      normalizePortfolio(null),
    );
  });
  test("head money is capped per property without mutating the shared amount", () => {
    const original = normalizePortfolio(null);
    const finance = { ...original.finance, down: 1000 };
    const cheap = { ...original.properties[0].facts, price: 500 };
    expect(withSharedFinance(cheap, finance).down).toBe(500);
    expect(withSharedFinance(original.properties[0].facts, finance).down).toBe(
      1000,
    );
    expect(finance.down).toBe(1000);
  });
  test("sale calculations use the same month, rate schedule and price ratio for every property", () => {
    let portfolio = addProperty(normalizePortfolio(null), "second");
    portfolio = updatePortfolio(portfolio, "price", 1800);
    portfolio = updatePortfolio(portfolio, "rent", 110000);
    const projection = {
      ...defaultProjection,
      horizon: 10,
      saleAfterMonths: 40,
      salePriceRatio: 85,
      saleCosts: 20,
      ratePeriods: [
        { startYear: 2026, endYear: 2028, intervalMonths: 6, step: 0.25 },
      ],
    };
    const rows = compareProperties(portfolio, defaultProfile, projection);
    for (const row of rows) {
      expect(row.recovery!.selected.elapsedMonths).toBe(40);
      expect(row.recovery!.selected.salePrice).toBeCloseTo(
        row.property.price * 10000 * 0.85,
        6,
      );
      expect(row.recovery!.selected.saleCosts).toBe(200000);
      expect(row.recovery).toEqual(
        recoverySummary(projectCashFlow(row.property, projection), projection),
      );
    }
    expect(rows[0].recovery!.selected.saleProfit).toBeGreaterThan(-Infinity);
  });
  test("overlapping rate periods suppress all sale estimates while monthly cash flow remains available", () => {
    const rows = compareProperties(normalizePortfolio(null), defaultProfile, {
      ...defaultProjection,
      ratePeriods: [
        { startYear: 2026, endYear: 2030, intervalMonths: 6, step: 0.25 },
        { startYear: 2029, endYear: null, intervalMonths: 12, step: 0.3 },
      ],
    });
    expect(rows[0].recovery).toBe(null);
    expect(rows[0].result.cf).toBe(
      calculate(defaultProperty, defaultProfile).cf,
    );
  });
  test("hidden per-property finance values cannot override common conditions after reload", () => {
    const portfolio = normalizePortfolio(null);
    const data = {
      ...portfolio,
      properties: [
        {
          ...portfolio.properties[0],
          facts: { ...portfolio.properties[0].facts, rate: 19, vacancy: 100 },
        },
      ],
    };
    const restored = normalizePortfolio(data);
    expect("rate" in restored.properties[0].facts).toBe(false);
    expect(
      withSharedFinance(restored.properties[0].facts, restored.finance).rate,
    ).toBe(defaultProperty.rate);
    expect(splitProperty(defaultProperty).facts).toEqual(
      restored.properties[0].facts,
    );
  });
});
