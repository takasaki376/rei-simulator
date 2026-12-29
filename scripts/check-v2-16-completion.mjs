import {referenceAvailableOrExternal, assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-16-2026-12-21.json','utf8'));
assert.equal(manifest.moves.length,28);
for(const x of manifest.moves){assert.ok(!fs.existsSync(x.from),x.from);assertArchiveHash(x.to,x.sha256,x.to);}
assert.ok(referenceAvailableOrExternal(manifest.task));assert.ok(!fs.existsSync(path.join('tasks','v2-svg-align-16-maintenance_new.md')));
const task=fs.readFileSync(manifest.task,'utf8');assert.ok(!/- \[ \] \*\*N0[1-9]/.test(task));
const review=JSON.parse(fs.readFileSync('docs/maintenance16-svg-review-2026-12-21.json','utf8'));assert.equal(review.records.length,28);
for(const r of review.records){assert.equal(r.status,'task-scope-reviewed');assert.ok(referenceAvailableOrExternal(r.file));assert.ok(referenceAvailableOrExternal(r.live));assert.ok(referenceAvailableOrExternal(r.svg));}
const files=fs.readdirSync('doc').filter(f=>f.endsWith('.md')).map(f=>'doc/'+f).concat(fs.readdirSync('doc/old').filter(f=>f.endsWith('.md')).map(f=>'doc/old/'+f),['AGENTS.md','docs/requirements-and-specification.md',manifest.task,'tasks/v2-svg-alignment-index.md','doc/v2-file-organization.md','docs/svg-finish-status.md']);
const relocated=new Map(manifest.moves.map(x=>[path.resolve(x.from),path.resolve(x.to)]));
function missing(file,s,previous=false){const errors=[];for(const m of s.matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){let href=m[1].replace(/^<|>$/g,'');if(/^(?:https?:|mailto:|#)/.test(href))continue;href=decodeURIComponent(href).split(/[?#]/)[0].replace(/:\d+$/,'');const target=path.resolve(path.dirname(file),href);if(!fs.existsSync(previous?(relocated.get(target)??target):target))errors.push(file+' -> '+href);}return errors;}
const baseline=[],current=[];
for(const file of new Set(files)){if(fs.existsSync(file))current.push(...missing(file,fs.readFileSync(file,'utf8')));try{baseline.push(...missing(file,execFileSync('git',['show','HEAD:'+file],{encoding:'utf8',stdio:['ignore','pipe','ignore']}),true));}catch{}}
const newErrors=current.filter(e=>!baseline.includes(e));assert.deepEqual(newErrors,[],'New broken document references');
const r=spawnSync(process.execPath,['scripts/check-current-docs.mjs'],{encoding:'utf8'});
fs.mkdirSync('tmp/maintenance16-alignment',{recursive:true});fs.writeFileSync('tmp/maintenance16-alignment/document-reference-check.json',JSON.stringify({date:'2026-12-21',existingErrors:current,newErrors,fullCheckExitCode:r.status,fullCheckOutput:r.stdout+r.stderr},null,2));
console.log(`PASS 28 SVG hashes/paths and task completion; new broken references 0, existing ${current.length}. Full document check exit ${r.status} (existing references retained).`);
