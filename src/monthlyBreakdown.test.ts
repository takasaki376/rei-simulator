import {test,expect} from 'bun:test';
import {monthlyBreakdown} from './monthlyBreakdown';
import {annualCashFlows} from './annualStatements';
import {projectCashFlow,defaultProperty,defaultProjection,defaultProfile} from './calculator';
test('principal and interest independently reconcile to annual amortization, including zero rate and sale',()=>{
 for(const rate of [0,3]){
  const p={...defaultProperty,rate,years:1};
  const rows=projectCashFlow(p,{...defaultProjection,horizon:3,saleAfterMonths:18},defaultProfile,true);
  const data=monthlyBreakdown(p,rows);
  for(const row of rows){
   const months=data.filter(m=>m.year===row.calendarYear);
   expect(months.reduce((sum,m)=>sum+m.expenses.loanPrincipal,0)).toBeCloseTo(row.debt-row.interest);
   expect(months.reduce((sum,m)=>sum+m.expenses.loanInterest,0)).toBeCloseTo(row.interest);
  }
  expect((data[12].expenses.loanPrincipal+data[12].expenses.loanPrincipalSimulation)).toBe(0);
  expect((data[12].expenses.loanInterest+data[12].expenses.loanInterestSimulation)).toBe(0);
  if(rate===0)expect((data[0].expenses.loanInterest+data[0].expenses.loanInterestSimulation)).toBe(0);
 }
});

test('monthly rent rises every two years and rent and ownership costs cease after sale',()=>{
 const settings={...defaultProjection,horizon:5,rentGrowthMode:'amount' as const,rentGrowthAmount:3000,saleAfterMonths:39};
 const p={...defaultProperty,vacancy:0};
 const data=monthlyBreakdown(p,projectCashFlow(p,settings,defaultProfile,true));
 expect(data[23].income).toBe(p.rent);expect(data[24].income).toBe(p.rent+3000);
 expect(data[38].income).toBe(p.rent+3000);
 for(const month of data.slice(39)){
  expect(month.income).toBe(0);
  expect(month.expenses.loanPrincipal+month.expenses.loanInterest+month.expenses.reserve+month.expenses.insurance+month.expenses.management).toBe(0);
 }
});
test('monthly item totals match annual holding CF including tax timing and insurance renewal',()=>{
 const p={...defaultProperty,insuranceBilling:{period:'multiYear' as const,amount:90000,years:3}};
 const rows=projectCashFlow(p,{...defaultProjection,horizon:6,saleAfterMonths:42},defaultProfile,true);
 const cf=annualCashFlows(p,rows,'ordinary',true),data=monthlyBreakdown(p,rows);
 for(let i=0;i<rows.length;i++){
  const months=data.filter(m=>m.year===rows[i].calendarYear);
  expect(months.reduce((s,m)=>s+m.expenses.loanPrincipal+m.expenses.loanInterest,0)).toBeCloseTo(rows[i].debt);
  expect(months.reduce((s,m)=>s+m.cashFlow,0)).toBeCloseTo(cf[i].holdingCashFlow);
  expect(months.reduce((s,m)=>s+m.expenses.insurance,0)).toBe(cf[i].insurancePayment);
  expect(months.reduce((s,m)=>s+m.expenses.residentTax+m.expenses.saleResidentTax,0)).toBeCloseTo(cf[i].residentTaxPayment);
 }
 expect(data[0].expenses.insurance).toBe(150000);expect(data[1].expenses.insurance).toBe(0);
 expect(data[36].expenses.insurance).toBe(0);expect(data[48].expenses.insurance).toBe(0);
});
test('rate reviews change loan bars in the review month',()=>{
 const settings={...defaultProjection,horizon:2,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:6,step:1}]};
 const data=monthlyBreakdown(defaultProperty,projectCashFlow(defaultProperty,settings,defaultProfile,true));
 expect(((data[5].expenses.loanPrincipal+data[5].expenses.loanPrincipalSimulation)+(data[5].expenses.loanInterest+data[5].expenses.loanInterestSimulation))).toBeCloseTo((data[0].expenses.loanPrincipal+data[0].expenses.loanPrincipalSimulation)+(data[0].expenses.loanInterest+data[0].expenses.loanInterestSimulation));
 expect(((data[6].expenses.loanPrincipal+data[6].expenses.loanPrincipalSimulation)+(data[6].expenses.loanInterest+data[6].expenses.loanInterestSimulation))).toBeGreaterThan((data[5].expenses.loanPrincipal+data[5].expenses.loanPrincipalSimulation)+(data[5].expenses.loanInterest+data[5].expenses.loanInterestSimulation));
 expect(((data[12].expenses.loanPrincipal+data[12].expenses.loanPrincipalSimulation)+(data[12].expenses.loanInterest+data[12].expenses.loanInterestSimulation))).toBeGreaterThan((data[11].expenses.loanPrincipal+data[11].expenses.loanPrincipalSimulation)+(data[11].expenses.loanInterest+data[11].expenses.loanInterestSimulation));
});
test('ordinary resident tax and refund timing use the correct calendar months',()=>{
 const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3},defaultProfile,true);
 rows[0].incomeTaxIncrease=-10000;rows[0].residentTaxIncrease=-12000;
 const data=monthlyBreakdown(defaultProperty,rows);
 expect(data[14].expenses.incomeTax).toBe(-10000);
 expect(data[13].expenses.incomeTax).toBe(0);
 expect(data[17].expenses.residentTax).toBe(-3000);
 expect(data[19].expenses.residentTax).toBe(-3000);
 expect(data[21].expenses.residentTax).toBe(-3000);
 expect(data[24].expenses.residentTax).toBe(-3000);
});


