import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const taskPath='tasks/finish/v2-svg-align-46-history_new.md';
assert.ok(fs.existsSync(taskPath),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-46-history_new.md'),'task removed from tasks root');
const task=read(taskPath);
for(const id of ['N01','N02']){
 assert.ok(task.includes('- [x] **'+id+' '),'task checked '+id);
}
assert.ok(task.includes('実施記録'),'task implementation record');
assert.ok(task.includes('ui/finish')&&task.includes('移動済み'),'SVG move completed recorded');
assert.ok(task.includes('480原本')&&task.includes('未受領'),'480 original not received recorded');
assert.ok(task.includes('完全ピクセル一致')&&task.includes('認定していない'),'pixel match not certified');
assert.ok(task.includes('架空履歴は作らず'),'no fabricated history recorded');

const indexMd=read('tasks/v2-svg-alignment-index.md');
const indexJson=JSON.parse(read('tasks/v2-svg-alignment-index.json'));
assert.ok(indexMd.includes('(finish/v2-svg-align-46-history_new.md)'),'index md finish link');
assert.ok(!indexMd.includes('(v2-svg-align-46-history_new.md)'),'index md old link removed');
const entries=JSON.stringify(indexJson);
assert.ok(entries.includes('tasks/finish/v2-svg-align-46-history_new.md'),'index json finish path');
assert.ok(!entries.includes('"tasks/v2-svg-align-46-history_new.md"'),'index json old path removed');

const page=read('src/v2/screens/46-history/History46DataPage.tsx');
for(const label of ['日時','変更対象・範囲','変更前','変更後','影響・操作'])assert.ok(page.includes(label),'header '+label);
assert.ok(page.includes('記録された変更履歴はありません'),'empty text');
assert.ok(page.includes('未記録'),'unrecorded select');
assert.equal((page.match(/<Button disabled>/g)||[]).length,2,'two disabled buttons');
assert.ok(!page.includes('2026/11/25')&&!page.includes('中野'),'no sample history in page');

const css=read('src/v2/common/styles/v2.css');
assert.ok(css.includes('.v2-history46 .v2-detail-table table{min-width:860px'),'table min width css');
assert.ok(css.includes('.v2-history46{margin-inline:8px}'),'480 margin css');
assert.ok(css.includes('Screen 46 alignment'),'screen46 css block');

const readme=read('doc/README.md');
assert.ok(readme.includes('画面46購入計画の変更履歴'),'doc README record');
assert.ok(readme.includes('svg-finish-moves-45-48-2026-12-29.json'),'doc README SVG relocation ledger');
assert.ok(readme.includes('480原本は未受領'),'doc README 480 original');

const current=read('doc/current-screen-specification.md');
assert.ok(current.includes('46 `/v2/purchase-plan/history`'),'current spec 46 row');
assert.ok(current.includes('履歴記録機能は未実装'),'current spec unimplemented');
assert.ok(current.includes('最低幅860px'),'current spec table width');

const requirements=read('docs/requirements-and-specification.md');
assert.ok(requirements.includes('## 画面46：購入計画の変更履歴（最終更新：2026-12-27）'),'requirements 46 section');
assert.ok(requirements.includes('履歴の保存は追加しない'),'requirements no history saving');
assert.ok(requirements.includes('対象SVG1件'),'requirements SVG count');
assert.ok(requirements.includes('480原本は未受領'),'requirements 480 original');

for(const script of ['scripts/check-v2-46-alignment.mjs','scripts/check-v2-46-completion.mjs','scripts/check-v2-46-empty.mjs']){
 assert.ok(fs.existsSync(script),'script exists '+script);
}
console.log('PASS screen46 completion: task finished and checked, index synced, empty-state implementation, docs updated, SVG relocation recorded; 480 original remains unavailable.');
