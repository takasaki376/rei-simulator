import {describe,test,expect} from 'bun:test';
import {depreciationForYear} from './building';
import {defaultProperty,defaultProfile,defaultProjection,calculate,projectCashFlow} from './calculator';
import {normalizePortfolio,updatePortfolio} from './portfolio';
import {annualStatements} from './annualStatements';

describe('structure-based depreciation and annual tax effect',()=>{
 test('RC and wood choose residential useful lives and the used-building method',()=>{
  const rc={...defaultProperty,structure:'rc' as const,constructionYear:2000};
  const wood={...rc,structure:'wood' as const};
  expect(depreciationForYear(rc,2026,2026).statutory).toBe(47);
  expect(depreciationForYear(rc,2026,2026).life).toBe(26);
  expect(depreciationForYear(wood,2026,2026).statutory).toBe(22);
  expect(depreciationForYear(wood,2026,2026).life).toBe(4);
 });
 test('depreciation stops at residual one yen and is zero after the last year',()=>{
  const p={...defaultProperty,structure:'wood' as const,constructionYear:2000};
  const rows=projectCashFlow(p,{...defaultProjection,horizon:8});
  expect(rows[0].depreciation).toBe(3600000);
  expect(rows[0].depreciationYearsLeft).toBe(3);
  expect(rows[3].depreciation).toBe(3599999);
  expect(rows[3].depreciationBookValue).toBe(1);
  expect(rows[3].depreciationYearsLeft).toBe(0);
  expect(rows[4].depreciation).toBe(0);
  expect(rows[4].depreciationYearsLeft).toBe(0);
  expect(rows.slice(4).reduce((sum,r)=>sum+r.depreciation,0)).toBe(0);
 });
 test('already-owned and explicitly expired properties produce no current deduction',()=>{
  const p={...defaultProperty,structure:'wood' as const,constructionYear:1990,acquisitionYear:2010};
  expect(depreciationForYear(p,2026,2026).annual).toBe(0);
  expect(calculate({...p,depreciationMode:'none'},defaultProfile).depreciation).toBe(0);
 });
 test('expiry increases taxable profit and income/resident tax in annual rows and PL',()=>{
  const p={...defaultProperty,down:defaultProperty.price,structure:'wood' as const,constructionYear:2000};
  const rows=projectCashFlow(p,{...defaultProjection,horizon:6},defaultProfile);
  expect(rows[4].propertyIncome-rows[3].propertyIncome).toBe(3599999);
  expect(rows[4].incomeTaxIncrease).toBeGreaterThan(rows[3].incomeTaxIncrease);
  expect(rows[4].residentTaxIncrease).toBeGreaterThan(rows[3].residentTaxIncrease);
  expect(rows[4].afterTaxCashFlow).toBeLessThan(rows[3].afterTaxCashFlow);
  expect(rows[4].depreciationTaxSaving).toBe(0);
  expect(annualStatements(p,rows[4]).afterTaxCashFlow).toBe(rows[4].afterTaxCashFlow);
 });
 test('initial tax summary matches first projected year and respects profile income',()=>{
  const p={...defaultProperty,structure:'rc' as const,constructionYear:2000};
  const summary=calculate(p,defaultProfile,2030);
  const row=projectCashFlow(p,{...defaultProjection,startYear:2030},defaultProfile)[0];
  expect(summary.depreciation).toBe(row.depreciation);
  expect(summary.afterTax).toBe(row.afterTax);
  expect(summary.annual).toBeCloseTo(row.afterTaxCashFlow,5);
  expect(projectCashFlow(p,defaultProjection,{...defaultProfile,salary:1500})[0].beforeTax).toBeGreaterThan(row.beforeTax);
 });
 test('noncash depreciation is not charged against cash a second time',()=>{
  const p={...defaultProperty,structure:'wood' as const,constructionYear:2000};
  const withDep=projectCashFlow(p,defaultProjection)[0],without=projectCashFlow({...p,depreciationMode:'none'},defaultProjection)[0];
  expect(withDep.cashFlow).toBe(without.cashFlow);
  expect(withDep.afterTaxCashFlow-without.afterTaxCashFlow).toBeCloseTo(withDep.depreciationTaxSaving,5);
 });
 test('structure, acquisition year and mode persist without overwriting manual amount',()=>{
  let p=normalizePortfolio(null);p=updatePortfolio(p,'structure','src');p=updatePortfolio(p,'acquisitionYear',2025);p=updatePortfolio(p,'depreciationMode','auto');
  const saved=normalizePortfolio(JSON.parse(JSON.stringify(p))).properties[0].facts;
  expect(saved.structure).toBe('src');expect(saved.acquisitionYear).toBe(2025);expect(saved.depreciationMode).toBe('auto');expect(saved.depreciation).toBe(480000);
 });
});
