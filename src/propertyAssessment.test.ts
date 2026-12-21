import {test,expect} from 'bun:test';
import {assessProperty,assessmentChecks,costDrivers,fundingForecast,normalizeAssessment,type PropertyAssessment} from './propertyAssessment';
import {defaultProperty,defaultProfile,calculate} from './calculator';
import {normalizePortfolio,updatePortfolio,addProperty} from './portfolio';

const full=():PropertyAssessment=>({lifecycle:'existing',checks:Object.fromEntries(assessmentChecks.map(c=>[c.id,{status:'good'}])),drivers:Object.fromEntries(costDrivers.map(([id])=>[id,{presence:'no',budgeted:false}])),funding:{basis:'building',startYear:2026,years:30,balance:10000000,annualContribution:1200000,increase:0,costInflation:0,complete:true,works:[{id:'roof',name:'屋根外壁',year:2040,month:1,amount:8000000},{id:'second',name:'屋根外壁２回目',year:2055,month:1,amount:8000000}]}});
test('unrecorded assessments are ungraded; unknowns do not inflate the score',()=>{
 expect(assessProperty(undefined).score).toBe(null);
 expect(assessProperty({checks:{plan:{status:'good'}}}).score).toBe(1);
 expect(assessProperty({checks:{plan:{status:'good'}}}).coverage).toBe(10);
 expect(assessProperty(full()).score).toBe(10);expect(assessProperty(full()).coverage).toBe(100);
});
test('partial ratings earn half points and exclusions require reasons',()=>{
 const a=full();a.checks!.plan={status:'partial'};expect(assessProperty(a).score).toBe(9.5);
 a.checks!.plan={status:'na'};expect(assessProperty(a).score).toBe(9);expect(assessProperty(a).excluded).toBe(0);
 a.checks!.plan={status:'na',note:'対象外の根拠'};expect(assessProperty(a).score).toBe(10);expect(assessProperty(a).excluded).toBe(1);
});
test('new construction can start at zero and uses future funding instead of historical balances',()=>{
 const a=full();a.lifecycle='new';a.funding!.balance=0;
 expect(assessProperty(a).score).toBe(10);expect(fundingForecast(a)!.shortage).toBe(null);
 a.funding!.works=[{id:'early',name:'初回修繕',year:2026,month:2,amount:300000}];
 expect(fundingForecast(a)!.shortage).toBe('2026年2月');expect(fundingForecast(a)!.min).toBe(-100000);
 expect(assessProperty(a).score).toBe(8);expect(assessProperty(a).coverage).toBe(100);
});
test('future works, inflation and monthly contribution timing affect sufficiency',()=>{
 const a=full();a.funding={...a.funding!,years:2,balance:0,annualContribution:1200,increase:10,costInflation:10,works:[{id:'w',name:'工事',year:2027,month:1,amount:1300}]};
 const f=fundingForecast(a)!;expect(f.rows[1].contribution).toBeCloseTo(1320);expect(f.rows[1].paid).toBeCloseTo(1430);expect(f.shortage).toBe('2027年1月');expect(f.rows[1].balance).toBeCloseTo(1090);
});
test('empty, incomplete, missing-cash and out-of-range plans cannot earn funding points',()=>{
 for(const patch of [{complete:false},{works:[]},{balance:undefined},{annualContribution:undefined},{works:[{id:'late',name:'工事',year:2060,month:1,amount:100}]}]){
  const a=full();Object.assign(a.funding!,patch);expect(assessProperty(a).score).toBe(8);expect(assessProperty(a).coverage).toBe(80);
 }
});
test('cost drivers earn proportional credit only after every presence is confirmed',()=>{
 const a=full();a.drivers!.planting={presence:'yes',budgeted:false};a.drivers!.lift={presence:'yes',budgeted:true};
 expect(assessProperty(a).score).toBe(9.5);
 a.drivers!.parking={presence:'unknown',budgeted:false};expect(assessProperty(a).score).toBe(9);expect(assessProperty(a).coverage).toBe(90);
});
test('documents and amenities never silently turn legal and rental risk into scored approvals',()=>{
 const a=full();a.documents={inspection:'notIssued'};a.amenities={bathToilet:'no'};a.risks={hazard:{status:'issue'}};
 expect(assessProperty(a).score).toBe(10);
});
test('malformed assessment fields are sanitized without losing financial facts',()=>{
 let p=normalizePortfolio(null);p=updatePortfolio(p,'price',1234);
 const bad={...p,properties:p.properties.map(e=>({...e,facts:{...e.facts,assessment:{checks:{plan:{status:'bad'}},funding:{years:Infinity},notes:25}}}))};
 const restored=normalizePortfolio(bad);expect(restored.properties[0].facts.price).toBe(1234);expect(restored.properties[0].facts.assessment).toEqual({checks:{}});
 expect(normalizeAssessment(null)).toBe(undefined);
});
test('records persist independently, duplicate deeply, and do not alter financial outputs',()=>{
 let p=normalizePortfolio(null);p=updatePortfolio(p,'assessment',full());p=addProperty(p,'second');
 expect(p.properties[1].facts.assessment).toBe(undefined);
 p={...p,selectedId:p.properties[0].id};p=addProperty(p,'copy',true);
 p.properties[2].facts.assessment!.checks!.plan.status='issue';expect(p.properties[0].facts.assessment!.checks!.plan.status).toBe('good');
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(p)));expect(saved.properties[2].facts.assessment!.checks!.plan.status).toBe('issue');
 expect(calculate({...defaultProperty,assessment:full()},defaultProfile)).toEqual(calculate(defaultProperty,defaultProfile));
});
