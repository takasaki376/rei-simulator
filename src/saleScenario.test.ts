import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,initialCash,recoverySummary} from './calculator';
import {annualCashFlows,annualStatements} from './annualStatements';

// Isolate ordinary operations from fixed-tax installments that can remain due after sale.
const scenarioProperty={...defaultProperty,propertyTaxAnnual:0};
const settings={...defaultProjection,horizon:6,saleAfterMonths:18,rentGrowth:5,salePriceRatio:110,saleCosts:20};
test('sale scenario stops rent, costs, debt payments and depreciation after the sale month',()=>{
 const holding=projectCashFlow(scenarioProperty,settings);
 const rows=projectCashFlow(scenarioProperty,settings,defaultProfile,true);
 expect(rows.map(r=>r.ownedMonths)).toEqual([12,6,0,0,0,0]);
 expect(rows[1].income).toBeCloseTo(holding[1].income/2);
 expect(rows[1].costs).toBeCloseTo(holding[1].months.slice(0,6).reduce((sum,m)=>sum+m.operatingPayment,0));
 expect(rows[1].depreciation).toBeCloseTo(holding[1].depreciation/2);
 expect(rows[1].months.slice(6).map(m=>m.cashFlow)).toEqual([0,0,0,0,0,0]);
 for(const row of rows.slice(2)){
  expect([row.rent,row.income,row.costs,row.debt,row.interest,row.depreciation,row.balance,row.propertyIncome,row.incomeTaxIncrease,row.residentTaxIncrease]).toEqual(Array(10).fill(0));
 }
});
test('sale proceeds, costs and loan payoff are charged once and cash balances reconcile',()=>{
 const holding=projectCashFlow(scenarioProperty,settings);
 const rows=projectCashFlow(scenarioProperty,settings,defaultProfile,true);
 const selected=recoverySummary(holding,settings).selected;
 expect(rows[1].saleRepayment).toBeCloseTo(selected.balance);
 expect(rows.reduce((n,r)=>n+r.saleIncome-r.saleExpenses-r.saleRepayment,0)).toBeCloseTo(selected.saleNet);
 expect(rows[1].balance).toBe(0);
 expect(rows.at(-1)!.cumulative).toBeCloseTo(selected.saleProfit);
 const statements=annualStatements(scenarioProperty,rows[2]);
 expect(statements.propertyValue).toBe(0);expect(statements.liabilities).toBe(0);
});
test('rental and transfer taxes settle in payment years, then cease after settlement',()=>{
 const rows=projectCashFlow(scenarioProperty,settings,defaultProfile,true);
 expect(rows[0].incomeTaxPayment).toBe(0);expect(rows[0].residentTaxPayment).toBe(0);
 expect(rows[2].incomeTaxPayment).toBe(rows[1].incomeTaxIncrease+rows[1].saleIncomeTax);
 expect(rows[3].residentTaxPayment).toBeCloseTo((rows[1].residentTaxIncrease+rows[1].saleResidentTax)/4);
 expect(rows[4].afterTaxCashFlow).toBe(0);expect(rows[5].afterTaxCashFlow).toBe(0);
 const accrued=rows.reduce((n,r)=>n+r.incomeTaxIncrease+r.residentTaxIncrease+r.saleIncomeTax+r.saleResidentTax,0);
 const paid=rows.reduce((n,r)=>n+r.incomeTaxPayment+r.residentTaxPayment,0);
 expect(paid).toBeCloseTo(accrued);
 expect(rows.at(-1)!.cumulativeAfterTax).toBeCloseTo(rows.at(-1)!.cumulative-paid);
});
test('CF includes the sale once, stops insurance after sale, and matches annual payment view',()=>{
 const rows=projectCashFlow(scenarioProperty,settings,defaultProfile,true),cf=annualCashFlows(scenarioProperty,rows,'ordinary',true);
 for(let i=0;i<rows.length;i++){
  expect(cf[i].incomeTaxPayment).toBeCloseTo(rows[i].incomeTaxPayment);
  expect(cf[i].residentTaxPayment).toBeCloseTo(rows[i].residentTaxPayment);
  expect(cf[i].netCashFlow).toBeCloseTo(rows[i].afterTaxCashFlow-(i===0?initialCash(scenarioProperty):0));
 }
 expect(cf.at(-1)!.cumulative).toBeCloseTo(rows.at(-1)!.cumulativeAfterTax);
 expect(cf[2].insurancePayment).toBe(0);
});
test('selling in the first month and at year end both stop ownership at the right boundary',()=>{
 for(const months of [1,12]){
  const rows=projectCashFlow(scenarioProperty,{...settings,saleAfterMonths:months},defaultProfile,true);
  expect(rows[0].ownedMonths).toBe(months);expect(rows[1].ownedMonths).toBe(0);
  expect(rows[0].saleIncome).toBeGreaterThan(0);expect(rows[1].saleIncome).toBe(0);
 }
});

