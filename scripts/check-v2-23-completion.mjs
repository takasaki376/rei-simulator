import {referenceAvailableOrExternal, assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import path from 'node:path';
// SVG ui/finish moves are intentionally not done in this sparse checkout;
// this check covers the task record and document links only.
const task='tasks/finish/v2-svg-align-23-income-details_new.md';
assert.ok(referenceAvailableOrExternal(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-23-income-details_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=4;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('追加指定によるSVG保管移動'));
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-23-income-details_new.md)'));
assert.ok(fs.readFileSync('src/v2/screens/23-income-details/Income23Page.tsx','utf8').includes('MoneyClassificationPanel'));
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-23-storage-2026-12-26.json','utf8')),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(manifest.moves.length,6);for(const m of manifest.moves){assert.ok(!fs.existsSync(m.from));assert.ok(m.to.startsWith('ui/finish/'));assertArchiveHash(m.to,m.sha256);assert.equal(m.kind,'storage-only-user-requested');if(m.preservedOriginal)assertArchiveHash(m.preservedOriginal,m.preservedOriginalSha256);}
assert.equal(manifest.previouslyArchived.length,2);for(const f of manifest.previouslyArchived)assertArchiveHash(f.file,f.sha256);
assert.equal(fs.readdirSync('ui').filter(n=>/^23-.*\.svg$/.test(n)).length,0);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/(?:23-[^/]+\.svg|v2-svg-align-23-income-details_new\.md)$/.test(link))continue;assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/income23-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen23: 6 storage-only SVG moves/hashes, 2 prior archives preserved, no remaining ui files, task/index/implementation references, '+links+' document links. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
