import {describe,test,expect} from 'bun:test';
import {annualStatements,annualCashFlows,taxEffectBreakdown,annualPersonalTaxChanges} from './annualStatements';
import {projectCashFlow,defaultProperty,defaultProjection,initialCash} from './calculator';
import {newManagementCompany} from './management';

describe('annual BS and calculation-item PL',()=>{
 test('annual personal tax cumulative includes only income/resident payment changes and carries after settlement',()=>{
  const row=projectCashFlow(defaultProperty,defaultProjection)[0];
  const rows=[{...row,rentalIncomeTaxPayment:-10000,rentalResidentTaxPayment:-5000,transferTaxPayment:999999,investmentCashFlow:888888},{...row,rentalIncomeTaxPayment:2000,rentalResidentTaxPayment:3000},{...row,rentalIncomeTaxPayment:0,rentalResidentTaxPayment:0}];
  expect(annualPersonalTaxChanges(rows)).toEqual([{incomeTax:-10000,residentTax:-5000,cumulative:-15000},{incomeTax:2000,residentTax:3000,cumulative:-10000},{incomeTax:0,residentTax:0,cumulative:-10000}]);
 });
 test('tax effect summary shows the screenshot example as a signed vertical sum',()=>{
  const result=taxEffectBreakdown({incomeTaxIncrease:-34285,residentTaxIncrease:-14600,depreciationTaxSaving:144312});
  expect(result).toEqual({withoutDepreciation:95427,depreciationEffect:-144312,withDepreciation:-48885});
  expect(result.withoutDepreciation+result.depreciationEffect).toBe(result.withDepreciation);
 });
 test('displayed tax effect components sum exactly after yen rounding',()=>{
  const result=taxEffectBreakdown({incomeTaxIncrease:1.4,residentTaxIncrease:2.4,depreciationTaxSaving:4.6});
  expect(result.withDepreciation).toBe(3);
  expect(result.withoutDepreciation+result.depreciationEffect).toBe(result.withDepreciation);
 });
 test('tax PL excludes principal, allocates insurance, includes depreciation and agrees with rental income tax',()=>{
  for(const reserveDeductible of [false,true]){
   const p={...defaultProperty,reserveDeductible,acquisitionTax:15,structure:'wood' as const,constructionYear:2026,acquisitionYear:2026,depreciationMode:'auto' as const,insuranceBilling:{amount:120000,period:'multiYear' as const,years:5}};
   const rows=projectCashFlow(p,{...defaultProjection,horizon:4,saleAfterMonths:18},undefined,true);
   for(const row of rows){
    const s=annualStatements(p,row);
    expect(s.plIncome).toBeCloseTo(row.propertyIncome,5);
    expect(s.plExpenses).toBeCloseTo(s.plOperatingCosts+s.interest+s.depreciation+s.acquisitionTaxExpense,5);
    expect(s.plCosts.insurance).toBeCloseTo(2000*row.ownedMonths);
    expect(s.plCosts.reserve).toBe(reserveDeductible?row.monthlyOperatingCosts.reserve*row.ownedMonths:0);
   }
   expect(annualStatements(p,rows[0]).acquisitionTaxExpense).toBe(150000);
   expect(annualStatements(p,rows[1]).acquisitionTaxExpense).toBe(0);
   expect(annualStatements(p,rows[0]).depreciation).toBeGreaterThan(0);
   expect(annualStatements(p,rows[0]).costs.insurance).toBe(120000);
   expect(annualStatements(p,rows[0]).plCosts.insurance).toBe(24000);
   expect(annualStatements(p,rows[2]).plExpenses).toBe(rows[2].propertyTaxPayment);
  }
 });
 test('acquisition tax is deducted once for income tax while cash and loan principal are unchanged',()=>{
  const settings={...defaultProjection,horizon:3};
  const a=projectCashFlow(defaultProperty,settings),b=projectCashFlow({...defaultProperty,acquisitionTax:15},settings);
  expect(b[0].propertyIncome).toBeCloseTo(a[0].propertyIncome-150000);
  expect(b[1].propertyIncome).toBe(a[1].propertyIncome);
  expect(b.map(r=>r.cashFlow)).toEqual(a.map(r=>r.cashFlow));
  expect(b.map(r=>r.debt)).toEqual(a.map(r=>r.debt));
 });
 test('CF settles income tax next year and resident tax on its ordinary collection dates',()=>{
  const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3});
  rows[0].incomeTaxIncrease=-10000;rows[0].residentTaxIncrease=-12000;
  rows[1].incomeTaxIncrease=20000;rows[1].residentTaxIncrease=24000;
  const cf=annualCashFlows(defaultProperty,rows,'ordinary',true);
  expect(cf[0].incomeTaxPayment).toBe(0);expect(cf[0].residentTaxPayment).toBe(0);
  expect(cf[1].incomeTaxPayment).toBe(-10000);
  expect(cf[1].previousResidentPayment).toBe(-9000);
  expect(cf[1].olderResidentPayment).toBe(0);
  expect(cf[2].residentTaxPayment).toBe(18000-3000);
  expect(cf[2].incomeTaxPayment).toBe(20000);
  expect(cf[1].nextResidentTaxPayment).toBe(cf[2].residentTaxPayment);
 });
 test('salary withholding spreads resident tax across seven and five months',()=>{
  const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3});
  rows[0].residentTaxIncrease=12000;rows[1].residentTaxIncrease=24000;
  const cf=annualCashFlows(defaultProperty,rows,'salary',true);
  expect(cf[1].residentTaxPayment).toBe(7000);
  expect(cf[2].previousResidentPayment).toBe(14000);
  expect(cf[2].olderResidentPayment).toBeCloseTo(5000);
  expect(cf[2].residentTaxPayment).toBeCloseTo(19000);
 });
 test('CF excludes noncash depreciation and sale expenses from holding cash, but includes loan principal',()=>{
  const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3});
  const cf=annualCashFlows(defaultProperty,rows,'ordinary',true);
  const altered=rows.map(row=>({...row,depreciation:row.depreciation+999999,saleTaxExpense:999999}));
  expect(annualCashFlows(defaultProperty,altered,'ordinary',true)).toEqual(cf);
  for(let i=0;i<rows.length;i++){
   const row=rows[i],cash=cf[i];
   expect(cash.operatingCash-cash.principalPayment).toBeCloseTo(cash.holdingCashFlow,6);
   expect(cash.holdingCashFlow).toBeCloseTo(row.cashFlow-cash.incomeTaxPayment-cash.residentTaxPayment,5);
  }
 });
 test('CF, annual rows and calculation-item PL pay multi-year insurance upfront and on renewal',()=>{
  const p={...defaultProperty,insuranceBilling:{amount:90000,period:'multiYear' as const,years:3}};
  const rows=projectCashFlow(p,{...defaultProjection,horizon:4});
  const cf=annualCashFlows(p,rows,'ordinary',true);
  expect(cf.map(c=>c.insurancePayment)).toEqual([150000,0,0,0]);
  expect(cf[0].operatingPayments).toBeCloseTo(rows[0].costs);
  expect(cf[1].operatingPayments).toBeCloseTo(rows[1].costs);
  expect(annualStatements(p,rows[0]).costs.insurance).toBe(150000);
 });
 test('initial outlay occurs once; cumulative CF and future settlements remain visible',()=>{
  const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3});
  const cf=annualCashFlows(defaultProperty,rows,'ordinary',true);
  expect(cf[0].acquisitionPayment).toBe(initialCash(defaultProperty));
  expect(cf[1].acquisitionPayment).toBe(0);
  expect(cf[2].cumulative).toBeCloseTo(cf.reduce((sum,r)=>sum+r.netCashFlow,0),6);
  expect(cf[2].nextIncomeTaxPayment).toBe(rows[2].incomeTaxIncrease);
  expect(cf[2].laterResidentTaxPayment).toBe(rows[2].residentTaxIncrease/4);
 });
 test('BS keeps purchase value fixed and deposits accumulate operating cash flow',()=>{
  const rows=projectCashFlow(defaultProperty,defaultProjection);
  let cash=0;
  for(const row of rows){
   cash+=row.cashFlow;
   const s=annualStatements(defaultProperty,row);
   expect(s.propertyValue).toBe(defaultProperty.price*10000);
   expect(s.deposits).toBeCloseTo(cash,5);
   expect(s.assets).toBeCloseTo(s.liabilities+s.equity,6);
   expect(s.cumulativeAfterInitial).toBeCloseTo(s.deposits-initialCash(defaultProperty),6);
  }
 });
 test('negative operating cash appears as negative deposits, not hidden extra debt',()=>{
  const p={...defaultProperty,rent:0};
  const row=projectCashFlow(p,defaultProjection)[0],s=annualStatements(p,row);
  expect(s.deposits).toBeLessThan(0);
  expect(s.liabilities).toBe(row.balance);
  expect(s.deposits).toBeCloseTo(row.cashFlow,6);
 });
 test('PL adds each operating cost and each debt component exactly once',()=>{
  const company={...newManagementCompany('a','Ａ社'),accountant:123456};
  const p={...defaultProperty,managementCompany:company,propertyTaxAnnual:123456,insuranceBilling:{period:'multiYear' as const,amount:45678,years:3}};
  const rows=projectCashFlow(p,{...defaultProjection,rentGrowth:5,ratePeriods:[{startYear:2026,endYear:2028,intervalMonths:6,step:.25}]});
  for(const row of rows){
   const s=annualStatements(p,row);
   const expenses=Object.values(s.costs).reduce((total,cost)=>total+cost,0);
   expect(expenses).toBeCloseTo(row.costs,5);
   expect(s.principalRepaid+s.interest).toBeCloseTo(row.debt,6);
   expect(s.grossRent-s.vacancyLoss-expenses-s.principalRepaid-s.interest).toBeCloseTo(row.cashFlow,5);
  }
 });
 test('debt falls by repaid principal and remains zero after payoff',()=>{
  const p={...defaultProperty,years:1,rate:0};
  const rows=projectCashFlow(p,{...defaultProjection,horizon:3});
  const first=annualStatements(p,rows[0]);
  expect(first.openingDebt).toBeCloseTo((p.price-p.down)*10000,5);
  expect(first.liabilities).toBe(0);
  expect(annualStatements(p,rows[1]).principalRepaid).toBe(0);
  expect(annualStatements(p,rows[1]).liabilities).toBe(0);
 });
 test('cash purchase and acquisition costs do not get deducted from deposits twice',()=>{
  const p={...defaultProperty,down:defaultProperty.price,acquisitionTax:25};
  const row=projectCashFlow(p,defaultProjection)[0],s=annualStatements(p,row);
  expect(s.liabilities).toBe(0);
  expect(s.deposits).toBeCloseTo(row.cashFlow,5);
  expect(s.initialCash).toBe((p.down+p.closing+25)*10000);
 });
});

