import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-17-2026-12-21.json','utf8'));
assert.equal(manifest.moves.length,24);assert.equal(manifest.retained.length,16);
for(const m of manifest.moves){assert.ok(!fs.existsSync(m.from),m.from);assert.ok(fs.existsSync(m.to),m.to);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(m.to)).digest('hex'),m.sha256);if(m.preservedOriginal)assert.ok(fs.existsSync(m.preservedOriginal));}
for(const m of manifest.retained)assert.ok(fs.existsSync(m.file),m.file);
// Explicit storage-only follow-up: movement does not certify the retained states.
const relocation=JSON.parse(fs.readFileSync('docs/svg-finish-moves-17-2026-12-22.json','utf8'));
assert.equal(relocation.moves.length,16);
assert.equal(fs.readdirSync('ui').filter(n=>/^17-.*\.svg$/.test(n)).length,0);
for(const m of relocation.moves){assert.ok(!fs.existsSync(m.from),m.from);assert.ok(m.to.startsWith('ui/finish/'));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(m.to)).digest('hex'),m.sha256);if(m.preservedOriginal)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(m.preservedOriginal)).digest('hex'),m.preservedOriginalSha256);assert.ok(manifest.retained.some(r=>r.file===m.to));}
assert.ok(fs.existsSync(manifest.task));assert.ok(!fs.existsSync('tasks/v2-svg-align-17-timeline_new.md'));
const text=fs.readFileSync(manifest.task,'utf8');for(let n=1;n<=6;n++)assert.ok(text.includes(`[x] **N0${n}`));for(let n=1;n<=3;n++)assert.ok(text.includes(`[x] **F0${n}`));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
let count=0;for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md'))){const text=fs.readFileSync(file,'utf8');for(const match of text.matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=match[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/(?:17-[^/]+\.svg|v2-svg-align-17-timeline_new\.md)$/.test(link))continue;assert.ok(fs.existsSync(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);count++;}}
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');assert.ok(index.includes('(finish/v2-svg-align-17-timeline_new.md)'));
console.log(`PASS 24 implementation moves + 16 storage-only moves, all hashes and preserved originals, no screen 17 SVGs at ui root, excluded/unverified status retained and ${count} screen 17 links.`);
