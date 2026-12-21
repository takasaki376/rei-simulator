import {test,expect} from 'bun:test';
import {defaultProjection} from './calculator';
import {schedulePreview} from './schedulePreview';

test('rent preview applies biennial amount changes',()=>{
 const s={...defaultProjection,startYear:2026,horizon:6,rentPeriods:[{startYear:2026,endYear:2030,mode:'amount' as const,value:5000}]};
 expect(schedulePreview('rent',0,100000,s).rows.map(r=>[r.year,r.after])).toEqual([[2026,100000],[2028,105000],[2030,110000]]);
});
test('later rent periods inherit earlier changes and enforce the ceiling',()=>{
 const s={...defaultProjection,startYear:2026,horizon:9,rentPeriods:[{startYear:2026,endYear:2029,mode:'amount' as const,value:5000},{startYear:2030,endYear:null,mode:'percent' as const,value:10,capEnabled:true,capPercent:10}]};
 expect(schedulePreview('rent',1,100000,s).rows.map(r=>Math.round(r.after))).toEqual([110000,110000,110000]);
});
test('rates show actual July and January application dates with inherited values',()=>{
 const s={...defaultProjection,startYear:2026,horizon:3,ratePeriods:[{startYear:2026,endYear:2027,intervalMonths:6,step:.1},{startYear:2028,endYear:null,intervalMonths:12,step:.3}]};
 expect(schedulePreview('rate',0,1,s).rows.map(r=>[r.year,r.month,r.after])).toEqual([[2026,1,1],[2026,7,1.1],[2027,1,1.2],[2027,7,1.3]]);
 expect(schedulePreview('rate',1,1,s).rows.map(r=>r.after)).toEqual([1.6]);
});
test('outside ranges are empty and invalid overlaps return errors',()=>{
 const s={...defaultProjection,startYear:2026,horizon:2,rentPeriods:[{startYear:2030,endYear:null,mode:'percent' as const,value:-3}]};
 expect(schedulePreview('rent',0,100000,s).rows).toEqual([]);
 expect(schedulePreview('rent',0,100000,{...s,rentPeriods:[...s.rentPeriods,...s.rentPeriods]}).errors.length).toBeGreaterThan(0);
});
