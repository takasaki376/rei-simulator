import assert from 'node:assert/strict';
import fs from 'node:fs';
// Screen 48 (new) purchase conditions; not the help screen 48 (/v2/help).
const read=p=>fs.readFileSync(p,'utf8');
const taskPath='tasks/finish/v2-svg-align-48-purchase-conditions_new.md';
assert.ok(fs.existsSync(taskPath),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-48-purchase-conditions_new.md'),'task removed from tasks root');
const task=read(taskPath);
for(const id of ['N01','N02','N03']){
 assert.ok(task.includes('- [x] **'+id+' '),'task checked '+id);
}
assert.ok(task.includes('実施記録'),'task implementation record');
assert.ok(task.includes('ui/finish')&&task.includes('未実施'),'SVG move not done recorded');
assert.ok(task.includes('完全ピクセル一致')&&task.includes('認定していない'),'pixel match not certified');
assert.ok(task.includes('/v2/purchase-conditions'),'identified by URL');
assert.ok(task.includes('../../src/v2/screens/48-purchase-conditions/PurchaseConditions48Page.tsx'),'relative link fixed after move');

const indexMd=read('tasks/v2-svg-alignment-index.md');
const indexJson=JSON.parse(read('tasks/v2-svg-alignment-index.json'));
assert.ok(indexMd.includes('(finish/v2-svg-align-48-purchase-conditions_new.md)'),'index md finish link');
assert.ok(!indexMd.includes('(v2-svg-align-48-purchase-conditions_new.md)'),'index md old link removed');
const entries=JSON.stringify(indexJson);
assert.ok(entries.includes('tasks/finish/v2-svg-align-48-purchase-conditions_new.md'),'index json finish path');
assert.ok(!entries.includes('"tasks/v2-svg-align-48-purchase-conditions_new.md"'),'index json old path removed');

const page=read('src/v2/screens/48-purchase-conditions/PurchaseConditions48Page.tsx');
assert.ok(page.includes('v2-purchase48'),'screen48 purchase class');
assert.ok(page.includes('v2-purchase48-date'),'full-width date wrapper');
assert.ok(page.includes('v2-purchase48-lead'),'lead explanation');
assert.ok(!page.includes('<Note>購入日を登録すると'),'lead not in tinted note');
assert.ok(page.includes('label="購入時の確定金利" numeric grouped'),'rate grouped');
assert.ok(page.includes('label="購入時の初期自己負担合計" numeric grouped'),'cash grouped');
assert.ok(page.indexOf('管理組合の修繕積立金：将来の支払計画')<page.indexOf('管理費・修繕積立金の上昇リスク'),'risk card after period plans');

const css=read('src/v2/common/styles/v2.css');
assert.ok(css.includes('Screen 48 purchase conditions alignment'),'screen48 css block');
assert.ok(css.includes('.v2-purchase48 [data-property-warranty-enrollment]>.form-grid{grid-template-columns:minmax(0,1fr)'),'warranty vertical css');
assert.ok(css.includes('.v2-purchase48{margin-inline:8px}'),'480 margin css');

for(const editor of ['src/ManagementFeePlanEditor.tsx','src/ReserveContributionPlanEditor.tsx']){
 const s=read(editor);
 assert.ok(s.includes("replaceAll(',','')"),editor+' comma input accepted');
 assert.ok(s.includes("toLocaleString('ja-JP'"),editor+' grouped display');
}

const readme=read('doc/README.md');
assert.ok(readme.includes('画面48（新設）購入時の条件'),'doc README record');
assert.ok(readme.includes('ui/finish/` 移動は')&&readme.includes('未実施'),'doc README SVG move not done');

const current=read('doc/current-screen-specification.md');
assert.ok(current.includes('48（新設） `/v2/purchase-conditions`'),'current spec 48 purchase row');
assert.ok(current.includes('旧48 `/v2/help`'),'current spec help row kept separate');

const requirements=read('docs/requirements-and-specification.md');
assert.ok(requirements.includes('## 画面48（新設）：購入時の条件（最終更新：2026-12-27）'),'requirements 48 section');
assert.ok(requirements.includes('対象SVG32件'),'requirements SVG count');
assert.ok(requirements.includes('自動保存され、保存ボタンは置かない'),'requirements autosave');

for(const script of ['scripts/check-v2-48-purchase-conditions-alignment.mjs','scripts/check-v2-48-purchase-conditions-completion.mjs']){
 assert.ok(fs.existsSync(script),'script exists '+script);
}
console.log('PASS screen48 purchase-conditions completion: task finished and checked, index synced, layout/grouped-input implementation, docs updated, SVG move recorded as not done, help screen kept separate.');
