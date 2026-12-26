import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const taskPath='tasks/finish/v2-svg-align-45-contributions_new.md';
assert.ok(fs.existsSync(taskPath),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-45-contributions_new.md'),'task removed from tasks root');
const task=read(taskPath);
for(const id of ['N01','N02','N03','N04','N05','F01','F02']){
 assert.match(task,new RegExp('- \\[x\\] \\*\\*'+id+'\\b'),'task checked '+id);
}
assert.ok(task.includes('実施記録'),'task implementation record');
assert.ok(task.includes('ui/finish')&&task.includes('未実施'),'SVG move not done recorded');
assert.ok(task.includes('完全ピクセル一致')&&task.includes('認定していない'),'pixel match not certified');

const indexMd=read('tasks/v2-svg-alignment-index.md');
const indexJson=JSON.parse(read('tasks/v2-svg-alignment-index.json'));
assert.ok(indexMd.includes('(finish/v2-svg-align-45-contributions_new.md)'),'index md finish link');
assert.ok(!indexMd.includes('(v2-svg-align-45-contributions_new.md)'),'index md old link removed');
const entries=JSON.stringify(indexJson);
assert.ok(entries.includes('tasks/finish/v2-svg-align-45-contributions_new.md'),'index json finish path');
assert.ok(!entries.includes('"tasks/v2-svg-align-45-contributions_new.md"'),'index json old path removed');

const page=read('src/v2/screens/45-contributions/Contributions45Page.tsx');
assert.ok(page.includes('PlanMoneySummary cumulative'),'cumulative summary used');
assert.ok(page.includes('mergeClassifiedLines'),'classified lines merged from common calculation');
assert.ok(page.includes('addMoney'),'money totals summed from common calculation');
assert.ok(page.includes('Excel用コピー'),'Excel copy label');
assert.ok(!page.includes('PDF出力</')&&!page.includes('>PDF'),'no PDF button in page');
assert.ok(page.includes('集計対象なし')||page.includes('集計対象はありません'),'no-target text');
assert.ok(page.includes('算定済み：0円'),'calculated zero text');
assert.ok(page.includes('（閉じています）'),'closed label');
assert.ok(page.includes('data-owner45-table'),'detail tables marked');
assert.ok(page.includes('v2-owner45-output-menu'),'output menu inside plan card markup');

const summary=read('src/v2/screens/04-purchase-plan/PlanMoneySummary.tsx');
assert.ok(summary.includes('cumulative'),'PlanMoneySummary cumulative support');
assert.ok(summary.includes('指定年の1年分ではなく'),'cumulative explanation');

const css=read('src/v2/common/styles/v2.css');
assert.ok(css.includes('.v2-owner45-selected'),'selected band css');
assert.ok(css.includes('margin-inline:8px'),'480 margin css');
assert.ok(css.includes('attr(data-label)'),'480 row card labels css');

const readme=read('doc/README.md');
assert.ok(readme.includes('画面45オーナー拠出内訳'),'doc README record');
assert.ok(readme.includes('tasks/finish/'),'doc README finish');
assert.ok(readme.includes('ui/finish/` 移動は')&&readme.includes('未実施'),'doc README SVG move not done');

const current=read('doc/current-screen-specification.md');
assert.ok(current.includes('45 `/v2/purchase-plan/contributions`'),'current spec 45 row');
assert.ok(current.includes('累計3区分5カード'),'current spec cumulative');
assert.ok(current.includes('PDFは追加しない'),'current spec no PDF');

const requirements=read('docs/requirements-and-specification.md');
assert.ok(requirements.includes('## 画面45：オーナー拠出内訳（最終更新：2026-12-26）'),'requirements 45 section');
assert.ok(requirements.includes('開始年から指定年末までの累計'),'requirements cumulative');
assert.ok(requirements.includes('PDF出力は追加しない'),'requirements no PDF');
assert.ok(requirements.includes('対象SVG38件'),'requirements SVG count');

for(const script of ['scripts/check-v2-45-alignment.mjs','scripts/check-v2-45-completion.mjs','scripts/check-v2-45-revision.mjs','scripts/check-v2-45-accordions.mjs']){
 assert.ok(fs.existsSync(script),'script exists '+script);
}
console.log('PASS screen45 completion: task finished and checked, index synced, cumulative summary/Excel-only implementation, docs updated, SVG move recorded as not done.');
