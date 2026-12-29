import {referenceAvailableOrExternal} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';
const screens=process.argv.slice(2).length?process.argv.slice(2):['02','04','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','32','33','40','41','42','43','44','45','46','47'];let count=0;
for(const screen of screens){
 const archived=[...new Set(fs.readdirSync('docs').filter(f=>/^svg-finish-moves.*\.json$/.test(f)).flatMap(f=>JSON.parse(fs.readFileSync('docs/'+f,'utf8')).moves.filter(m=>m.from.startsWith(`ui/${screen}-`)).map(m=>m.to)))];
 const file=`tasks/v2-svg-recheck-${screen}-states.json`,report=JSON.parse(fs.readFileSync(file,'utf8')),actual=[...fs.readdirSync('ui').filter(n=>n.startsWith(screen+'-')&&n.endsWith('.svg')), ...archived];
 assert.equal(report.completed,false,'Do not call unfinished audit complete');assert.equal(report.records.length,actual.length,screen+' coverage');assert.equal(new Set(report.records.map(r=>r.file)).size,actual.length);
 for(const r of report.records){assert.ok(referenceAvailableOrExternal(r.file),r.file);assert.ok(r.svgDelta&&r.currentObservation,r.file+' explicit observations');assert.notEqual(r.status,'matched','No automatic visual match');if(r.liveImage)assert.ok(referenceAvailableOrExternal(r.liveImage),r.liveImage);if(r.liveDetailImage)assert.ok(referenceAvailableOrExternal(r.liveDetailImage),r.liveDetailImage);}
 for(const suffix of ['baseline.md','states.md']){const current=`tasks/v2-svg-recheck-${screen}-${suffix}`,mdFile=fs.existsSync(current)?current:`tasks/old/v2-svg-recheck-${screen}-${suffix}`,text=fs.readFileSync(mdFile,'utf8');for(const match of text.matchAll(/\]\(([^)]+)\)/g)){const target=match[1];if(/^https?:/.test(target))continue;assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(mdFile),decodeURIComponent(target.split('#')[0]))),mdFile+' -> '+target);}}
 count+=actual.length;
}
console.log(`PASS ${screens.join(', ')}: ${count} SVG records, explicit observations, file links and captured images. Not a visual-agreement or all-states-complete assertion.`);
