import {test,expect} from 'bun:test';
import {inflatedCost,inflationPeriodErrors,type InflationPeriod} from './costInflation';
import {defaultProperty,defaultProfile,defaultProjection,projectCashFlow,normalizeProjection} from './calculator';
import {normalizePortfolio,addProperty,updatePropertyProjection,propertyForecasts} from './portfolio';
import {annualStatements} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {multiInvestment} from './multiInvestment';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
const period:InflationPeriod={startYear:2026,endYear:null,managementEveryYears:5,managementRate:10,reserveEveryYears:10,reserveRate:20};
const settings={...defaultProjection,startYear:2026,horizon:20,inflationPeriods:[period]};
const property={...defaultProperty,costs:{management:10000,reserve:20000,agency:0,other:0,tax:0,insurance:0}};
test('five and ten year intervals compound only at their respective review years',()=>{
 expect(inflatedCost(10000,'management',2030,2026,settings)).toBe(10000);
 expect(inflatedCost(10000,'management',2031,2026,settings)).toBeCloseTo(11000);
 expect(inflatedCost(10000,'management',2036,2026,settings)).toBeCloseTo(12100);
 expect(inflatedCost(20000,'reserve',2035,2026,settings)).toBe(20000);
 expect(inflatedCost(20000,'reserve',2036,2026,settings)).toBe(24000);
});
test('new period starts a new review cadence and gaps retain the preceding amount',()=>{
 const s={...settings,inflationPeriods:[{...period,endYear:2035},{...period,startYear:2036,endYear:2040,managementRate:50,managementEveryYears:10}]};
 expect(inflatedCost(10000,'management',2035,2026,s)).toBeCloseTo(11000);
 expect(inflatedCost(10000,'management',2036,2026,s)).toBeCloseTo(16500);
 expect(inflatedCost(10000,'management',2045,2026,s)).toBeCloseTo(16500);
});
test('empty schedule freezes costs and legacy annual calculations remain exactly unchanged',()=>{
 expect(inflatedCost(10000,'management',2040,2026,{...settings,inflationPeriods:[]})).toBe(10000);
 expect(inflatedCost(10000,'management',2040,2026,{...defaultProjection,managementInflation:3})).toBe(10000*Math.pow(1.03,14));
});
test('invalid periods and overlaps are rejected',()=>{
 expect(inflationPeriodErrors([{...period,managementEveryYears:0}]).length).toBeGreaterThan(0);
 expect(inflationPeriodErrors([period,period]).length).toBeGreaterThan(0);
 expect(inflationPeriodErrors([{...period,reserveRate:101}]).length).toBeGreaterThan(0);
 expect(normalizeProjection(settings).inflationPeriods).toEqual([period]);
});
test('effective costs agree across CF, PL and monthly bars and stop after sale',()=>{
 const rows=projectCashFlow(property,{...settings,saleAfterMonths:73},defaultProfile,true),row=rows[5];
 expect(row.monthlyOperatingCosts.management).toBeCloseTo(11000);
 expect(annualStatements(property,row).plCosts.management).toBeCloseTo(132000);
 const expenses=monthlyBreakdown(property,rows)[60].expenses;
 expect(expenses.management).toBe(10000);
 expect(expenses.management+expenses.managementIncreaseRisk).toBeCloseTo(11000);
 expect(rows[7].costs).toBe(0);
});
test('schedule remains global across properties and both forecasts after save and reload',()=>{
 let portfolio=addProperty(normalizePortfolio(null),'second');portfolio=updatePropertyProjection(portfolio,settings);
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(saved.inflation!.inflationPeriods).toEqual([period]);
 for(const entry of saved.properties){const forecasts=propertyForecasts(saved,entry,defaultProjection);expect(forecasts.optimistic.inflationPeriods).toEqual([period]);expect(forecasts.pessimistic.inflationPeriods).toEqual([period]);expect(entry.projection?.inflationPeriods).toBe(undefined);}
});
test('a later purchase keeps its initial cost then follows the common calendar review',()=>{
 let portfolio=normalizePortfolio(null);portfolio.properties[0].facts.costs=property.costs;portfolio=addProperty(portfolio,'second',true);portfolio=updatePropertyProjection(portfolio,settings);
 const result=multiInvestment(portfolio,defaultProfile,settings,{forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2026,month:1,initialCash:null},{propertyId:'second',year:2030,month:7,initialCash:null}]});
 expect(result.rows.find(r=>r.calendarYear===2030)!.parts[1].costs.management).toBe(60000);
 expect(result.rows.find(r=>r.calendarYear===2031)!.parts[1].costs.management).toBeCloseTo(132000);
});
test('PDF reports the schedule instead of labeling period-based inflation as annual',()=>{
 const portfolio=updatePropertyProjection(normalizePortfolio(null),settings);
 const r=calculatePropertyReport({portfolio,profile:defaultProfile,projection:settings},portfolio.selectedId);
 const html=renderPropertyReport(r,{scope:'selected',annualDetails:false,monthlyDetails:false},'2026/11/21');
 expect(html.includes('管理費の間隔（年）')).toBe(true);expect(html.includes('期間別スケジュールを適用')).toBe(true);expect(html.includes('undefined')).toBe(false);
});
