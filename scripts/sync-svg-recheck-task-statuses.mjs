// Update audit status lines and add viewport evidence. Never regenerate user checkboxes.
import fs from 'node:fs';
const files=fs.readdirSync('tasks').filter(n=>/^v2-svg-recheck-\d+-states\.json$/.test(n));
let changed=0;
for(const name of files){
 const screen=name.match(/recheck-(\d+)/)[1],report=JSON.parse(fs.readFileSync('tasks/'+name,'utf8'));
 const task=fs.readdirSync('tasks').find(n=>n.startsWith('v2-svg-align-'+screen+'-')&&n.endsWith('.md'));
 if(!task)continue;
 const path='tasks/'+task,original=fs.readFileSync(path,'utf8');
 const next=original.replace(/(### R\d+ ([^\r\n]+)\r?\n)([\s\S]*?)(?=\r?\n### R\d+ |$)/g,(whole,header,svg,body)=>{
  const r=report.records.find(r=>r.file.split('/').at(-1)===svg.trim());if(!r)return whole;
  let updated=body.replace(/^- 確認段階：[^\r\n]+/m,`- 確認段階：${r.status==='additional-verification-required'?'追加検証が残る':'差分を記録。一致とは判定していない'}。撮影：${r.captureStatus}。`);
  if(r.liveDetailImage&&!updated.includes(r.liveDetailImage))updated=updated.replace(/(- 実画面の取得画像：[^\r\n]+)/,`$1\n- 表を画面内に表示した画像：[固定見出し・可視列](../${r.liveDetailImage})。`);
  return header+updated;
 });
 if(next!==original){fs.writeFileSync(path,next);changed++;}
}
console.log(`Updated audit status lines in ${changed} tasks; user checkboxes preserved.`);
