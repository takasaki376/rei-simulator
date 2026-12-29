import {referenceAvailableOrExternal, assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-18-2026-12-22.json','utf8')),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(manifest.moves.filter(m=>m.kind==='implemented-and-reviewed').length,22);assert.equal(manifest.moves.filter(m=>m.kind==='storage-only-old-version').length,2);assert.equal(manifest.retained.length,11);
for(const m of manifest.moves){assert.ok(!fs.existsSync(m.from),m.from);assert.ok(m.to.startsWith('ui/finish/'));assertArchiveHash(m.to,m.sha256);if(m.preservedOriginal)assertArchiveHash(m.preservedOriginal,m.preservedOriginalSha256);}
for(const r of manifest.retained)assert.ok(referenceAvailableOrExternal(r.file),r.file);assert.equal(fs.readdirSync('ui').filter(n=>/^18-.*\.svg$/.test(n)).length,0);
assert.ok(referenceAvailableOrExternal(manifest.task));assert.ok(!fs.existsSync('tasks/v2-svg-align-18-annual_new.md'));const task=fs.readFileSync(manifest.task,'utf8');for(let i=1;i<=5;i++)assert.ok(task.includes(`[x] **N0${i}`));for(let i=1;i<=3;i++)assert.ok(task.includes(`[x] **F0${i}`));assert.ok(task.includes('保管移動'));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/(?:18-[^/]+\.svg|v2-svg-align-18-annual_new\.md)$/.test(link))continue;assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-18-annual_new.md)'));
console.log(`PASS 22 reviewed + 2 user-requested old-version moves, hashes and preserved originals, 11 retained states, task completion and ${links} screen18 links.`);
