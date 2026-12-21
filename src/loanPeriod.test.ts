import {describe,test,expect} from 'bun:test';
import {loanPeriod} from './loanPeriod';
import {defaultProperty,defaultProjection,defaultProfile} from './calculator';
import {normalizePortfolio,withSharedFinance,compareProperties,addProperty} from './portfolio';
import {newManagementCompany} from './management';
describe('loan period from remaining depreciation',()=>{
 const finance={down:300,rate:1.8,years:35,vacancy:5};
 test('short depreciation becomes the initial loan term and long depreciation is capped at 40',()=>{
  expect(loanPeriod({...defaultProperty,structure:'wood',constructionYear:2000},finance,2026).years).toBe(4);
  expect(loanPeriod({...defaultProperty,structure:'rc',constructionYear:2026},finance,2026).years).toBe(40);
 });
 test('unknown depreciation defaults to 35 and zero remaining years uses minimum one',()=>{
  expect(loanPeriod(defaultProperty,finance,2026).years).toBe(35);
  expect(loanPeriod({...defaultProperty,depreciationMode:'none'},finance,2026).years).toBe(1);
 });
 test('manual selection is retained but never exceeds 40 years',()=>{
  expect(loanPeriod(defaultProperty,{...finance,years:35,yearsMode:'manual'},2026).years).toBe(35);
  expect(loanPeriod(defaultProperty,{...finance,years:40,yearsMode:'manual'},2026).years).toBe(40);
  expect(loanPeriod(defaultProperty,{...finance,years:20,yearsMode:'manual'},2026).years).toBe(20);
  expect(loanPeriod(defaultProperty,{...finance,years:50,yearsMode:'manual'},2026).years).toBe(40);
 });
 test('forty-year shared and company finance survives storage and higher values are capped',()=>{
  const p=normalizePortfolio(null);
  const company={...newManagementCompany('a','Ａ社'),finance:{...finance,years:40,yearsMode:'manual' as const}};
  const restored=normalizePortfolio({...p,finance:{...p.finance,years:40,yearsMode:'manual'},managementCompanies:[company]});
  expect(restored.finance.years).toBe(40);expect(restored.managementCompanies![0].finance!.years).toBe(40);
  expect(withSharedFinance(restored.properties[0].facts,restored.finance).years).toBe(40);
  expect(normalizePortfolio({...p,finance:{...p.finance,years:50}}).finance.years).toBe(40);
 });
 test('the same auto policy can resolve different terms for different properties',()=>{
  let p=addProperty(normalizePortfolio(null),'second');
  const company={...newManagementCompany('a','Ａ社'),finance:{...finance,yearsMode:'depreciation' as const}};
  p={...p,managementCompanies:[company],properties:p.properties.map((entry,i)=>({...entry,managementCompanyId:'a',facts:{...entry.facts,structure:i===0?'wood':'rc',constructionYear:i===0?2000:2026}}))};
  const rows=compareProperties(p,defaultProfile,defaultProjection);
  expect(rows[0].property.years).toBe(4);expect(rows[1].property.years).toBe(40);
  expect(rows[0].result.monthlyPayment).toBeGreaterThan(rows[1].result.monthlyPayment);
 });
 test('remaining depreciation follows the simulation year for an existing acquisition',()=>{
  const facts={...normalizePortfolio(null).properties[0].facts,structure:'wood' as const,constructionYear:2000,acquisitionYear:2026};
  expect(withSharedFinance(facts,finance,undefined,2026).years).toBe(4);
  expect(withSharedFinance(facts,finance,undefined,2028).years).toBe(2);
 });
});

