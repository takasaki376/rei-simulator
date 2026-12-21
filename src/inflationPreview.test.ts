import {test,expect} from 'bun:test';
import {inflationPreview} from './inflationPreview';
import {defaultProperty,defaultProjection,projectCashFlow} from './calculator';

const property={...defaultProperty,costs:{...defaultProperty.costs,management:10000,reserve:20000}};
const periods=[{startYear:2026,endYear:2035,managementEveryYears:5,managementRate:10,reserveEveryYears:10,reserveRate:20},{startYear:2036,endYear:null,managementEveryYears:5,managementRate:20,reserveEveryYears:5,reserveRate:10}];
const settings={...defaultProjection,startYear:2026,horizon:20,inflationPeriods:periods};
test('inflation preview uses the simulation amounts and separate review intervals',()=>{
 const s={...settings,inflationPeriods:[{...periods[0],endYear:null}]},preview=inflationPreview(property,s,0),actual=projectCashFlow(property,s);
 expect(preview.rows.map(r=>r.year)).toEqual([2026,2031,2036,2041]);
 preview.rows.forEach(r=>{expect(r.management).toBeCloseTo(actual[r.year-2026].monthlyOperatingCosts.management);expect(r.reserve).toBeCloseTo(actual[r.year-2026].monthlyOperatingCosts.reserve);});
 expect(preview.rows[1].management).toBeCloseTo(11000);expect(preview.rows[1].reserve).toBe(20000);expect(preview.rows[2].reserve).toBeCloseTo(24000);
});
test('a later period inherits earlier increases and exposes before and after amounts',()=>{
 const r=inflationPreview(property,settings,1).rows[0];expect(r.year).toBe(2036);expect(r.managementBefore).toBeCloseTo(11000);expect(r.management).toBeCloseTo(13200);expect(r.reserve).toBeCloseTo(22000);
});
test('the same shared schedule shows amounts belonging to the selected property',()=>{
 const a=inflationPreview(property,settings,0),b=inflationPreview({...property,costs:{...property.costs,management:30000,reserve:40000}},settings,0);
 expect(b.rows[1].management).toBeCloseTo(a.rows[1].management*3);expect(b.rows[1].reserve).toBeCloseTo(a.rows[1].reserve*2);
});
test('legacy annual rates preserve compounding and do not require editing to preview',()=>{
 const s={...defaultProjection,startYear:2026,horizon:3,managementInflation:3,reserveInflation:5};const before=JSON.stringify(s),r=inflationPreview(property,s,0);
 expect(r.rows.map(y=>y.year)).toEqual([2026,2027,2028]);expect(r.rows[2].management).toBeCloseTo(10609);expect(JSON.stringify(s)).toBe(before);
});
test('invalid, outside-period and pre-start schedules handle empty results without changing costs',()=>{
 expect(inflationPreview(property,{...settings,inflationPeriods:[{...periods[1],startYear:2200}]},0).rows.length).toBe(0);
 expect(inflationPreview(property,{...settings,inflationPeriods:[{...periods[0],managementEveryYears:0}]},0).errors.length).toBeGreaterThan(0);
 const r=inflationPreview(property,{...settings,startYear:2030},0).rows[0];expect(r.initial).toBe(true);expect(r.management).toBe(10000);expect(r.reserve).toBe(20000);
});
