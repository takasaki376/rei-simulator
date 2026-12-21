import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {simulate} from './reference/mansion-simulate.mjs';
const modules=createTypeScriptModules(),{simulateMansion,mansionAreaBand,mansionRatioAt}=await modules.load('mansionExit');
const model=JSON.parse(fs.readFileSync('src/data/mansion/app-model.json','utf8')),fixture=JSON.parse(fs.readFileSync('scripts/fixtures/mansion-excel.json','utf8'));
assert.equal(model.modelVersion,fixture.modelVersion);assert.equal(model.sourceCoverage,fixture.sourceCoverage);assert.equal(Object.keys(model.profiles).length,fixture.verifiedCurveCount);
let compared=0;
const close=(a,b)=>assert.ok(Math.abs(a-b)<=1e-11*Math.max(1,Math.abs(b)),`${a} != ${b}`);
for(const row of fixture.rows){const r=simulateMansion(model,{...fixture.input,years:row.years});assert.equal(r.status,'ok');for(const key of ['price','referenceLow','referenceHigh','declineAmount'])assert.equal(Math.round(r[key]),Math.round(row[key]),`Excel ${key}, years=${row.years}`);for(const key of ['ageFactor','marketFactor','retention','averageAnnualDecline','nearbyStart','nearbyEnd'])close(r[key],row[key]);compared++;}
const areaByGroup={'20㎡未満':19.9,'20–24㎡':20,'25–29㎡':25,'30–39㎡':30,'40㎡以上':40};
for(const key of Object.keys(model.profiles)){
 const [region,group,walk]=key.split('|');
 for(const [age,years] of [[0,0],[20,20],[20,50]])for(const scenario of ['標準','楽観','悲観']){
  const input={region,purchasePrice:30000000,age,area:areaByGroup[group]??25,walkMinutes:walk===model.walkGroups[0]?10:walk===model.walkGroups[1]?11:null,years,scenario,cohort:['全体','1R・1K'].includes(group)?group:'面積帯'};
  const expected=simulate(model,input),actual=simulateMansion(model,input);assert.equal(actual.status,expected.status,key);
  if(actual.status==='ok'){for(const field of ['price','ageFactor','marketFactor','retention','referenceLow','referenceHigh'])close(actual[field],expected[field]);assert.equal(actual.support,expected.support);assert.equal(Math.round(actual.price),Math.round(expected.price));}compared++;
 }
}
const base={region:'東京23区内',purchasePrice:30000000,age:20,area:25,walkMinutes:7,years:20};
for(const patch of [{marketMode:'需給感度',demandElasticity:1},{marketMode:'需給感度'},{years:50,marketMode:'需給感度',demandElasticity:1},{region:'和光市'},{marketGrowth:-.1},{marketGrowth:-1},{walkMinutes:10},{walkMinutes:11},{walkMinutes:20},{walkMinutes:21},{area:19.999,cohort:'面積帯'},{area:20,cohort:'面積帯'},{area:24.999,cohort:'面積帯'},{area:25,cohort:'面積帯'},{area:29.999,cohort:'面積帯'},{area:30,cohort:'面積帯'},{area:39.999,cohort:'面積帯'},{area:40,cohort:'面積帯'}]){
 const input={...base,...patch},a=simulateMansion(model,input),e=simulate(model,input);assert.equal(a.status,e.status);if(a.status==='ok')assert.equal(Math.round(a.price),Math.round(e.price));compared++;
}
assert.equal(mansionAreaBand(20),'20–24㎡');assert.equal(mansionAreaBand(25),'25–29㎡');assert.equal(mansionAreaBand(30),'30–39㎡');assert.equal(mansionAreaBand(40),'40㎡以上');
assert.equal(mansionRatioAt({'2020':1,'2030':4},2025),2);
const fractional=simulateMansion(model,{...base,years:20.5});assert.equal(fractional.status,'ok');assert.equal(fractional.saleAge,40.5);
const provenance=JSON.parse(fs.readFileSync('src/data/mansion/provenance.json','utf8'));assert.equal(crypto.createHash('sha256').update(fs.readFileSync('src/data/mansion/app-model.json')).digest('hex'),provenance.appModelSha256);
console.log(`Mansion model checks passed: ${compared} reference/Excel cases; Excel prices and bounds match in yen, 288 curves validated at fixture extraction, source model checksum unchanged.`);
