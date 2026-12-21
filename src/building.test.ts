import { describe, test, expect } from "bun:test";
import { buildingLife, buildingAgeAt, depreciationForYear,buildingAgeText } from "./building";
import {defaultProperty} from './calculator';
import { normalizePortfolio, updatePortfolio, addProperty } from "./portfolio";
describe("building age and remaining life", () => {
  test('manual annual depreciation without a known useful life cannot exceed the remaining building basis',()=>{
    const p={...defaultProperty,price:120,buildingRatio:60,depreciation:480000,depreciationMode:'manual' as const,structure:undefined};
    expect(depreciationForYear(p,2026,2026).annual).toBe(480000);
    expect(depreciationForYear(p,2027,2026).annual).toBe(239999);
    expect(depreciationForYear(p,2028,2026).annual).toBe(0);
    expect(depreciationForYear(p,2028,2026).bookValue).toBe(1);
  });
  test("full years use the simplified method and its floor", () => {
    expect(buildingLife(10, 30)).toEqual({
      elapsed: 10,
      remaining: 20,
      acquiredLife: 22,
      fullyElapsed: false,
    });
    expect(buildingLife(20, 47)!.acquiredLife).toBe(31);
    expect(buildingLife(47, 47)!.acquiredLife).toBe(9);
    expect(buildingLife(60, 47)!.remaining).toBe(0);
    expect(buildingLife(15, 5)!.acquiredLife).toBe(2);
    expect(buildingLife(0, 47)!.acquiredLife).toBe(47);
  });
  test("unregistered fields do not fabricate an age or useful life", () => {
    expect(buildingLife(undefined, 47)).toBe(null);
    expect(buildingLife(10, undefined)).toBe(null);
    expect(buildingLife(-1, 47)).toBe(null);
  });
  test("age, station and useful life persist per property without changing annual depreciation", () => {
    let portfolio = addProperty(normalizePortfolio(null), "second");
    const annual = portfolio.properties[1].facts.depreciation;
    portfolio = updatePortfolio(portfolio, "constructionYear", 2006);
    portfolio = updatePortfolio(portfolio, "nearestStation", "○○線 ○○駅");
    portfolio = updatePortfolio(portfolio, "statutoryLife", 47);
    const saved = normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
    expect(saved.properties[1].facts.constructionYear).toBe(2006);
    expect(saved.properties[1].facts.nearestStation).toBe("○○線 ○○駅");
    expect(saved.properties[1].facts.statutoryLife).toBe(47);
    expect(saved.properties[1].facts.depreciation).toBe(annual);
    expect(saved.properties[0].facts.buildingAge).toBe(undefined);
  });
  test("age follows simulation year while construction year stays fixed", () => {
    expect(buildingAgeAt(2000, 2026)).toBe(26);
    expect(buildingAgeAt(2000, 2030)).toBe(30);
    expect(buildingAgeAt(2026, 2026)).toBe(0);
    expect(buildingAgeAt(2030, 2026)).toBe(0);
  });
  test('construction month determines elapsed months; missing month is January',()=>{
    expect(buildingAgeAt(2000,2026,7)).toBe(25.5);
    expect(buildingAgeText(buildingAgeAt(2000,2026,7))).toBe('25年6か月');
    expect(buildingAgeAt(2000,2026,undefined)).toBe(buildingAgeAt(2000,2026,1));
    expect(buildingAgeAt(2026,2026,12)).toBe(0);
    expect(buildingAgeAt(2030,2026,1)).toBe(0);
  });
  test('monthly age affects used useful life and future construction uses new useful life',()=>{
    const p={...defaultProperty,structure:'wood' as const,constructionYear:2014};
    expect(depreciationForYear(p,2026,2026).life).toBe(12);
    expect(depreciationForYear({...p,constructionMonth:7},2026,2026).life).toBe(12);
    expect(depreciationForYear({...p,constructionMonth:12},2026,2026).life).toBe(13);
    const rc={...p,structure:'rc' as const,constructionYear:2000};
    expect(depreciationForYear(rc,2026,2026).life).toBe(26);
    expect(depreciationForYear({...rc,constructionMonth:7},2026,2026).life).toBe(26);
    const future=depreciationForYear({...p,constructionYear:2030,constructionMonth:12},2026,2026);
    expect(future.life).toBe(22);expect(future.available).toBe(true);expect(future.annual).toBeGreaterThan(0);
  });
  test('construction month is saved per property and can return to unselected',()=>{
    let p=addProperty(normalizePortfolio(null),'second');
    p=updatePortfolio(p,'constructionMonth',7);
    expect(normalizePortfolio(JSON.parse(JSON.stringify(p))).properties[1].facts.constructionMonth).toBe(7);
    expect(p.properties[0].facts.constructionMonth).toBe(undefined);
    p=updatePortfolio(p,'constructionMonth',undefined);
    expect(normalizePortfolio(JSON.parse(JSON.stringify(p))).properties[1].facts.constructionMonth).toBe(undefined);
  });
  test("old ages migrate once and four-digit legacy years retain their meaning", () => {
    const old = updatePortfolio(normalizePortfolio(null), "buildingAge", 20);
    const converted = normalizePortfolio(old, undefined, 2030);
    expect(converted.properties[0].facts.constructionYear).toBe(2010);
    expect(converted.properties[0].facts.buildingAge).toBe(undefined);
    expect(
      normalizePortfolio(converted, undefined, 2040).properties[0].facts
        .constructionYear,
    ).toBe(2010);
    const year = updatePortfolio(normalizePortfolio(null), "buildingAge", 2020);
    expect(normalizePortfolio(year).properties[0].facts.constructionYear).toBe(
      2020,
    );
  });
});
