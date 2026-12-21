import {describe,test,expect} from 'bun:test';
import {defaultProjection,defaultProfile} from './calculator';
import {normalizePortfolio,propertyForecasts,propertyProjection,selectForecast,updatePropertyProjection,addProperty} from './portfolio';
import {forecastYearRange} from './forecasts';
import {calculatePropertyReport,validateReport} from './reportData';
import {renderForecastReports} from './reportHtml';

describe('optimistic and pessimistic forecasts',()=>{
 const legacy={...defaultProjection,horizon:4,saleAfterMonths:36,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:3}],ratePeriods:[]};
 const initial=()=>normalizePortfolio(null,undefined,2026,legacy);
 test('legacy inputs seed both forecasts without assigning arbitrary optimistic assumptions',()=>{
  const p=initial(),values=propertyForecasts(p,p.properties[0],legacy);
  expect(values.optimistic).toEqual(values.pessimistic);expect(values.optimistic.rentPeriods?.[0].value).toBe(3);
 });
 test('first edit leaves the other forecast and the fallback unchanged',()=>{
  let p=normalizePortfolio(null);p=updatePropertyProjection(p,{...legacy,rentGrowth:8},legacy);
  const values=propertyForecasts(p,p.properties[0],legacy);
  expect(values.optimistic.rentGrowth).toBe(8);expect(values.pessimistic.rentGrowth).toBe(legacy.rentGrowth);
 });
 test('switching, saving, reloading, and cloning preserve two independent forecasts',()=>{
  let p=initial();p=selectForecast(p,'pessimistic',legacy);
  p=updatePropertyProjection(p,{...propertyProjection(p,p.properties[0],legacy),salePriceRatio:75,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-3}]},legacy);
  p=normalizePortfolio(JSON.parse(JSON.stringify(p)));
  expect(propertyProjection(p,p.properties[0],legacy).salePriceRatio).toBe(75);
  expect(propertyForecasts(p,p.properties[0],legacy).optimistic.salePriceRatio).toBe(legacy.salePriceRatio??100);
  const copy=addProperty(p,'forecast-copy',true);expect(copy.properties[1].forecasts).toEqual(p.properties[0].forecasts);
  p=selectForecast(p,'optimistic',legacy);expect(propertyProjection(p,p.properties[0],legacy).rentPeriods?.[0].value).toBe(3);
 });
 test('inflation and NISA remain shared across both forecasts and properties',()=>{
  let p=initial();p=addProperty(p,'second');
  p=updatePropertyProjection(p,{...legacy,managementInflation:2,reserveInflation:4,nisaReturn:5},legacy);
  for(const entry of p.properties)for(const value of Object.values(propertyForecasts(p,entry,legacy))){expect(value.managementInflation).toBe(2);expect(value.reserveInflation).toBe(4);expect(value.nisaReturn).toBe(5);}
  expect(p.properties[1].forecasts?.optimistic.managementInflation).toBe(undefined);
 });
 test('different rent and rate assumptions reach annual, monthly, loan and PDF calculations',()=>{
  let p=selectForecast(initial(),'pessimistic',legacy);
  p=updatePropertyProjection(p,{...legacy,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-3}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:.5}],salePriceRatio:75},legacy);
  const input={portfolio:p,profile:defaultProfile,projection:legacy};
  const good=calculatePropertyReport(input,p.selectedId,'optimistic'),bad=calculatePropertyReport(input,p.selectedId,'pessimistic');
  expect(good.rows[2].income).toBeGreaterThan(bad.rows[2].income);
  expect(good.monthly[24].income).toBeGreaterThan(bad.monthly[24].income);
  expect(good.loans.sales[24].repayment.interest).toBeLessThan(bad.loans.sales[24].repayment.interest);
  expect(good.recovery.selected.saleProfitAfterTransferTax).toBeGreaterThan(bad.recovery.selected.saleProfitAfterTransferTax);
  const html=renderForecastReports([good,bad],{scope:'selected',annualDetails:false,monthlyDetails:false},'date');
  expect(html.split('class="report-section cover"').length-1).toBe(1);
  expect(html.split('シミュレーションの前提：入力条件').length-1).toBe(2);
  expect(html.includes('data-forecast="optimistic"')).toBe(true);expect(html.includes('data-forecast="pessimistic"')).toBe(true);
  expect(html.indexOf('悲観的予測')<html.indexOf('シミュレーション結果：収支')).toBe(true);
  expect(html.includes('NaN')).toBe(false);
 });
 test('a bad inactive forecast blocks PDF export with its forecast name',()=>{
  let p=selectForecast(initial(),'pessimistic',legacy);
  p=updatePropertyProjection(p,{...legacy,ratePeriods:[{startYear:2026,endYear:2030,intervalMonths:6,step:.25},{startYear:2028,endYear:null,intervalMonths:12,step:.5}]},legacy);
  p=selectForecast(p,'optimistic',legacy);let message='';
  try{validateReport({portfolio:p,profile:defaultProfile,projection:legacy},{scope:'selected',annualDetails:true,monthlyDetails:true});}catch(e){message=String(e);}
  expect(message.includes('悲観的予測')).toBe(true);
 });
 test('graph years align by calendar year when start dates and horizons differ',()=>{
  const range=forecastYearRange([[{calendarYear:2026},{calendarYear:2030}],[{calendarYear:2028},{calendarYear:2035}]]);
  expect(range.x(2026)).toBe(65);expect(range.x(2035)).toBe(685);expect(range.x(2028)).toBe(65+2/9*620);
 });
});

