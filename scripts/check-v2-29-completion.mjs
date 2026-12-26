import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';
// SVG storage move is recorded separately; implementation evidence remains unchanged.
const task='tasks/finish/v2-svg-align-29-depreciation_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-29-depreciation_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=5;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-29-depreciation_new.md)'));
const page=fs.readFileSync('src/v2/screens/29-depreciation/Depreciation29DataPage.tsx','utf8');
for(const s of ['v2-depreciation29','の物件情報に戻る','v2-depreciation29-toggle','登録済みの年間手入力額（保持中）','numeric grouped','管理規約で修繕積立金の使途や返還の定めを確認してください','入力は自動保存されます。税務上の取扱いは'])assert.ok(page.includes(s),s);
assert.ok(!page.includes('この物件に保存'),'no green save button');
const editor=fs.readFileSync('src/v2/common/forms/ConnectedLandAllocationEditor.tsx','utf8');
for(const s of ['numeric grouped','任意・小数も入力できます。','v2-land-panel-error','安全な整数範囲を超える場合があり','建物割合は読み取り専用の算出結果です。'])assert.ok(editor.includes(s),s);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-29-depreciation_new\.md$/.test(link))continue;assert.ok(fs.existsSync(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/depreciation29-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen29: task/index/implementation references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
