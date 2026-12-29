import {referenceAvailableOrExternal, assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-26-41-storage-2026-12-26.json','utf8'));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(manifest.moves.length,107);
assert.deepEqual(manifest.counts,{'26':6,'27':2,'28':36,'29':27,'30':2,'32':13,'33':16,'40':4,'41':1});
assert.equal(new Set(manifest.moves.map(m=>m.to)).size,107);
for(const m of manifest.moves){assert.ok(!fs.existsSync(m.from),m.from);assert.ok(m.to.startsWith('ui/finish/'));assertArchiveHash(m.to,m.sha256);assert.equal(m.kind,'storage-only-user-requested');if(m.preservedOriginal)assertArchiveHash(m.preservedOriginal,m.preservedOriginalSha256);}
assert.equal(manifest.moves.filter(m=>m.preservedOriginal).length,35);
assert.equal(manifest.previouslyArchived.length,99);for(const f of manifest.previouslyArchived)assertArchiveHash(f.file,f.sha256);
assert.equal(fs.readdirSync('ui').filter(n=>/^(2[6-9]|3[0-9]|4[01])[- 　].*\.svg$/.test(n)).length,0);
const tasks=fs.readdirSync('tasks/finish');for(const screen of Object.keys(manifest.counts)){const task=tasks.find(n=>n.startsWith('v2-svg-align-'+screen+'-')&&n.endsWith('_new.md'));assert.ok(task,screen);assert.ok(fs.readFileSync('tasks/finish/'+task,'utf8').includes('追加指定によるSVG保管移動'));}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/(?:^|\/)(?:2[6-9]|3[0-9]|4[01])-[^/]+\.svg$/.test(link))continue;assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
console.log(`PASS screens26-41: 107 moves/hashes, 35 colliding originals and all 99 prior SVGs preserved, no remaining target SVGs, 9 task records and ${links} links. Storage only; no new visual-agreement assertion.`);
