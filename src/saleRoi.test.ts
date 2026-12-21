import {test,expect} from 'bun:test';
import {saleRoi} from './saleRoi';
import {defaultProperty,defaultProjection,projectCashFlow,recoverySummary} from './calculator';

test('ROI uses purchase, acquisition costs, all operating costs, interest and sale costs once',()=>{
 const p={...defaultProperty,closing:100,acquisitionTax:20};
 const settings={...defaultProjection,horizon:3,saleAfterMonths:18,salePriceRatio:120,saleCosts:40};
 const rows=projectCashFlow(p,settings),sale=recoverySummary(rows,settings).selected;
 const costs=rows.flatMap(r=>r.months).slice(0,18).reduce((sum,m)=>sum+m.operatingPayment,0);
 const interest=rows.flatMap(r=>r.months).slice(0,18).reduce((sum,m)=>sum+m.loanInterest,0);
 const result=saleRoi(p,sale,costs,interest);
 expect(result.investment).toBe(p.price*10000+1200000+costs+sale.propertyTaxOutstanding+interest+400000+sale.transferTax.total);
 const income=rows[0].income+rows[1].income/2;
 expect(result.profit).toBeCloseTo(income+sale.salePrice-result.investment);
 expect(result.roi!).toBeCloseTo(result.profit/result.investment*100);
});
test('principal is not added again for cash purchase or fully financed purchase',()=>{
 for(const down of [0,defaultProperty.price]){
  const p={...defaultProperty,down,rate:0};
  const settings={...defaultProjection,horizon:2,saleAfterMonths:13};
  const rows=projectCashFlow(p,settings),sale=recoverySummary(rows,settings).selected;
  const costs=rows.flatMap(r=>r.months).slice(0,13).reduce((sum,m)=>sum+m.operatingPayment,0);
  const result=saleRoi(p,sale,costs,0);
  expect(result.costs.purchase).toBe(defaultProperty.price*10000);
  expect(result.profit).toBeCloseTo(rows[0].income+rows[1].income/12+sale.salePrice-result.investment);
 }
});
test('negative profit gives negative ROI and zero investment avoids division by zero',()=>{
 const settings={...defaultProjection,horizon:1,salePriceRatio:0};
 const rows=projectCashFlow(defaultProperty,settings),sale=recoverySummary(rows,settings).selected;
 expect(saleRoi(defaultProperty,sale,rows[0].costs,rows[0].interest).roi!).toBeLessThan(0);
 expect(saleRoi({...defaultProperty,price:0,closing:0,acquisitionTax:0},{...sale,propertyTaxOutstanding:0,saleCosts:0,transferTax:{...sale.transferTax,total:0}},0,0).roi).toBe(null);
});
