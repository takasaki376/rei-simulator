import {test,expect} from 'bun:test';
import {saleCcr} from './saleCcr';
import {defaultProperty,defaultProjection,projectCashFlow,recoverySummary,initialCash} from './calculator';
const rows=projectCashFlow(defaultProperty,defaultProjection);
const sale={...recoverySummary(rows,defaultProjection).selected,propertyTaxOutstanding:0};

test('CCR includes initial cash, successive cash top-ups and an uncovered sale shortfall',()=>{
 const p={...defaultProperty,down:100,closing:20,acquisitionTax:5};
 const result=saleCcr(p,{...sale,saleNetAfterTransferTax:-5000,saleProfitAfterTransferTax:100000,cashFlow:-10000},[-10000,20000,-15000,-10000]);
 expect(result.initial).toBe(1250000);expect(result.holdingContribution).toBe(15000);
 expect(result.saleContribution).toBe(5000);expect(result.investment).toBe(1270000);
 expect(result.ccr!).toBeCloseTo(-10000/1270000*100);
});
test('retained rent surplus funds later repayments and sale costs without counting as self-investment',()=>{
 const result=saleCcr(defaultProperty,{...sale,saleNetAfterTransferTax:-8000},[50000,-30000,-10000]);
 expect(result.holdingContribution).toBe(0);expect(result.saleContribution).toBe(0);
 expect(result.investment).toBe(initialCash(defaultProperty));
});
test('borrowed principal is excluded and zero self-investment is not divided by zero',()=>{
 const p={...defaultProperty,down:0,closing:0,acquisitionTax:0};
 const result=saleCcr(p,{...sale,saleNetAfterTransferTax:1000000},[1000,1000]);
 expect(result.investment).toBe(0);expect(result.ccr).toBe(null);
});
test('CCR uses the selected sale-month operating cash flow rather than total sale profit',()=>{
 const p={...defaultProperty,rent:0};
 const settings={...defaultProjection,horizon:3,saleAfterMonths:18};
 const projection=projectCashFlow(p,settings),selected=recoverySummary(projection,settings).selected;
 const flows=projection.flatMap(row=>row.months).slice(0,18).map(m=>m.cashFlow);
 const result=saleCcr(p,selected,flows);
 expect(result.monthlyCashFlow).toBe(selected.cashFlow);
 expect(result.holdingContribution).toBeCloseTo(-flows.reduce((sum,v)=>sum+v,0));
 expect(result.ccr!).toBeLessThan(0);
});
test('positive sale profit cannot conceal a negative monthly CCR',()=>{
 const result=saleCcr(defaultProperty,{...sale,cashFlow:-20000,saleProfitAfterTransferTax:9000000},[-20000]);
 expect(result.monthlyCashFlow).toBe(-20000);
 expect(result.ccr!).toBeLessThan(0);
 const positive=saleCcr(defaultProperty,{...sale,cashFlow:10000,saleProfitAfterTransferTax:-9000000},[10000]);
 expect(positive.ccr!).toBeGreaterThan(0);
});
