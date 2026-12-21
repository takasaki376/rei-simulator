import {test,expect} from 'bun:test';
import {repairPlan,validRepairEvents} from './repairPlan';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,operatingCosts} from './calculator';
import {annualStatements,annualCashFlows} from './annualStatements';
import {normalizePortfolio,addProperty,updatePortfolio} from './portfolio';
import {monthlyBreakdown} from './monthlyBreakdown';

const event={id:'roof',name:'屋根修繕',year:2027,month:12,amount:240000};
test('second occurrence starts the month after the first repair without double saving',()=>{
 const repeated={...event,year:2026,month:12,amount:120000,second:{year:2028,month:12,amount:240000}};
 const plan=repairPlan({repairEvents:[repeated]},2026,4);
 expect(plan.initialMonthly).toBe(10000);
 expect(plan.targets[0].secondTarget!.start).toBe(13);
 expect(plan.targets[0].secondTarget!.duration).toBe(24);
 expect(plan.months[11].paid).toBe(120000);expect(plan.months[11].balance).toBe(0);
 expect(plan.months[12].contribution).toBe(10000);
 expect(plan.months[35].paid).toBe(240000);expect(plan.months[35].balance).toBe(0);
 expect(plan.months[36].contribution).toBe(0);
 expect(plan.months.reduce((sum,m)=>sum+m.contribution,0)).toBe(360000);
});
test('second cost defaults to the first and each cycle adjusts its final installment',()=>{
 const plan=repairPlan({repairEvents:[{...event,year:2026,month:3,amount:100,second:{year:2026,month:6}}]},2026,1);
 expect(plan.months.slice(0,6).map(m=>m.contribution)).toEqual([34,34,32,34,34,32]);
 expect(plan.months[5].paid).toBe(100);expect(plan.months[5].balance).toBe(0);
});
test('a historical first repair lets the second start at simulation inception; post-sale second is excluded',()=>{
 const historical=repairPlan({repairEvents:[{...event,year:2020,second:{year:2027,month:12}}]},2026,3);
 expect(historical.initialMonthly).toBe(10000);
 expect(historical.targets[0].secondTarget!.start).toBe(1);
 const beforeSecond=repairPlan({repairEvents:[{...event,year:2026,second:{year:2028,month:12}}]},2026,4,24);
 expect(beforeSecond.months.slice(12).every(m=>m.contribution===0&&m.paid===0)).toBe(true);
 const reversed=repairPlan({repairEvents:[{...event,second:{year:2027,month:1}}]},2026,4);
 expect(reversed.targets[0].secondTarget!.valid).toBe(false);
 expect(reversed.targets[0].secondTarget!.active).toBe(false);
});
test('second repair dates and optional budget persist without rewriting legacy schedules',()=>{
 const repeated={...event,second:{year:2042,month:12,amount:300000}};
 let p=normalizePortfolio(null);p=updatePortfolio(p,'repairEvents',[repeated]);
 expect(normalizePortfolio(JSON.parse(JSON.stringify(p))).properties[0].facts.repairEvents).toEqual([repeated]);
 expect(validRepairEvents([event])).toBe(true);
 expect(validRepairEvents([{...event,second:{year:2042,month:13}}])).toBe(false);
});
test('both repair payments use the fund and enter PL without double CF charge',()=>{
 const p={...defaultProperty,repairEvents:[{...event,year:2026,amount:120000,second:{year:2027,month:12}}]};
 const settings={...defaultProjection,horizon:3};
 const rows=projectCashFlow(p,settings),base=projectCashFlow(defaultProperty,settings);
 expect(annualStatements(p,rows[0]).assets).toBeCloseTo(annualStatements(defaultProperty,base[0]).assets-120000);
 expect(annualStatements(p,rows[1]).assets).toBeCloseTo(annualStatements(defaultProperty,base[1]).assets-240000);
 expect(rows[0].investmentCashFlow).toBeCloseTo(base[0].investmentCashFlow-120000);expect(rows[1].investmentCashFlow).toBeCloseTo(base[1].investmentCashFlow-120000);expect(annualStatements(p,rows[1]).plCosts.repair).toBe(120000);
});
test('monthly transfer builds a reserve and the scheduled payment draws from it exactly',()=>{
 const plan=repairPlan({repairEvents:[event]},2026,3);
 expect(plan.initialMonthly).toBe(10000);
 expect(plan.years[0].contribution).toBe(120000);expect(plan.years[0].balance).toBe(120000);
 expect(plan.months[23].paid).toBe(240000);expect(plan.months[23].balance).toBe(0);
 expect(plan.months[24].contribution).toBe(0);expect(plan.months[24].paid).toBe(0);
});
test('multiple schedules add monthly requirements and last installments avoid rounding excess',()=>{
 const plan=repairPlan({repairEvents:[event,{...event,id:'wall',year:2026,month:12,amount:120000}]},2026,2);
 expect(plan.initialMonthly).toBe(20000);expect(plan.years[0].paid).toBe(120000);
 expect(plan.years[0].balance).toBe(120000);expect(plan.years[1].balance).toBe(0);
 const rounding=repairPlan({repairEvents:[{...event,year:2026,month:3,amount:100}]},2026,1);
 expect(rounding.months.slice(0,3).map(m=>m.contribution)).toEqual([34,34,32]);
 expect(rounding.months[2].balance).toBe(0);
});
test('past plans and plans after the selected sale are excluded without hidden repair payments',()=>{
 const plan=repairPlan({repairEvents:[event,{...event,id:'past',year:2025}]},2026,4,12);
 expect(plan.initialMonthly).toBe(0);expect(plan.months.every(m=>m.contribution===0&&m.paid===0)).toBe(true);
});
test('BS transfers preserve assets, repair expense enters PL and payments use the saved fund',()=>{
 const p={...defaultProperty,repairEvents:[event]};
 const settings={...defaultProjection,horizon:3,saleAfterMonths:36};
 const rows=projectCashFlow(p,settings,defaultProfile,true),base=projectCashFlow(defaultProperty,settings,defaultProfile,true);
 const first=annualStatements(p,rows[0]),oldFirst=annualStatements(defaultProperty,base[0]);
 expect(first.deposits).toBeCloseTo(oldFirst.deposits-120000);
 expect(first.repairFundBalance).toBe(120000);expect(first.assets).toBeCloseTo(oldFirst.assets);
 const second=annualStatements(p,rows[1]),oldSecond=annualStatements(defaultProperty,base[1]);
 expect(second.repairFundBalance).toBe(0);expect(second.assets).toBeCloseTo(oldSecond.assets-240000);
 expect(second.assets).toBeCloseTo(second.liabilities+second.equity);
 expect(rows[0].cashFlow).toBeCloseTo(base[0].cashFlow-120000);expect(rows[1].propertyIncome).toBeCloseTo(base[1].propertyIncome-240000);expect(rows[1].repairFund.fundUsed).toBe(240000);expect(rows[1].repairFund.shortfall).toBe(0);
 const month=monthlyBreakdown(p,rows)[0];
 expect(month.repairContribution).toBe(10000);
 expect(month.cashFlow).toBeCloseTo(monthlyBreakdown(defaultProperty,base)[0].cashFlow-10000);
});
test('plans are property-specific, survive reload and duplicate independently',()=>{
 let p=addProperty(normalizePortfolio(null),'second');
 p=updatePortfolio(p,'repairEvents',[event]);
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(p)));
 expect(saved.properties[0].facts.repairEvents).toBe(undefined);
 expect(saved.properties[1].facts.repairEvents).toEqual([event]);
 const copy=addProperty(saved,'copy',true);
 copy.properties[2].facts.repairEvents![0].amount=1;
 expect(saved.properties[1].facts.repairEvents![0].amount).toBe(240000);
 expect(validRepairEvents([{...event,month:13}])).toBe(false);
 expect(validRepairEvents([event,event])).toBe(false);
});
test('apartment external reserve defaults to zero but explicit paid reserve is preserved',()=>{
 const apartment={...defaultProperty,propertyType:'apartmentBuilding' as const};
 expect(operatingCosts(apartment).reserve).toBe(0);
 expect(operatingCosts({...apartment,costs:{reserve:5000}}).reserve).toBe(5000);
 expect(operatingCosts(defaultProperty).reserve).toBeGreaterThan(0);
});
