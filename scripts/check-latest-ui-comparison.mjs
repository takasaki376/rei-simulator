import {assertArchiveHash,isExternalSvgPath} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const report=JSON.parse(fs.readFileSync('doc/latest-ui-comparison.json','utf8'));
const supplied=fs.readdirSync('ui').filter(file=>file.endsWith('.svg')).map(file=>'ui/'+file).sort();
const latestReceipt=fs.existsSync('doc/latest-ui-receipt.json')?JSON.parse(fs.readFileSync('doc/latest-ui-receipt.json','utf8')):null;
const external=new Set(JSON.parse(fs.readFileSync('docs/external-svg-index.json','utf8')).files);
const resolved=file=>!fs.existsSync(file)&&external.has(file.replace(/^ui\//,'ui/finish/'))?file.replace(/^ui\//,'ui/finish/'):file;
assert.deepEqual((latestReceipt?.files??report.files.filter(file=>!file.originalFile)).map(file=>resolved(file.file)).filter(file=>!isExternalSvgPath(file)).sort(),supplied,'Current unarchived receipt inventory must match top-level files');
for(const file of latestReceipt?.files??[]){
 assertArchiveHash(resolved(file.file),file.sha256,file.file);
}
assert.equal(report.implementationChanged,false);
for(const file of report.files){
 assertArchiveHash(resolved(file.file),file.sha256,file.file);
 assert.ok(file.width>0&&file.height>0,file.file+' dimensions');
}
const routes=new Map(report.files.filter(file=>file.route).map(file=>[file.screen,file.route]));
for(const [screen,route] of routes){
 for(const width of [1440,480]){
  const observations=report.pages.filter(page=>page.screen===screen&&page.width===width);
  assert.equal(observations.length,1,screen+'/'+width);
  assert.equal(observations[0].route,route);
  assert.ok(observations[0].title,screen+' title');
 }
}
const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8'));
assert.deepEqual(manifest.latestComparison.files,report.files);
assert.equal(manifest.latestComparison.implementationApplied,false);
console.log(`PASS ${report.files.length} unchanged SVG references, ${routes.size} routes and ${report.pages.length} viewport observations.`);
