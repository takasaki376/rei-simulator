import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';
// SVG storage move is recorded separately; implementation evidence remains unchanged.
const task='tasks/finish/v2-svg-align-27-tax-effects_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-27-tax-effects_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=6;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-27-tax-effects_new.md)'));
const page=fs.readFileSync('src/v2/screens/27-tax-effects/TaxEffects27Page.tsx','utf8');
for(const s of ['v2-tax27-full','v2-tax27-compare-frame','v2-tax27-plain-details','minimumFractionDigits:1','strong={label===\'合計\'}'])assert.ok(page.includes(s),s);
assert.ok(!page.includes('maximumFractionDigits:4'));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-27-tax-effects_new\.md$/.test(link))continue;assert.ok(fs.existsSync(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/tax27-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen27: task/index/implementation references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
