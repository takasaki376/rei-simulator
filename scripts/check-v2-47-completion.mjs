import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const taskPath='tasks/finish/v2-svg-align-47-export_new.md';
assert.ok(fs.existsSync(taskPath),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-47-export_new.md'),'task removed from tasks root');
const task=read(taskPath);
for(const id of ['N01','N02','N03','N04']){
 assert.ok(task.includes('- [x] **'+id+' '),'task checked '+id);
}
assert.ok(task.includes('実施記録'),'task implementation record');
assert.ok(task.includes('ui/finish')&&task.includes('移動済み'),'SVG move completed recorded');
assert.ok(task.includes('480原本')&&task.includes('未受領'),'480 original not received recorded');
assert.ok(task.includes('完全ピクセル一致')&&task.includes('認定していない'),'pixel match not certified');
assert.ok(task.includes('全期間を維持'),'full period recorded');
assert.ok(task.includes('カンマなし'),'comma-less yen recorded');

const indexMd=read('tasks/v2-svg-alignment-index.md');
const indexJson=JSON.parse(read('tasks/v2-svg-alignment-index.json'));
assert.ok(indexMd.includes('(finish/v2-svg-align-47-export_new.md)'),'index md finish link');
assert.ok(!indexMd.includes('(v2-svg-align-47-export_new.md)'),'index md old link removed');
const entries=JSON.stringify(indexJson);
assert.ok(entries.includes('tasks/finish/v2-svg-align-47-export_new.md'),'index json finish path');
assert.ok(!entries.includes('"tasks/v2-svg-align-47-export_new.md"'),'index json old path removed');

const page=read('src/v2/screens/47-export/Export47Page.tsx');
assert.ok(page.includes('コピーしました。全期間の明細をコピーしました。'),'copy done wording');
assert.ok(page.includes('v2-export47-message'),'copy done band');
assert.ok(page.includes('CumulativeChart'),'paper chart component');
assert.ok(page.includes('cumulativeInvestment'),'chart from calculated series');
assert.ok(page.includes('各点は年末時点'),'chart point explanation');
assert.ok(page.includes('PDFプレビュー（サマリー）'),'preview title without fixed pages');
assert.ok(!page.includes('1〜3ページ'),'page count not fixed');
assert.ok(page.includes('各年のBS/PL/CFのすべてを収録する'),'BS/PL/CF all kept');
assert.ok(page.includes('保存済みの入力条件に基づく概算です'),'footer disclaimer');
assert.ok(page.includes('円数値・カンマなし'),'footer copy scope');
assert.ok(page.includes('preview?<Footer/>'),'preview footer kept');

const css=read('src/v2/common/styles/v2.css');
assert.ok(css.includes('Screen 47 alignment'),'screen47 css block');
assert.ok(css.includes('.v2-export47{margin-inline:8px}'),'480 margin css');

const readme=read('doc/README.md');
assert.ok(readme.includes('画面47 Excelコピー・PDF出力'),'doc README record');
assert.ok(readme.includes('svg-finish-moves-45-48-2026-12-29.json'),'doc README SVG relocation ledger');
assert.ok(readme.includes('480原本は未受領'),'doc README 480 original');

const current=read('doc/current-screen-specification.md');
assert.ok(current.includes('47 `/v2/export`'),'current spec 47 row');
assert.ok(current.includes('コピーしました'),'current spec copy done');
assert.ok(current.includes('ページ数は固定しない'),'current spec page count');

const requirements=read('docs/requirements-and-specification.md');
assert.ok(requirements.includes('## 画面47：Excelコピー・PDF出力（最終更新：2026-12-27）'),'requirements 47 section');
assert.ok(requirements.includes('出力期間は現行の全期間を維持'),'requirements full period');
assert.ok(requirements.includes('対象SVG1件'),'requirements SVG count');
assert.ok(requirements.includes('480原本は未受領'),'requirements 480 original');

for(const script of ['scripts/check-v2-47-alignment.mjs','scripts/check-v2-47-completion.mjs','scripts/check-v2-47.mjs']){
 assert.ok(fs.existsSync(script),'script exists '+script);
}
console.log('PASS screen47 completion: task finished and checked, index synced, copy band/chart/footer implementation, docs updated, SVG relocation recorded; 480 original remains unavailable.');
