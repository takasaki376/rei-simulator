import {test,expect} from 'bun:test';
import {defaultProperty,defaultProfile,defaultProjection,projectCashFlow,calculate} from './calculator';
import {repairPlan} from './repairPlan';
import {annualStatements,annualCashFlows} from './annualStatements';
import {scheduledFailures,warrantyPayment,defaultRepairTargets,validRepairTargets} from './repairWarranty';
import {normalizePortfolio,withSharedFinance} from './portfolio';
import {multiInvestment} from './multiInvestment';
import {newManagementCompany} from './management';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
const property=()=>({...defaultProperty,constructionYear:2019,constructionMonth:1,repairTargets:structuredClone(defaultRepairTargets),repairUnits:{aircon:1}});
const settings={...defaultProjection,startYear:2026,horizon:15,saleAfterMonths:180};
const warranty=(enabled=true)=>({enabled,amount:12000,period:'year' as const,coverage:[{targetId:'aircon',mode:'limited' as const,limit:100000}]});
const offering=()=>({...newManagementCompany('warranty-company','設備保証会社'),equipmentWarranty:{provided:true,amount:12000,period:'year' as const,coverage:warranty().coverage}});

test('age ten is three years after buying an age seven building, with repetitions',()=>{
 const e=scheduledFailures(property(),2026,20);
 expect(e.map(v=>[v.year,v.month,v.amount])).toEqual([[2029,1,150000],[2039,1,150000]]);
});
test('construction month and mid-year purchase control the schedule, not acquisition anniversary',()=>{
 const p={...property(),constructionMonth:6};
 expect(scheduledFailures(p,2029,12,7).map(e=>e.year)).toEqual([2039]);
});
test('scope and units prevent condominium exterior double charging',()=>{
 const p={...property(),propertyType:'condominium' as const,repairUnits:{aircon:2,exterior:1,roof:1}};
 expect(scheduledFailures(p,2026,5).length).toBe(1);
 expect(scheduledFailures(p,2026,5)[0].amount).toBe(300000);
 expect(scheduledFailures({...p,propertyType:'apartmentBuilding'},2026,10).length).toBe(3);
});
test('full, limited, uncovered and disabled coverage apply per unit and per failure',()=>{
 const p={...property(),repairUnits:{aircon:2},repairWarranty:warranty()};
 expect(scheduledFailures(p,2026,5)[0].amount).toBe(100000);
 expect(scheduledFailures({...p,repairWarranty:{...warranty(),coverage:[{targetId:'aircon',mode:'full',limit:0}]}},2026,5)[0].amount).toBe(0);
 expect(scheduledFailures({...p,repairWarranty:warranty(false)},2026,5)[0].amount).toBe(300000);
 expect(scheduledFailures({...p,repairWarranty:{...warranty(),coverage:[]}},2026,5)[0].amount).toBe(300000);
});
test('annual premium occurs at purchase and every twelve months, monthly premium every month',()=>{
 const p={...property(),repairWarranty:warranty()};
 expect([0,1,11,12].map(m=>warrantyPayment(p,m))).toEqual([12000,0,0,12000]);
 expect(warrantyPayment({...p,repairWarranty:{...warranty(),period:'month',amount:1000}},7)).toBe(1000);
 expect(warrantyPayment({...p,repairWarranty:warranty(false)},0)).toBe(0);
});
test('successive failures do not start two parallel savings streams',()=>{
 const plan=repairPlan(property(),2026,20);
 expect(plan.months.slice(0,37).reduce((s,m)=>s+m.contribution,0)).toBe(46250);
 expect(plan.months[36].expense).toBe(150000);
 expect(plan.months[37].contribution).toBe(1250);
});

test('age nine purchase funds ten years continuously and keeps the original failure month',()=>{
 const p={...property(),constructionYear:2017,repairTargets:[{...defaultRepairTargets[0],unitCost:120000}]};
 const plan=repairPlan(p,2026,11);
 expect(plan.initialMonthly).toBe(1000);
 expect(plan.months[12].expense).toBe(120000);
 expect(plan.months[12].balance).toBe(0);expect(plan.months[12].shortfall).toBe(107000);
 expect(plan.months[119].balance).toBe(107000);
 expect(plan.months[120].contribution).toBe(1000);
 const short=repairPlan(p,2026,1,6);
 expect(short.initialMonthly).toBe(1000);
 expect(short.months[5].released).toBe(6000);
 expect(short.months[6].contribution).toBe(0);
});

test('cycle savings use the covered owner cost without rounding monthly fractions',()=>{
 const p={...property(),repairWarranty:warranty()};
 expect(repairPlan(p,2026,1).initialMonthly).toBe(50000/120);
 expect(repairPlan({...p,repairWarranty:{...warranty(),coverage:[{targetId:'aircon',mode:'full' as const,limit:0}]}},2026,1).initialMonthly).toBe(0);
});
test('sale stops future savings, failures and premiums',()=>{
 const p={...property(),repairWarranty:warranty()};
 const rows=projectCashFlow(p,{...settings,saleAfterMonths:24},defaultProfile,true);
 expect(rows[2].repairPayment).toBe(0);expect(rows[2].warrantyPremium).toBe(0);
 expect(rows[2].repairFund.balance).toBe(0);expect(rows[2].repairFund.contribution).toBe(0);
});
test('actual repair reaches PL and CF once, with no double BS asset reduction',()=>{
 const p=property(),base={...p,repairUnits:{}};
 const rows=projectCashFlow(p,settings,defaultProfile,true),plain=projectCashFlow(base,settings,defaultProfile,true);
 expect(rows[3].repairPayment).toBe(150000);
 expect(plain[3].investmentCashFlow-rows[3].investmentCashFlow).toBeCloseTo(rows[3].repairFund.contribution+rows[3].repairFund.shortfall-rows[3].repairFund.released);
 const a=annualStatements(p,rows[3]),b=annualStatements(base,plain[3]);
 expect(a.plCosts.repair).toBe(150000);expect(b.assets-a.assets).toBeCloseTo(150000);
 expect(annualCashFlows(p,rows)[3].operatingPayments-annualCashFlows(base,plain)[3].operatingPayments).toBeCloseTo(150000);
});
test('annual premium is allocated in PL while CF uses the payment month',()=>{
 const p={...property(),repairWarranty:warranty()},rows=projectCashFlow(p,settings,defaultProfile,true);
 expect(rows[0].months[0].warrantyPremium).toBe(12000);expect(rows[0].months[1].warrantyPremium).toBe(0);
 expect(annualStatements(p,rows[0]).plCosts.warranty).toBe(12000);
 expect(calculate(p,defaultProfile,2026).costs.warranty).toBe(1000);
});
test('unknown construction dates never fabricate failures',()=>{
 expect(scheduledFailures({...property(),constructionYear:undefined},2026,5)).toEqual([]);
});
test('shared catalog and property coverage survive normalization and reach purchase plans',()=>{
 const portfolio=normalizePortfolio(null);portfolio.properties[0].facts={...portfolio.properties[0].facts,constructionYear:2019,constructionMonth:1,repairUnits:{aircon:1},repairWarranty:warranty()};
 portfolio.managementCompanies=[offering()];portfolio.properties[0].managementCompanyId='warranty-company';
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 const p=withSharedFinance(restored.properties[0].facts,restored.finance,restored.managementCompanies![0],2026,restored.repairTargets);
 expect(scheduledFailures(p,2026,5)[0].amount).toBe(50000);
 const plan={forecast:'optimistic' as const,items:[{propertyId:restored.selectedId,year:2026,month:1,initialCash:null}]};
 const result=multiInvestment(restored,defaultProfile,settings,plan);
 expect(result.rows.find(r=>r.calendarYear===2029)!.plCosts.repair).toBe(50000);
});
test('invalid catalogs are rejected instead of driving unbounded recurrences',()=>{
 expect(validRepairTargets([{...defaultRepairTargets[0],interval:-1}])).toBe(false);
 expect(validRepairTargets([defaultRepairTargets[0],defaultRepairTargets[0]])).toBe(false);
});
test('later July acquisition allocates annual warranty and pays failures by construction age',()=>{
 const portfolio=normalizePortfolio(null),first=portfolio.properties[0];
 portfolio.managementCompanies=[offering()];first.managementCompanyId='warranty-company';
 const second={...structuredClone(first),id:'second',facts:{...first.facts,constructionYear:2019,constructionMonth:1,repairUnits:{aircon:1},repairWarranty:warranty()}};
 portfolio.properties.push(second);
 const result=multiInvestment(portfolio,defaultProfile,settings,{forecast:'optimistic',items:[{propertyId:first.id,year:2026,month:1,initialCash:null},{propertyId:'second',year:2026,month:7,initialCash:null}]});
 const firstYear=result.rows[0].parts[1];
 expect(firstYear.costs.warranty).toBe(12000);expect(firstYear.plCosts.warranty).toBe(6000);
 expect(result.rows.find(r=>r.calendarYear===2029)!.parts[1].plCosts.repair).toBe(50000);
});
test('changing a shared unit cost applies to multiple properties without changing quantities',()=>{
 const portfolio=normalizePortfolio(null),first=portfolio.properties[0];
 first.facts={...first.facts,constructionYear:2019,repairUnits:{aircon:1}};
 const second={...structuredClone(first),id:'second',facts:{...first.facts,repairUnits:{aircon:2}}};portfolio.properties.push(second);
 portfolio.repairTargets=portfolio.repairTargets!.map(t=>t.id==='aircon'?{...t,unitCost:200000}:t);
 const amounts=portfolio.properties.map(e=>scheduledFailures(withSharedFinance(e.facts,portfolio.finance,undefined,2026,portfolio.repairTargets),2026,5)[0].amount);
 expect(amounts).toEqual([200000,400000]);
});
test('PDF includes shared targets, coverage and actual owner expenses without missing labels',()=>{
 const portfolio=normalizePortfolio(null);portfolio.properties[0].facts={...portfolio.properties[0].facts,constructionYear:2019,repairUnits:{aircon:1},repairWarranty:warranty()};
 const report=calculatePropertyReport({portfolio,profile:defaultProfile,projection:settings},portfolio.selectedId);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026/11/21');
 expect(html.includes('共通メンテ対象・故障保証')).toBe(true);expect(html.includes('50,000')).toBe(true);
 expect(html.includes('設備故障の保証料')).toBe(true);expect(html.includes('undefined')).toBe(false);expect(html.includes('NaN')).toBe(false);
});
