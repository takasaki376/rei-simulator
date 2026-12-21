import {test,expect} from 'bun:test';
import {propertyTaxInstallments,propertyTaxPaymentAt,propertyTaxOutstandingAt} from './periodCosts';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,recoverySummary,calculate} from './calculator';
import {annualStatements,annualCashFlows} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {saleRoi} from './saleRoi';
import {normalizePortfolio,addProperty,updatePropertyProjection} from './portfolio';
import {multiInvestment} from './multiInvestment';
const p={...defaultProperty,down:defaultProperty.price,closing:0,acquisitionTax:0,rate:0,rent:0,buildingRatio:0,depreciation:0,propertyTaxAnnual:120123,costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
test('three regular installments truncate below 100 yen and May is the exact remainder',()=>{
 expect(propertyTaxInstallments(120123)).toEqual({may:30123,june:30000,december:30000,march:30000,total:120123});
 expect(propertyTaxInstallments(399)).toEqual({may:399,june:0,december:0,march:0,total:399});
 expect(propertyTaxInstallments(0).total).toBe(0);
});
test('first assessment pays in May, June, December and the following March, not initial March',()=>{
 const values=Array.from({length:15},(_,i)=>propertyTaxPaymentAt(120123/12,i,1,12));
 expect(values.map((amount,i)=>({amount,month:i+1})).filter(v=>v.amount>0)).toEqual([{amount:30123,month:5},{amount:30000,month:6},{amount:30000,month:12},{amount:30000,month:15}]);
 expect(values.reduce((sum,n)=>sum+n,0)).toBe(120123);
});
test('January sale keeps all current assessment payments and no new assessment is created after sale',()=>{
 const payments=Array.from({length:40},(_,i)=>propertyTaxPaymentAt(120123/12,i,1,13));
 expect(payments.reduce((s,n)=>s+n,0)).toBe(240246);expect(payments[26]).toBe(30000);expect(payments[28]).toBe(0);
 expect(propertyTaxOutstandingAt(120123/12,12,1,13)).toBe(150123);
 expect(propertyTaxOutstandingAt(120123/12,26,1,13)).toBe(0);
});
test('July purchase owes no previous January assessment, but February sale retains the next January assessment',()=>{
 const payments=Array.from({length:24},(_,i)=>propertyTaxPaymentAt(120123/12,i,7,8));
 expect(payments.slice(0,10).reduce((s,n)=>s+n,0)).toBe(0);
 expect(payments[10]).toBe(30123);expect(payments[20]).toBe(30000);expect(payments.reduce((s,n)=>s+n,0)).toBe(120123);
});
test('selected sale profit, ROI and the settled cash balance include unpaid tax once',()=>{
 const settings={...defaultProjection,horizon:3,saleAfterMonths:1};
 const held=projectCashFlow(p,settings),sale=recoverySummary(held,settings).selected;
 const sold=projectCashFlow(p,settings,defaultProfile,true);
 expect(sale.propertyTaxOutstanding).toBe(120123);expect(sale.saleProfitAfterTransferTax).toBeCloseTo(-120123);
 expect(sold.at(-1)!.cumulativeInvestment).toBeCloseTo(sale.saleProfitAfterTransferTax);
 expect(saleRoi(p,sale,0,0).costs.operating).toBe(120123);
 expect(sold.map(r=>r.propertyTaxPayment)).toEqual([90123,30000,0]);
 expect(annualCashFlows(p,sold)[0].nextPropertyTaxPayment).toBe(30000);
});
test('month bars, CF, cash-basis PL and initial annual summary agree on the payment amounts',()=>{
 const settings={...defaultProjection,horizon:3};const rows=projectCashFlow(p,settings),monthly=monthlyBreakdown(p,rows);
 expect(monthly[4].expenses.tax).toBe(30123);expect(monthly[14].expenses.tax).toBe(30000);
 expect(rows[0].afterTaxCashFlow).toBeCloseTo(calculate(p,defaultProfile).annual);
 expect(annualStatements(p,rows[0]).plCosts.tax).toBe(90123);
 for(let i=0;i<rows.length;i++)expect(monthly.slice(i*12,i*12+12).reduce((s,m)=>s+m.expenses.tax,0)).toBe(rows[i].propertyTaxPayment);
});
test('purchase plan settles a root property final-year March installment beyond its registered horizon',()=>{
 let portfolio=normalizePortfolio(null);portfolio.properties[0].facts={...portfolio.properties[0].facts,propertyTaxAnnual:120123};portfolio=addProperty(portfolio,'second',true);
 portfolio=updatePropertyProjection(portfolio,{...defaultProjection,horizon:1,saleAfterMonths:12});
 portfolio={...portfolio,selectedId:portfolio.properties[0].id};portfolio=updatePropertyProjection(portfolio,{...defaultProjection,horizon:1,saleAfterMonths:12});
 const result=multiInvestment(portfolio,defaultProfile,defaultProjection,{forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2026,month:1,initialCash:null},{propertyId:'second',year:2026,month:7,initialCash:null}]});
 expect(result.rows.find(r=>r.calendarYear===2027)!.parts[0].costs.tax).toBe(30000);
 expect(result.components[1].years.get(2026)!.costs.tax).toBe(0);
 expect(result.components[1].years.get(2027)!.costs.tax).toBe(90123);
 expect(result.components[1].years.get(2028)!.costs.tax).toBe(30000);
});
