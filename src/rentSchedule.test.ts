import {test,expect} from 'bun:test';
import {scheduledRent,rentPeriodsFor,rentPeriodErrors,type RentPeriod} from './rentSchedule';
import {defaultProjection,defaultProperty,defaultProfile,projectCashFlow,normalizeProjection,ratePeriodErrors} from './calculator';
import {normalizePortfolio,addProperty,updatePropertyProjection,propertyProjection,compareProperties} from './portfolio';
import {loanSaleTable,applyLoanSaleScenario} from './loanSaleTable';
import {monthlyBreakdown} from './monthlyBreakdown';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
import {selectForecast,propertyForecasts} from './portfolio';

const periods:RentPeriod[]=[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:null,mode:'percent',value:1}];
const settings={...defaultProjection,horizon:8,startYear:2026,rentPeriods:periods};

test('unlimited growth can stop at zero, double or triple the original rent',()=>{
 for(const [capPercent,expected] of [[0,100000],[100,200000],[200,300000]]){
  const s={...settings,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:100,capEnabled:true,capPercent}]};
  expect(scheduledRent(100000,2050,s)).toBe(expected);
 }
});

test('percentage and amount reviews clamp their final increase instead of overshooting',()=>{
 for(const mode of ['percent','amount'] as const){
  const s={...settings,rentPeriods:[{startYear:2026,endYear:null,mode,value:mode==='amount'?3000:3,capEnabled:true,capPercent:5}]};
  expect(scheduledRent(100000,2028,s)).toBe(103000);
  expect(scheduledRent(100000,2030,s)).toBe(105000);
  expect(scheduledRent(100000,2040,s)).toBe(105000);
 }
});

test('a cap is relative to the original registered rent across multiple periods',()=>{
 const s={...settings,rentPeriods:[{startYear:2026,endYear:2029,mode:'amount' as const,value:10000},{startYear:2030,endYear:null,mode:'amount' as const,value:10000,capEnabled:true,capPercent:20}]};
 expect(scheduledRent(100000,2028,s)).toBe(110000);
 expect(scheduledRent(100000,2032,s)).toBe(120000);
});

test('disabled caps and finite periods preserve the previous rental calculation',()=>{
 const period={startYear:2026,endYear:null,mode:'percent' as const,value:10,capEnabled:false,capPercent:0};
 expect(scheduledRent(100000,2030,{...settings,rentPeriods:[period]})).toBeCloseTo(121000);
 expect(scheduledRent(100000,2030,{...settings,rentPeriods:[{...period,capEnabled:true,endYear:2030}]})).toBeCloseTo(121000);
});

test('caps do not force a reduction after earlier growth, and negative reviews still apply',()=>{
 const earlier={startYear:2026,endYear:2029,mode:'percent' as const,value:20};
 const final={startYear:2030,endYear:null,mode:'percent' as const,value:5,capEnabled:true,capPercent:0};
 expect(scheduledRent(100000,2032,{...settings,rentPeriods:[earlier,final]})).toBe(120000);
 expect(scheduledRent(100000,2030,{...settings,rentPeriods:[earlier,{...final,value:-5}]})).toBe(114000);
});

test('enabled upper limits validate zero, 200 percent, missing, negative and non-finite values',()=>{
 const p={startYear:2026,endYear:null,mode:'percent' as const,value:3,capEnabled:true,capPercent:200};
 expect(rentPeriodErrors({rentPeriods:[p]})).toEqual([]);
 expect(rentPeriodErrors({rentPeriods:[{...p,capPercent:0}]})).toEqual([]);
 for(const capPercent of [-1,NaN,Infinity,undefined])expect(rentPeriodErrors({rentPeriods:[{...p,capPercent}]}).length>0).toBe(true);
});

test('limits persist separately for optimistic and pessimistic forecasts and property copies',()=>{
 const s={...settings,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:3,capEnabled:true,capPercent:100}]};
 let p=updatePropertyProjection(normalizePortfolio(null),s);
 p=selectForecast(p,'pessimistic',settings);
 p=updatePropertyProjection(p,{...s,rentPeriods:[{...s.rentPeriods[0],capPercent:0}]});
 p=normalizePortfolio(JSON.parse(JSON.stringify(p)));
 const values=propertyForecasts(p,p.properties[0],settings);
 expect(values.optimistic.rentPeriods![0].capPercent).toBe(100);expect(values.pessimistic.rentPeriods![0].capPercent).toBe(0);
 expect(addProperty(p,'cap-copy',true).properties[1].forecasts).toEqual(p.properties[0].forecasts);
});

test('the same capped rent drives monthly and annual cash, PL, BS, taxes, sale profits, NISA and PDF',()=>{
 const property={...defaultProperty,rent:100000,costs:{...defaultProperty.costs,other:50000}};
 const s={...settings,horizon:12,saleAfterMonths:144,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:3,capEnabled:true,capPercent:0}]};
 const portfolio=normalizePortfolio(null,property,2026,s);
 const capped=calculatePropertyReport({portfolio,profile:defaultProfile,projection:s},portfolio.selectedId);
 const freeSettings={...s,rentPeriods:[{...s.rentPeriods[0],capEnabled:false}]};
 const freePortfolio=updatePropertyProjection(portfolio,freeSettings,s);
 const free=calculatePropertyReport({portfolio:freePortfolio,profile:defaultProfile,projection:s},portfolio.selectedId);
 expect(capped.rows[8].rent).toBe(100000);expect(capped.monthly[96].income).toBe(100000);
 expect(capped.rows[8].propertyIncome).toBeLessThan(free.rows[8].propertyIncome);
 expect(capped.statements[8].assets).toBeLessThan(free.statements[8].assets);
 expect(capped.recovery.selected.saleProfitAfterTransferTax).toBeLessThan(free.recovery.selected.saleProfitAfterTransferTax);
 expect(capped.loans.sales[143].cells[0].profit).toBeLessThan(free.loans.sales[143].cells[0].profit);
 expect(capped.nisa.selected.principal).toBeGreaterThan(free.nisa.selected.principal);
 const html=renderPropertyReport(capped,{scope:'selected',annualDetails:false,monthlyDetails:false},'date');
 expect(html.includes('上昇上限')).toBe(true);expect(html.includes('基準＋0%')).toBe(true);expect(html.includes('月額 100,000 円')).toBe(true);
});
test('negative rent percentages compound at biennial reviews, survive saving and switch to growth later',()=>{
 const s={...settings,rentPeriods:[{startYear:2026,endYear:2029,mode:'percent' as const,value:-3},{startYear:2030,endYear:null,mode:'percent' as const,value:1}]};
 const rows=projectCashFlow({...defaultProperty,rent:100000},s);
 expect(rows[2].rent).toBeCloseTo(97000);expect(rows[4].rent).toBeCloseTo(97970);
 const portfolio=updatePropertyProjection(normalizePortfolio(null),s);
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(propertyProjection(restored,restored.properties[0],defaultProjection).rentPeriods![0].value).toBe(-3);
 expect(normalizeProjection({...defaultProjection,rentGrowth:-3}).rentGrowth).toBe(-3);
});
test('minus 100 percent reaches zero without negative rent and rates below it are rejected',()=>{
 const s={...settings,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:-100}]};
 expect(rentPeriodErrors(s)).toEqual([]);
 expect(projectCashFlow({...defaultProperty,rent:100000},s)[4].rent).toBe(0);
 expect(rentPeriodErrors({...s,rentPeriods:[{...s.rentPeriods[0],value:-100.1}]}).length>0).toBe(true);
 expect(rentPeriodErrors({...s,rentPeriods:[{...s.rentPeriods[0],mode:'amount',value:-1}]}).length>0).toBe(true);
});
test('two-year rent reviews apply the period containing the review year and compound from current rent',()=>{
 const rows=projectCashFlow({...defaultProperty,rent:100000},settings);
 expect(rows.map(r=>Math.round(r.rent))).toEqual([100000,100000,103000,103000,104030,104030,105070,105070]);
 const graph=monthlyBreakdown({...defaultProperty,rent:100000},rows);
 expect(graph[23].income).toBeCloseTo(100000);
 expect(graph[24].income).toBeCloseTo(103000);
 expect(graph[48].income).toBeCloseTo(104030);
});
test('period switches never reset the biennial review date and schedule gaps freeze rent',()=>{
 const s={...settings,rentPeriods:[{startYear:2026,endYear:2028,mode:'percent' as const,value:3},{startYear:2029,endYear:2030,mode:'amount' as const,value:3000}]};
 expect(scheduledRent(100000,2029,s)).toBe(103000);
 expect(scheduledRent(100000,2030,s)).toBe(106000);
 expect(scheduledRent(100000,2040,s)).toBe(106000);
 expect(scheduledRent(100000,2040,{...s,rentPeriods:[]})).toBe(100000);
});
test('legacy amount and percent settings are represented by one period without financial migration',()=>{
 for(const mode of ['percent','amount'] as const){
  const legacy={...defaultProjection,rentGrowth:3,rentGrowthMode:mode,rentGrowthAmount:3000};
  const explicit={...legacy,rentPeriods:rentPeriodsFor(legacy)};
  expect(projectCashFlow(defaultProperty,explicit).map(r=>r.rent)).toEqual(projectCashFlow(defaultProperty,legacy).map(r=>r.rent));
 }
 expect(scheduledRent(100000,2030,{...settings,rentPeriods:[]})).toBe(100000);
});
test('overlap and invalid schedules are blocked, while persisted editable errors retain other settings',()=>{
 const bad={...settings,saleCosts:25,rentPeriods:[...periods,{startYear:2028,endYear:2030,mode:'percent' as const,value:2}]};
 expect(rentPeriodErrors(bad).length>0).toBe(true);
 expect(ratePeriodErrors(bad).length>0).toBe(true);
 const restored=normalizeProjection(JSON.parse(JSON.stringify(bad)));
 expect(restored.saleCosts).toBe(25);expect(restored.rentPeriods).toEqual(bad.rentPeriods);
 let failed=false;try{projectCashFlow(defaultProperty,bad);}catch{failed=true;}expect(failed).toBe(true);
 expect(rentPeriodErrors({rentPeriods:[{startYear:2029,endYear:2028,mode:'percent',value:1}]}).length>0).toBe(true);
});
test('rent periods persist per property, clone independently and drive all comparisons',()=>{
 let portfolio=addProperty(normalizePortfolio(null),'schedule');portfolio=updatePropertyProjection(portfolio,settings);
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(propertyProjection(restored,restored.properties[0],defaultProjection).rentPeriods).toBe(undefined);
 expect(propertyProjection(restored,restored.properties[1],defaultProjection).rentPeriods).toEqual(periods);
 const copy=addProperty(restored,'copy',true);
 copy.properties[2].projection!.rentPeriods![0].value=9;
 expect(restored.properties[1].projection!.rentPeriods![0].value).toBe(3);
 const comparison=compareProperties(restored,defaultProfile,defaultProjection);
 const table=loanSaleTable(comparison[1].property,comparison[1].projection);
 const applied=applyLoanSaleScenario(comparison[1].projection,60,100);
 expect(applied.rentPeriods).toEqual(periods);
 const rows=projectCashFlow(comparison[1].property,applied);
 expect(table.sales[59].cells.find(c=>c.ratio===100)!.net).toBeCloseTo(rows[4].months[11].saleNetAfterTransferTax);
 const baseline=projectCashFlow(defaultProperty,{...settings,rentPeriods:[],rentGrowth:0});
 expect(baseline[6].rent).toBe(defaultProperty.rent);
});
