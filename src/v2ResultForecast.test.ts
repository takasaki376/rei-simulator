import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {normalizePortfolio,propertyForecasts,withSharedFinance} from './portfolio';
import {calculateV2PropertyResults} from './v2PropertyResults';
import {annual18Data} from './annual18Data';
import {monthly19Data} from './monthly19Data';
import {export47Copy} from './v2Export47';

test('V2 standard freezes risks and reviews, keeps confirmed schedules, and never changes V1 forecasts',()=>{
 const projection={...defaultProjection,startYear:2026,horizon:6,saleAfterMonths:48,rentGrowth:10,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:1}],managementInflation:10,reserveInflation:15};
 const portfolio=normalizePortfolio(null,{...defaultProperty,rent:100000,costs:{...defaultProperty.costs,management:10000,reserve:5000},managementFeePlan:{enabled:true,periods:[{id:'confirmed',startMonth:'2028-01',endMonth:null,monthlyAmount:12000}]}},2026,projection);
 const entry=portfolio.properties[0];entry.forecasts={optimistic:{...projection,rentGrowth:5},pessimistic:{...projection,rentGrowth:-5}};
 const data={portfolio,profile:defaultProfile,projection},before=JSON.stringify(data),v1=propertyForecasts(portfolio,entry,projection);
 const original=projectCashFlow(withSharedFinance(entry.facts,portfolio.finance,undefined,2026,portfolio.repairTargets),v1.optimistic,defaultProfile,true);
 const standard=calculateV2PropertyResults(data,false,'standard').result!,optimistic=calculateV2PropertyResults(data,false,'optimistic').result!,pessimistic=calculateV2PropertyResults(data,false,'pessimistic').result!;
 expect(standard.key).toBe('standard');expect(standard.holding[3].rateMin).toBe(standard.property.rate);expect(standard.holding[3].rateMax).toBe(standard.property.rate);
 expect(standard.holding[3].months.reduce((n,m)=>n+m.grossRent,0)).toBe(1200000);expect(standard.holding[3].months.reduce((n,m)=>n+m.vacancyLoss,0)).toBe(0);
 expect(standard.holding[3].managementIncreaseRisk).toBe(0);expect(standard.holding[3].reserveIncreaseRisk).toBe(0);
 expect(standard.property.managementFeePlan).toEqual(entry.facts.managementFeePlan);
 expect(optimistic.sold).toEqual(original);expect(optimistic.holding[3].months[0].grossRent).toBeGreaterThan(pessimistic.holding[3].months[0].grossRent);
 expect(JSON.stringify(data)).toBe(before);expect(propertyForecasts(portfolio,entry,projection)).toEqual(v1);
 // Same data object, separate forecast cache entries: no stale optimistic snapshot.
 expect(calculateV2PropertyResults(data,false,'standard').result).toBe(standard);
 expect(calculateV2PropertyResults(data,true,'standard').result).toBe(null);
 const annual=annual18Data(standard.property,standard.sold),monthly=monthly19Data(standard.property,standard.sold);
 for(const row of annual)expect(row.cf).toBeCloseTo(monthly.filter(m=>m.year===row.year).reduce((n,m)=>n+m.budgetCf,0),5);
 const text=export47Copy(data,entry.id,'standard',true);expect(text.includes('\t標準\n年次一覧')).toBe(true);expect(text.includes('NaN')).toBe(false);
 expect(JSON.stringify(data)).toBe(before);
});
