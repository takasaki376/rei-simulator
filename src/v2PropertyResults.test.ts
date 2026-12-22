import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {normalizePortfolio} from './portfolio';
import {calculateV2PropertyResults} from './v2PropertyResults';
test('screen01 uses shared rounded income, acquisition tax years and sold snapshots without changing stored data',()=>{
 const projection={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:30};
 const portfolio=normalizePortfolio(null,{...defaultProperty,rent:107500,acquisitionYear:2027},2026,projection);portfolio.finance.vacancy=1.5;
 const data={portfolio,profile:defaultProfile,projection},before=JSON.stringify(data),value=calculateV2PropertyResults(data),r=value.result!;
 expect(value.error).toBe('');expect(r.current.effectiveRent).toBe(105887);
 expect(r.taxes.map(t=>t.year)).toEqual([2027,2028]);
 expect(r.sold).toEqual(projectCashFlow(r.property,r.settings,data.profile,true));
 expect(r.sale.elapsedMonths).toBe(30);expect(JSON.stringify(data)).toBe(before);
 expect(calculateV2PropertyResults(data,true).result).toBe(null);
 const invalidSaved=structuredClone(data);(invalidSaved.portfolio.properties[0] as any).selectedForecast='standard';expect(calculateV2PropertyResults(invalidSaved).result).toBe(null);
});
