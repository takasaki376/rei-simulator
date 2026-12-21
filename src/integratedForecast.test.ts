import {test,expect} from 'bun:test';
import {integratedForecast,integratedAxes} from './integratedForecast';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';

test('integrated chart reuses actual cumulative CF and each-year-end sale comparison without personal tax effects',()=>{
 const settings={...defaultProjection,horizon:4,saleAfterMonths:18};
 const actual=projectCashFlow(defaultProperty,settings,defaultProfile,true),holding=projectCashFlow(defaultProperty,settings,defaultProfile);
 const data=integratedForecast(actual,holding);
 for(let i=0;i<data.length;i++){
  const point=data[i],row=actual[i];
  expect(point.annualCashFlow).toBe(row.cumulativeInvestment-(actual[i-1]?.cumulativeInvestment??0));
  expect(point.cumulative).toBe(row.cumulativeInvestment);
  expect(point.saleCumulative).toBe(holding[i].saleProfitInvestment);
  expect(point.income).toBe(row.income+row.months.reduce((n,m)=>n+m.vacancyLoss,0));
  expect(point.income+point.actualSaleIncome-point.expenses).toBeCloseTo(point.annualCashFlow,5);
  expect(point.hypotheticalSalePrice).toBe(holding[i].months.at(-1)!.salePrice);
 }
 expect(data[2].income).toBe(0);
 expect(holding[2].income).toBeGreaterThan(0);
 expect(data[2].expenses).toBeGreaterThan(0);
});
test('integrated chart aligns both zero lines and keeps amounts within bounds for signed and empty data',()=>{
 for(const [left,right] of [[[-10,100],[500,-2000]],[[10,100],[20,300]], [[-10,-100],[-20,-500]],[[],[]]] as [number[],number[]][]){
  const axes=integratedAxes(left,right);
  expect(axes.left.y(0)).toBeCloseTo(axes.right.y(0));
  expect(left.every(n=>axes.left.y(n)>=29.999&&axes.left.y(n)<=330.001)).toBe(true);
  expect(right.every(n=>axes.right.y(n)>=29.999&&axes.right.y(n)<=330.001)).toBe(true);
  expect(axes.left.ticks.every(Number.isFinite)).toBe(true);
 }
});
