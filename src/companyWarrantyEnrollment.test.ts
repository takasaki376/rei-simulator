import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,calculate} from './calculator';
import {normalizePortfolio,withSharedFinance} from './portfolio';
import {newManagementCompany} from './management';
import {warrantyEnrollment,warrantyPayment,scheduledFailures,validRepairEnrollment} from './repairWarranty';
import {multiInvestment} from './multiInvestment';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
const offer={...newManagementCompany('w','保証会社'),equipmentWarranty:{provided:true,amount:12000,period:'year' as const,coverage:[{targetId:'aircon',mode:'limited' as const,limit:100000}]}};
const facts={...defaultProperty,constructionYear:2019,constructionMonth:1,repairUnits:{aircon:1},repairWarranty:{enabled:true,startDate:'2027-06-10',amount:99999,period:'month' as const,coverage:[{targetId:'aircon',mode:'full' as const,limit:0}]}};
test('old enrollment and date carry forward without moving legacy prices into company or changing stored data',()=>{
 const portfolio=normalizePortfolio(null,facts);portfolio.managementCompanies=[offer];portfolio.properties[0].managementCompanyId='w';const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(restored.properties[0].facts).toEqual(portfolio.properties[0].facts);expect(restored.properties[0].facts.repairEnrollment).toBe(undefined);
 const p=withSharedFinance(restored.properties[0].facts,restored.finance,restored.managementCompanies![0],2026,restored.repairTargets);
 expect(warrantyEnrollment(p)).toEqual({enabled:true,startDate:'2027-06-10'});expect(p.repairWarranty!.amount).toBe(12000);expect(warrantyPayment(p,16,2026,1)).toBe(0);expect(warrantyPayment(p,17,2026,1)).toBe(12000);expect(warrantyPayment(p,29,2026,1)).toBe(12000);
 expect(scheduledFailures(p,2026,5)[0].amount).toBe(50000);expect(restored.properties[0].facts.repairWarranty!.amount).toBe(99999);
});
test('new property enrollment is independent for each property and overrides legacy enabled/date only',()=>{
 const a={...facts,repairEnrollment:{enabled:false,startDate:'2028-01-01'}},b={...facts,repairEnrollment:{enabled:true,startDate:'2028-01-01'}},portfolio=normalizePortfolio(null);
 const off=withSharedFinance(a,portfolio.finance,offer,2026,portfolio.repairTargets),on=withSharedFinance(b,portfolio.finance,offer,2026,portfolio.repairTargets);
 expect(warrantyPayment(off,24,2026)).toBe(0);expect(warrantyPayment(on,24,2026)).toBe(12000);expect(warrantyPayment(on,12,2026)).toBe(0);expect(scheduledFailures(off,2026,5)[0].amount).toBe(150000);
 expect(validRepairEnrollment({enabled:true,startDate:'2028-02-29'})).toBe(true);expect(validRepairEnrollment({enabled:true,startDate:'2027-02-29'})).toBe(false);
});
test('missing provider, missing company terms and not-provided all disable charges and coverage with no legacy fallback',()=>{
 const portfolio=normalizePortfolio(null);for(const company of [undefined,newManagementCompany('empty','未登録'),{...offer,equipmentWarranty:{...offer.equipmentWarranty,provided:false}}]){
  const p=withSharedFinance(facts,portfolio.finance,company,2026,portfolio.repairTargets);expect(warrantyPayment(p,17,2026)).toBe(0);expect(calculate(p,defaultProfile).costs.warranty).toBe(0);expect(scheduledFailures(p,2026,5)[0].amount).toBe(150000);
 }
});
test('company terms drive single, purchase-plan and PDF calculations while preserving legacy facts',()=>{
 const settings={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:60},portfolio=normalizePortfolio(null,facts,2026,settings);portfolio.managementCompanies=[offer];portfolio.properties[0].managementCompanyId='w';
 const input={portfolio,profile:defaultProfile,projection:settings},before=JSON.stringify(input),report=calculatePropertyReport(input,portfolio.selectedId),multi=multiInvestment(portfolio,defaultProfile,settings,{forecast:'optimistic',items:[{propertyId:portfolio.selectedId,year:2026,month:1,initialCash:null}]});
 expect(report.rows[0].warrantyPremium).toBe(0);expect(report.rows[1].warrantyPremium).toBe(12000);expect(multi.rows[1].operatingPayments).toBe(report.rows[1].costs);expect(report.statements[1].plCosts.warranty).toBe(7000);expect(report.rows[3].repairPayment).toBe(50000);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026-12-04');expect(html.replace(/<[^>]*>/g,'').includes('99,999 円')).toBe(false);expect(html.includes('100,000')).toBe(true);expect(JSON.stringify(input)).toBe(before);
});
