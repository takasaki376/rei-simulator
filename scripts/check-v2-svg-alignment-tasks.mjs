import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
const receipt=JSON.parse(fs.readFileSync('doc/latest-ui-receipt.json','utf8'));
const all=[];let links=0;
for(const task of index.screens){
 const text=fs.readFileSync(task.file,'utf8');
 assert.ok(text.includes('## 現行仕様と通常SVGの構成'),task.file);
 assert.ok(text.includes('## URLと実装入口'),task.file);
 assert.ok(text.includes('## 実装手順と完了条件'),task.file);
 assert.ok(text.includes('対応不要'),task.file);
 assert.equal([...text.matchAll(/^### S\d+ /gm)].length,task.svgFiles.length,task.file+' state coverage');
 for(const [i,file]of task.svgFiles.entries()){
  const name=file.split('/').at(-1),heading='### S'+String(i+1).padStart(3,'0')+' '+name;
  assert.ok(text.includes(heading),heading);assert.ok(text.includes('(<../'+file+'>)')||text.includes('(../'+file+')'),file);assert.ok(fs.existsSync(file));all.push(file);
 }
 for(const match of text.matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){
  let target=match[1].replace(/^<|>$/g,'');if(/^(?:https?:|mailto:|#)/.test(target))continue;
  target=decodeURIComponent(target).split(/[?#]/)[0];if(!target)continue;
  assert.ok(fs.existsSync(path.resolve(path.dirname(task.file),target)),task.file+' -> '+target);links++;
 }
}
assert.equal(new Set(all).size,all.length,'No duplicate SVG ownership');assert.deepEqual(all.sort(),receipt.files.map(f=>f.file).sort());
assert.ok(fs.readFileSync('scripts/write-v2-svg-alignment-tasks.mjs','utf8').includes('User-editable task exists; do not overwrite'));
console.log(`PASS ${index.screens.length} screen tasks, ${all.length} unique SVG sections, ${links} links and overwrite protection.`);
