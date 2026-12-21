import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,calculate} from './calculator';
import {insurancePaymentAt,monthlyMoneyFlow} from './periodCosts';
import {annualCashFlows,annualStatements} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {nisaComparison} from './nisaComparison';

const p={...defaultProperty,propertyTaxAnnual:120000,insuranceBilling:{period:'year' as const,amount:24000,years:5}};
test('monthly money flow reserves both periodic expenses without double counting them',()=>{
 const r=calculate(p,defaultProfile),flow=monthlyMoneyFlow(r.cf,r.costs.tax,r.costs.insurance,3000);
 expect(flow.propertyTaxSaving).toBe(10000);expect(flow.insuranceSaving).toBe(2000);
 expect(flow.cashBeforeSaving).toBeCloseTo(r.cf+12000);
 expect(flow.cashBeforeSaving-flow.periodicSaving-flow.repairSaving).toBeCloseTo(r.cf-3000);
 expect(flow.available).toBeCloseTo(r.cf-3000);
});
test('monthly and annual insurance price units still produce a five-year cash premium',()=>{
 expect(insurancePaymentAt({period:'month',amount:2000,years:5},0,0)).toBe(120000);
 expect(insurancePaymentAt(p.insuranceBilling,0,0)).toBe(120000);
 expect(insurancePaymentAt(p.insuranceBilling,12,0)).toBe(0);
 expect(insurancePaymentAt(undefined,60,2000)).toBe(120000);
});
test('fixed tax has four installments and a January sale retains that assessment',()=>{
 const rows=projectCashFlow(p,{...defaultProjection,horizon:8,saleAfterMonths:13},defaultProfile,true);
 const months=rows.flatMap(r=>r.months);
 expect(months.filter(m=>m.propertyTaxPayment>0).map(m=>m.elapsedMonths)).toEqual([5,6,12,15,17,18,24,27]);
 expect(rows.map(r=>r.propertyTaxPayment)).toEqual([90000,120000,30000,0,0,0,0,0]);
 expect(rows[1].insurancePayment).toBe(0);
 expect(annualStatements(p,rows[1]).costs.tax).toBe(120000);
});
test('monthly graph, CF, PL and BS all use the actual cash payments',()=>{
 const rows=projectCashFlow(p,{...defaultProjection,horizon:7,saleAfterMonths:73},defaultProfile,true);
 const cf=annualCashFlows(p,rows),graph=monthlyBreakdown(p,rows);
 expect(graph.filter(m=>m.expenses.insurance>0).map(m=>m.elapsedMonths)).toEqual([1,61]);
 for(let i=0;i<rows.length;i++){
  expect(cf[i].propertyTaxPayment).toBe(i===0?90000:120000);
  const m=graph.slice(i*12,i*12+12);
  expect(m.reduce((s,x)=>s+x.expenses.tax,0)).toBe(rows[i].propertyTaxPayment);
  expect(m.reduce((s,x)=>s+x.expenses.insurance,0)).toBe(rows[i].insurancePayment);
  expect(annualStatements(p,rows[i]).costs.insurance).toBe(rows[i].insurancePayment);
  expect(annualStatements(p,rows[i]).deposits).toBeCloseTo(rows[i].cumulativeInvestment+(p.down+p.closing+(p.acquisitionTax??0))*10000);
 }
});
test('NISA contributions follow actual payment months after internal saving',()=>{
 const settings={...defaultProjection,horizon:1,saleAfterMonths:12,nisaReturn:0};
 const rows=projectCashFlow(p,settings);
 const flow=monthlyMoneyFlow(calculate(p,defaultProfile).cf,10000,2000,0);
 const nisa=nisaComparison(p,settings,rows);
 expect(nisa.selected.firstContribution).toBeCloseTo(Math.max(0,-rows[0].months[0].cashFlow));
 expect(nisa.selected.months[1].contribution).toBeCloseTo(Math.max(0,-rows[0].months[1].cashFlow));
});
