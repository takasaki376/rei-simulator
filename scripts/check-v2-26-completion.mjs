import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';
// SVG storage move is recorded separately; implementation evidence remains unchanged.
const task='tasks/finish/v2-svg-align-26-operating-basis_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-26-operating-basis_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=4;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-26-operating-basis_new.md)'));
const page=fs.readFileSync('src/v2/screens/26-operating-basis/OperatingBasis26DataPage.tsx','utf8');
for(const s of ['MoneyClassificationPanel','hideMoney','毎月の収支の３区分','シミュレーション増減（未確定）','内部積立は支払いとは別の資金確保','保存済みの入力条件に基づく概算です'])assert.ok(page.includes(s),s);
assert.ok(!page.includes('計算・実データ保存は未接続'));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-26-operating-basis_new\.md$/.test(link))continue;assert.ok(fs.existsSync(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/operating26-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen26: task/index/implementation references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
