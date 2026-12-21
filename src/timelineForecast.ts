import {cashFlowLedger} from './cashFlowLedger';
import type {Property} from './calculator';
import {initialCash} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {integratedForecast} from './integratedForecast';
import {monthlyBreakdown} from './monthlyBreakdown';
export type TimelinePoint={label:string;year:number;month:number;cf:number;income:number;expenses:number;cumulative:number;sale:number;price:number;breakEven:number};
// Comparison is a projection adapter: never recalculate a hypothetical sale in a view.
export function timelineSaleCandidates(holding:AnnualProjectionRow[],from:number,to:number){
 const points=new Map(integratedForecast(holding,holding).map(p=>[p.year,p]));
 return holding.filter(r=>r.calendarYear>=from&&r.calendarYear<=to&&((r.calendarYear-from)%5===0||r.calendarYear===to)).flatMap(r=>{
  const month=r.months.at(-1),point=points.get(r.calendarYear);
  return month&&point?[{year:r.calendarYear,balance:month.balance,cumulative:point.cumulative,net:month.saleNetAfterTransferTax,profit:month.saleProfitAfterTransferTax}]:[];
 });
}
// Display adapters only; all tax, payment and sale amounts come from shared projections.
export function timelineForecast(property:Property,rows:AnnualProjectionRow[],holding:AnnualProjectionRow[]){
 const years:TimelinePoint[]=integratedForecast(rows,holding).map((p,i)=>({label:String(p.year),year:p.year,month:12,cf:p.annualCashFlow,income:p.income,expenses:p.expenses,cumulative:p.cumulative,sale:p.saleCumulative??NaN,price:p.hypotheticalSalePrice??NaN,breakEven:holding[i]?.months.at(-1)?.breakEvenSalePriceAfterTransferTax??NaN}));
 const actualByYear=new Map(rows.map(r=>[r.calendarYear,r])),holdingByYear=new Map(holding.map(r=>[r.calendarYear,r]));const ledger=cashFlowLedger(property,rows);
 const months:TimelinePoint[]=monthlyBreakdown(property,rows).map((p,index)=>{const cash=ledger[index],row=actualByYear.get(p.year)!,held=holdingByYear.get(p.year)?.months.find(m=>m.month===p.month),sale=!!row.saleIncome&&p.month===row.saleCalendarMonth,expenses=p.income+cash.saleIncome-cash.total,cf=cash.total,cumulative=cash.cumulative;return {label:`${p.year}-${String(p.month).padStart(2,'0')}`,year:p.year,month:p.month,cf,income:p.income,expenses,cumulative,sale:held?.saleProfitAfterTransferTax??NaN,price:held?.salePrice??NaN,breakEven:held?.breakEvenSalePriceAfterTransferTax??NaN};});
 return {years,months};
}
