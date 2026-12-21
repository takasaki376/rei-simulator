import {test,expect} from 'bun:test';
import {simulateNisa,nisaComparison} from './nisaComparison';
import {defaultProperty,defaultProjection,projectCashFlow,initialCash} from './calculator';
import {normalizePortfolio,addProperty,updatePropertyProjection,propertyProjection} from './portfolio';

test('NISA plots profit excluding principal and compounds initial eligible investment at the effective annual rate',()=>{
 const nisa=simulateNisa(1000000,Array(12).fill(0),6);
 expect(nisa.profit).toBeCloseTo(60000);
 expect(nisa.principal).toBe(1000000);expect(nisa.value).toBeCloseTo(1060000);
 expect(simulateNisa(1000000,Array(12).fill(0),-10).profit).toBeCloseTo(-100000);
});
test('annual growth and accumulation caps queue initial funds as zero-return cash',()=>{
 const nisa=simulateNisa(5000000,Array(24).fill(0),0);
 expect(nisa.months[11].invested).toBe(3600000);
 expect(nisa.months[11].cash).toBe(1400000);
 expect(nisa.months[23].invested).toBe(5000000);
 expect(nisa.profit).toBe(0);
});
test('combined lifetime principal and growth limits apply without limiting market gains',()=>{
 const nisa=simulateNisa(20000000,Array(240).fill(100000),5);
 expect(nisa.invested).toBe(18000000);
 expect(nisa.months.at(-1)!.growthPrincipal<=12000000).toBe(true);
 expect(nisa.principal).toBe(44000000);expect(nisa.cash).toBe(26000000);
 expect(nisa.balance).toBeGreaterThan(nisa.invested);
 for(let year=0;year<20;year++){
  const previous=year?nisa.months[year*12-1].invested:0;
  expect(nisa.months[year*12+11].invested-previous<=3600000).toBe(true);
 }
});
test('only deficits after repair saving add contributions; positive monthly cash does not',()=>{
 const p={...defaultProperty,price:100,down:100,closing:0,rent:10000,vacancy:0,
  costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
 const settings={...defaultProjection,horizon:2,nisaReturn:0};
 const positive=nisaComparison(p,settings,projectCashFlow(p,settings));
 expect(positive.years[1].principal).toBe(initialCash(p));
 const repair={...p,repairEvents:[{id:'roof',name:'屋根',year:2026,month:12,amount:360000}]};
 const result=nisaComparison(repair,settings,projectCashFlow(repair,settings));
 expect(result.years[0].firstContribution).toBe(20000);
 expect(result.years[0].principal).toBe(initialCash(p)+240000);
 expect(result.years[1].principal).toBe(initialCash(p)+240000);
 expect(result.years[1].profit).toBe(0);
});
test('selected month and year-end points use their own holding period without sale proceeds entering NISA',()=>{
 const p={...defaultProperty,price:100,down:100,closing:0,rent:10000,vacancy:0,
  costs:{management:0,reserve:0,agency:0,tax:0,insurance:0,other:0}};
 const settings={...defaultProjection,horizon:2,saleAfterMonths:6,nisaReturn:6,salePriceRatio:300};
 const result=nisaComparison(p,settings,projectCashFlow(p,settings));
 expect(result.selectedMonths).toBe(6);
 expect(result.selected.principal).toBe(initialCash(p));
 expect(result.selected.profit).toBeCloseTo(initialCash(p)*(Math.sqrt(1.06)-1));
 expect(result.years[0].profit).toBeCloseTo(initialCash(p)*.06);
});
test('NISA return is shared, persists and cannot leak into individual property conditions',()=>{
 let portfolio=addProperty(normalizePortfolio(null,defaultProperty,2026,defaultProjection),'second');
 portfolio=updatePropertyProjection(portfolio,{...defaultProjection,nisaReturn:5,managementInflation:3,reserveInflation:4,horizon:20});
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(saved.nisaReturn).toBe(5);
 expect(saved.inflation!.managementInflation).toBe(3);
 for(const entry of saved.properties){
  expect(entry.projection!.nisaReturn).toBe(undefined);
  expect(propertyProjection(saved,entry,defaultProjection).nisaReturn).toBe(5);
 }
 expect(saved.properties[1].projection!.horizon).toBe(20);
});
