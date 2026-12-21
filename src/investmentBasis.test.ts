import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,recoverySummary} from './calculator';
import {saleTax} from './saleTax';
import {saleRoi} from './saleRoi';
import {saleCcr} from './saleCcr';
import {annualCashFlows} from './annualStatements';
import {annualProjectionTsv} from './annualProjectionTsv';
import {monthlyBreakdown,monthlyExpenseItems} from './monthlyBreakdown';

const settings={...defaultProjection,horizon:6,saleAfterMonths:36,salePriceRatio:120};
test('year-end base sale graph, headline and ROI share profit while CCR uses monthly cash flow',()=>{
 const rows=projectCashFlow(defaultProperty,settings),sale=recoverySummary(rows,settings).selected;
 expect(sale.transferTax.total).toBeGreaterThan(0);
 expect(rows[2].saleProfitInvestment).toBe(sale.saleProfitAfterTransferTax);
 expect(rows[2].saleProfitInvestment).toBeCloseTo(rows[2].saleProfit-sale.transferTax.total);
 const interest=rows.slice(0,3).reduce((n,r)=>n+r.interest,0),costs=rows.slice(0,3).reduce((n,r)=>n+r.costs,0);
 expect(saleRoi(defaultProperty,sale,costs,interest).profit).toBe(rows[2].saleProfitInvestment);
 expect(saleCcr(defaultProperty,sale,rows.slice(0,3).flatMap(r=>r.months).map(m=>m.cashFlow)).monthlyCashFlow).toBe(sale.cashFlow);
});
test('base annual/cumulative and CF include transfer-tax payments but exclude personal tax by default',()=>{
 const holding=projectCashFlow(defaultProperty,settings),sale=recoverySummary(holding,settings).selected;
 const rows=projectCashFlow(defaultProperty,settings,defaultProfile,true);
 const cf=annualCashFlows(defaultProperty,rows),bonus=annualCashFlows(defaultProperty,rows,'ordinary',true);
 expect(rows.reduce((n,r)=>n+r.transferTaxPayment,0)).toBe(sale.transferTax.total);
 expect(rows.at(-1)!.cumulativeInvestment).toBeCloseTo(sale.saleProfitAfterTransferTax);
 expect(cf.at(-1)!.cumulative).toBeCloseTo(rows.at(-1)!.cumulativeInvestment);
 expect(bonus.at(-1)!.cumulative).toBeCloseTo(rows.at(-1)!.cumulativeAfterTax);
 for(const row of rows){
  expect(row.investmentCashFlow).toBe(row.cashFlow-row.transferTaxPayment);
  expect(row.afterTaxCashFlow).toBeCloseTo(row.investmentCashFlow-row.rentalIncomeTaxPayment-row.rentalResidentTaxPayment);
 }
});
test('salary changes only the optional personal tax effect, not investment profit or CF',()=>{
 const a=projectCashFlow(defaultProperty,settings,{...defaultProfile,salary:500},true);
 const b=projectCashFlow(defaultProperty,settings,{...defaultProfile,salary:1500},true);
 expect(a.map(r=>r.investmentCashFlow)).toEqual(b.map(r=>r.investmentCashFlow));
 expect(a.map(r=>r.saleProfitInvestment)).toEqual(b.map(r=>r.saleProfitInvestment));
 expect(a[0].beforeTax===b[0].beforeTax).toBe(false);
});
test('monthly default series always include capital gains taxes and TSV matches annual base values',()=>{
 const rows=projectCashFlow(defaultProperty,settings,defaultProfile,true),data=monthlyBreakdown(defaultProperty,rows);
 const baseItems=monthlyExpenseItems.filter(item=>!['incomeTax','residentTax'].includes(item.key));
 const sum=data.reduce((n,m)=>n+m.expenses.saleIncomeTax+m.expenses.saleResidentTax,0);
 expect(sum).toBe(rows.reduce((n,r)=>n+r.saleTaxExpense,0));
 expect(baseItems.some(item=>item.key==='saleIncomeTax')).toBe(true);
 const output=annualProjectionTsv(rows,defaultProperty).split('\n');
 for(let i=0;i<rows.length;i++){
  const cells=output[i+1].split('\t');
  expect(Number(cells[9])).toBe(Math.round(annualCashFlows(defaultProperty,rows)[i].netCashFlow));
  expect(Number(cells[10])).toBe(Math.round(rows[i].cumulativeInvestment));
 }
});
test('break-even sale price and first recovery month both include capital gains tax',()=>{
 const rows=projectCashFlow(defaultProperty,{...settings,horizon:35}),summary=recoverySummary(rows,{...settings,horizon:35});
 if(summary.saleBreakEven)expect(summary.saleBreakEven.saleProfitAfterTransferTax>=-.000001).toBe(true);
 const m=rows[2].months[11],price=m.breakEvenSalePriceAfterTransferTax;
 const profit=(value:number)=>m.cumulative+value-m.saleCosts-m.balance-m.propertyTaxOutstanding-saleTax(defaultProperty,value,m.saleCosts,m.calendarYear,m.month,settings.startYear??2026).total;
 expect(profit(price)>=-.000001).toBe(true);
 if(price>0)expect(profit(price-1)).toBeLessThan(0);
});
