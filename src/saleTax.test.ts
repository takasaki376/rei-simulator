import {test,expect} from 'bun:test';
import {saleTax} from './saleTax';
import {defaultProperty,defaultProjection,projectCashFlow} from './calculator';

const p={...defaultProperty,price:1000,buildingRatio:50,depreciationMode:'manual' as const,depreciation:100000,acquisitionYear:2026};
test('sale year January 1 classification, depreciation and both tax rates',()=>{
 const short=saleTax(p,12000000,100000,2031,12,2026);
 const long=saleTax(p,12000000,100000,2032,12,2026);
 expect(short.longTerm).toBe(false);expect(long.longTerm).toBe(true);
 expect(short.accumulatedDepreciation).toBe(600000);
 expect(short.acquisitionCost).toBe(9400000);
 expect(short.taxableGain).toBe(2500000);
 expect(short.total).toBe(990750);
 expect(long.total).toBe(528190);
});
test('sale month prorates depreciation; losses and post-2037 surtax',()=>{
 expect(saleTax(p,10000000,0,2026,6,2026).accumulatedDepreciation).toBe(50000);
 expect(saleTax(p,0,0,2026,6,2026).total).toBe(0);
 expect(saleTax(p,12000000,0,2038,12,2026).reconstructionTax).toBe(0);
});
test('selected sale tax charged once without contaminating rental taxable income',()=>{
 const settings={...defaultProjection,horizon:8,saleAfterMonths:18};
 const rows=projectCashFlow(p,settings);
 const other=projectCashFlow(p,{...settings,saleAfterMonths:96});
 const fee=rows[1].months[5].transferTax.total;
 expect(rows.reduce((s,r)=>s+r.saleTaxExpense,0)).toBe(fee);
 expect(rows[1].afterTaxCashFlow).toBeCloseTo(other[1].afterTaxCashFlow-fee);
 expect(rows[1].propertyIncome).toBe(other[1].propertyIncome);
 expect(rows[2].cumulativeAfterTax).toBeCloseTo(other[2].cumulativeAfterTax-fee);
 expect(rows[1].months[5].saleProfitAfterTransferTax).toBeCloseTo(rows[1].months[5].saleProfit-fee);
});
test('fully depreciated building retains one yen; land is not depreciated',()=>{
 const tax=saleTax({...p,depreciationMode:'none'},10000000,0,2032,12,2026);
 expect(tax.accumulatedDepreciation).toBe(4999999);
 expect(tax.acquisitionCost).toBe(5000001);
});
test('automatic depreciation exhausts basis and sale tax is independent of loan balance',()=>{
 const property={...p,structure:'wood' as const,constructionYear:2000,depreciationMode:'auto' as const};
 const tax=saleTax(property,10000000,0,2032,12,2026);
 expect(tax.acquisitionCost).toBe(5000001);
 expect(saleTax({...property,down:900},10000000,0,2032,12,2026).total).toBe(tax.total);
 const rows=projectCashFlow(property,{...defaultProjection,horizon:1,saleAfterMonths:6});
 expect(rows[0].saleTaxExpense).toBe(rows[0].months[5].transferTax.total);
 expect(rows[0].afterTaxCashFlow).toBeCloseTo(rows[0].cashFlow-rows[0].incomeTaxIncrease-rows[0].residentTaxIncrease-rows[0].saleTaxExpense);
});
