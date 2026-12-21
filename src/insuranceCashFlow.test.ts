import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,recoverySummary,operatingCosts} from './calculator';
import {annualCashFlows,annualStatements} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {insurancePaymentAt} from './periodCosts';
import {saleRoi} from './saleRoi';

const property={...defaultProperty,insuranceBilling:{period:'multiYear' as const,amount:100000,years:5}};
test('five-year insurance is paid at month zero and sixty, while monthly cost display stays averaged',()=>{
 expect(operatingCosts(property).insurance).toBeCloseTo(100000/60);
 expect(insurancePaymentAt(property.insuranceBilling,0,0)).toBe(100000);
 expect(insurancePaymentAt(property.insuranceBilling,59,0)).toBe(0);
 expect(insurancePaymentAt(property.insuranceBilling,60,0)).toBe(100000);
});
test('annual graphs, CF, monthly graph and PL agree on five-year payment timing and cease after sale',()=>{
 const settings={...defaultProjection,horizon:12,saleAfterMonths:90};
 const rows=projectCashFlow(property,settings,defaultProfile,true);
 expect(rows.map(row=>row.insurancePayment)).toEqual([100000,0,0,0,0,100000,0,0,0,0,0,0]);
 const cf=annualCashFlows(property,rows),monthly=monthlyBreakdown(property,rows);
 for(let i=0;i<rows.length;i++){
  expect(cf[i].insurancePayment).toBe(rows[i].insurancePayment);
  expect(annualStatements(property,rows[i]).costs.insurance).toBe(rows[i].insurancePayment);
  expect(cf[i].netCashFlow).toBeCloseTo(rows[i].investmentCashFlow-cf[i].acquisitionPayment);
 }
 expect(monthly.filter(m=>m.expenses.insurance>0).map(m=>m.elapsedMonths)).toEqual([1,61]);
});
test('cash-flow differences are a full premium in payment years, not monthly allocations',()=>{
 const settings={...defaultProjection,horizon:7};
 const rows=projectCashFlow(property,settings);
 const zero=projectCashFlow({...property,insuranceBilling:{...property.insuranceBilling,amount:0}},settings);
 expect(rows[0].cashFlow-zero[0].cashFlow).toBeCloseTo(-100000);
 expect(rows[1].cashFlow-zero[1].cashFlow).toBeCloseTo(0);
 expect(rows[5].cashFlow-zero[5].cashFlow).toBeCloseTo(-100000);
});
test('mid-contract sale retains the paid premium and ROI uses actual expenses through the sale month',()=>{
 const settings={...defaultProjection,horizon:3,saleAfterMonths:18};
 const rows=projectCashFlow(property,settings),sale=recoverySummary(rows,settings).selected;
 const months=rows.flatMap(r=>r.months).slice(0,18);
 const costs=months.reduce((sum,m)=>sum+m.operatingPayment,0),interest=months.reduce((sum,m)=>sum+m.loanInterest,0);
 const income=months.reduce((sum,m)=>sum+m.rentalIncome,0);
 expect(months.reduce((sum,m)=>sum+m.insurancePayment,0)).toBe(100000);
 const roi=saleRoi(property,sale,costs,interest);
 expect(roi.profit).toBeCloseTo(income+sale.salePrice-roi.investment);
 expect(months[17].insurancePayment).toBe(0);
});
