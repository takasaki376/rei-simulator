import {test,expect} from 'bun:test';
import {yearlyChartBudget,monthlyAssetSummary,monthlySummaryTsv} from './periodSummary';
import {monthlyBreakdown} from './monthlyBreakdown';
import {monthlyChartBudget} from './monthlyChartBudget';
import {annualCashFlows,annualStatements} from './annualStatements';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';

test('annual chart sums monthly flows and retains the year-end maintenance balance',()=>{
 const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3});
 const months=monthlyChartBudget(monthlyBreakdown(defaultProperty,rows)),years=yearlyChartBudget(months);
 expect(years.length).toBe(3);
 for(const y of years){
  const group=months.filter(m=>m.year===y.year);
  expect(y.income).toBeCloseTo(group.reduce((s,m)=>s+m.income,0));
  expect(y.repairFundBalance).toBe(group.at(-1)!.repairFundBalance);
  for(const key of Object.keys(y.expenses) as (keyof typeof y.expenses)[])expect(y.expenses[key]).toBeCloseTo(group.reduce((s,m)=>s+m.expenses[key],0));
 }
});
test('monthly summary reconciles annual cash, December assets, debt and tax with a midyear sale',()=>{
 for(const sold of [false,true]){
  const property={...defaultProperty,repairEvents:[{id:'repair',name:'修理',year:2027,month:4,amount:150000}]};
  const rows=projectCashFlow(property,{...defaultProjection,horizon:5,saleAfterMonths:19},defaultProfile,sold);
  const monthly=monthlyAssetSummary(property,rows);
  expect(monthly.length).toBe(60);
  for(const r of rows){
   const group=monthly.filter(m=>m.year===r.calendarYear),last=group.at(-1)!;
   expect(group.reduce((s,m)=>s+m.cashFlow,0)).toBeCloseTo(annualCashFlows(property,rows)[r.year-1].netCashFlow);
   expect(last.cumulative).toBeCloseTo(r.cumulativeInvestment);
   expect(last.assets).toBeCloseTo(annualStatements(property,r).assets);
   expect(last.balance).toBeCloseTo(r.balance);
   expect(group.reduce((s,m)=>s+m.incomeTax,0)).toBeCloseTo(r.rentalIncomeTaxPayment);
   expect(group.reduce((s,m)=>s+m.residentTax,0)).toBeCloseTo(r.rentalResidentTaxPayment);
  }
  if(sold){const sale=monthly.find(m=>m.year===2027&&m.month===7)!;expect(sale.balance).toBe(0);expect(sale.saleNet).toBeGreaterThan(0);}
  expect(monthlySummaryTsv(property,rows).split('\n').length).toBe(61);
 }
});
