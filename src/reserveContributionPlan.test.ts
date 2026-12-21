import {test,expect} from 'bun:test';
import {plannedReserveAmount,reserveContributionPlanErrors} from './reserveContributionPlan';
import {defaultProperty,defaultProfile,defaultProjection,calculate,projectCashFlow} from './calculator';
import {normalizePortfolio,withSharedFinance} from './portfolio';
import {annualStatements} from './annualStatements';
import {multiInvestment} from './multiInvestment';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
const plan={enabled:true,periods:[{id:'a',startYear:2026,endYear:2027,monthlyAmount:10000},{id:'b',startYear:2028,endYear:2030,monthlyAmount:20000}]};
test('reserve plan applies inclusive calendar years, zero and fallback without changing flat amount',()=>{
 expect(plannedReserveAmount(5000,2025,plan)).toBe(5000);expect(plannedReserveAmount(5000,2027,plan)).toBe(10000);expect(plannedReserveAmount(5000,2028,plan)).toBe(20000);expect(plannedReserveAmount(5000,2031,plan)).toBe(5000);expect(plannedReserveAmount(5000,2028,{...plan,enabled:false})).toBe(5000);expect(plannedReserveAmount(5000,2028,{enabled:true,periods:[{id:'z',startYear:2028,endYear:null,monthlyAmount:0}]})).toBe(0);
});
test('reserve plan rejects overlap, inverse years, missing and negative amounts',()=>{
 expect(reserveContributionPlanErrors({...plan,periods:[...plan.periods,{id:'c',startYear:2027,endYear:null,monthlyAmount:5000}]}).length).toBeGreaterThan(0);expect(reserveContributionPlanErrors({enabled:true,periods:[{id:'x',startYear:2028,endYear:2027,monthlyAmount:-1}]}).length).toBeGreaterThan(0);expect(reserveContributionPlanErrors(plan).length).toBe(0);
});
test('plan adds cumulative percent inflation to each calendar plan amount and feeds monthly and annual totals',()=>{
 const p={...defaultProperty,reserveContributionPlan:plan,costs:{...defaultProperty.costs,reserve:5000}},s={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:60,inflationPeriods:undefined,reserveInflation:10};
 const result=projectCashFlow(p,s,defaultProfile);expect(calculate(p,defaultProfile,2028).costs.reserve).toBe(20000);
 expect(result[0].months[0].operatingCosts.reserve).toBe(10000);expect(result[1].months[0].operatingCosts.reserve).toBeCloseTo(11000);expect(result[2].months[0].operatingCosts.reserve).toBeCloseTo(24200);expect(result[2].months.reduce((sum,m)=>sum+m.operatingCosts.reserve,0)).toBeCloseTo(24200*12);
 expect(annualStatements(p,result[2]).costs.reserve).toBeCloseTo(24200*12);
});
test('purchase-plan children use calendar plan years, partial ownership and the existing purchase-year inflation anchor',()=>{
 const settings={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:60,inflationPeriods:undefined,reserveInflation:10};
 const p=normalizePortfolio(null,{...defaultProperty,reserveContributionPlan:plan,costs:{...defaultProperty.costs,reserve:5000}},2026,settings);p.inflation={managementInflation:0,reserveInflation:10};p.properties.push({...structuredClone(p.properties[0]),id:'later'});
 const result=multiInvestment(p,defaultProfile,settings,{forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2026,month:1,initialCash:null},{propertyId:'later',year:2028,month:7,initialCash:null}]});
 expect(result.components[1].years.get(2028)!.costs.reserve).toBeCloseTo(20000*6);expect(result.components[1].years.get(2029)!.costs.reserve).toBeCloseTo(22000*12);
});
test('reserve plan survives old portfolio normalization and toggling without losing flat amount',()=>{
 const p=normalizePortfolio(null);p.properties[0].facts.reserveContributionPlan=plan;p.properties[0].facts.costs.reserve=5000;
 const q=normalizePortfolio(JSON.parse(JSON.stringify(p)));expect(q.properties[0].facts.reserveContributionPlan).toEqual(plan);expect(q.properties[0].facts.costs.reserve).toBe(5000);expect(withSharedFinance(q.properties[0].facts,q.finance).reserveContributionPlan).toEqual(plan);
});
test('period-based inflation remains layered on the reserve plan and PDF inputs include the saved plan',()=>{
 const settings={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48,inflationPeriods:[{startYear:2026,endYear:null,managementEveryYears:1,managementRate:0,reserveEveryYears:2,reserveRate:10}]};
 const p=normalizePortfolio(null,{...defaultProperty,reserveContributionPlan:plan},2026,settings);p.inflation={managementInflation:0,reserveInflation:0,inflationPeriods:settings.inflationPeriods};
 const report=calculatePropertyReport({portfolio:p,profile:defaultProfile,projection:settings},p.selectedId);
 expect(report.rows[2].months[0].operatingCosts.reserve).toBeCloseTo(22000);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:false},'2026/12/01');expect(html.includes('修繕積立金の計画（現在の物価）')).toBe(true);expect(html.includes('2028年〜2030年')).toBe(true);
});
