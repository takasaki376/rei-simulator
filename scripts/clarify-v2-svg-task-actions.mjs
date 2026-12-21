import fs from 'node:fs';import assert from 'node:assert/strict';
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
const receipt=JSON.parse(fs.readFileSync('doc/latest-ui-receipt.json','utf8'));
const review=JSON.parse(fs.readFileSync('doc/ui-finish-layout-review.json','utf8'));
let actionCount=0;
for(const task of index.screens){
 let text=fs.readFileSync(task.file,'utf8');
 if(text.includes('## 実装範囲の明確化：未記載の差分を実装指示にしない'))throw Error('Already clarified; do not overwrite user edits: '+task.file);
 const marker='## カード・項目別の具体的な差分',svgMarker='## SVG別の確認と反映内容';
 const detailed=text.slice(text.indexOf(marker),text.indexOf(svgMarker));
 const ds=[...detailed.matchAll(/^### (D\d+) (.+)\n([\s\S]*?)(?=^### D\d+ |$(?![\s\S]))/gm)].map(m=>{
  const body=m[3],part=(a,b)=>body.slice(body.indexOf(a)+a.length,b?body.indexOf(b):body.length).trim();
  return {id:m[1],title:m[2],skip:/^- \[[xX]\] \*\*対応不要：D/m.test(body),current:part('**現行画面**','**SVGのレイアウト**'),svg:part('**SVGのレイアウト**','**対応内容・除外理由**'),action:part('**対応内容・除外理由**').replace(/^- /,'')};
 });assert.ok(ds.length,task.file);
 const checkedIds=[...text.matchAll(/^- \[([xX])\] \*\*対応不要：([AS]\d+(?:-\d+)?)/gm)].map(m=>({mark:m[1],id:m[2]}));
 const keepChecks=text.split('\n').filter(l=>/^- \[[xX]\]/.test(l)&&!/^.*対応不要：[AS]\d+/.test(l));
 const spec='## 実装範囲の明確化：未記載の差分を実装指示にしない\n\n- この文書で変更するのは、D番号にあるカード名・項目名と「現行画面 → SVGのレイアウト → 対応内容」で特定した配置だけ。\n- 「差を探して記録した後に修正する」という包括的な作業は依頼しない。未記載の差分を見つけても、本タスクの対象を自動的に増やさない。\n- 対応不要にチェックされたD項目は現行維持。SVG別S項目にも優先する。\n- S節の未照合状態は参考資料であり、その状態固有の追加変更は実装対象外。後日、現行と変更後の部位が明記されたときに対応する。通常状態で明記した共通D修正は、部品の利用に伴い他状態へも反映される。\n- 以前の受領SVGと通常新版が競合する場合、旧版の配置へ戻さない。各S節に示した通常新版と、利用者の維持指定を優先する。\n\n';
 text=text.replace(marker,spec+marker);
 // Preserve the existing checkbox and stable ID while removing the vague old action.
 text=text.replace(/(^- \[[ xX]\] \*\*対応不要：A01\*\*)[^\n]*/m,'$1 下記D項目の「対応内容・除外理由」に明記したカード・項目の変更だけを実施する。チェック済みD項目は変更しない。');
 text=text.replace(/(^- \[[ xX]\] \*\*対応不要：A02\*\*)[^\n]*/m,'$1 各D項目に記載した広幅／狭幅の配置を実装し、指定されたSVG幅で重なり・横はみ出しがないことを検証する。新しい配置差分を探す作業は含めない。');
 text=text.replace(/(^- \[[ xX]\] \*\*対応不要：A03\*\*)[^\n]*/m,'$1 D項目に明記した開閉・選択・年・予測の変更だけを実施する。未照合のSVG固有状態を追加実装の候補にしない。');
 const blocks=text.split(/(?=^### S\d+ )/m);
 for(let i=1;i<blocks.length;i++){
  const block=blocks[i],id=block.match(/^### (S\d+) /)[1],name=block.match(/^### S\d+ (.+)/)[1];
  const file=task.svgFiles.find(f=>f.split('/').at(-1)===name);assert.ok(file,name);
  const meta=receipt.files.find(f=>f.file===file),known=review.examined.some(e=>e.file===file);
  const relevant=ds.filter(d=>!(meta.width>600&&d.title.includes('狭幅ヘッダ')));
  const shared=relevant.map(d=>`- **${d.id} ${d.title}**：${d.skip?'変更しない。現行維持の指定を優先。':d.action}`).join('\n');
  const current=relevant.flatMap(d=>[`- **${d.id} ${d.title}**`,...d.current.split('\n').filter(Boolean).map(l=>'  '+l)]).join('\n');
  const target=relevant.flatMap(d=>[`- **${d.id} ${d.title}**`,...d.svg.split('\n').filter(Boolean).map(l=>'  '+l)]).join('\n');
  // Do not carry old non-specific state heuristics forward as certified differences.
  const start=block.indexOf('**現行の画面仕様・この状態で確認する点**');
  const actions=block.indexOf('**このSVGの実施候補**');
  assert.ok(start>=0&&actions>start,name);
  let body=block.slice(0,start);
  body+='**変更部位ごとの現行配置**\n\n'+current+'\n\n';
  body+='**変更部位ごとのSVG通常新版の配置**\n\n';
  if(!known)body+='- このファイル固有の状態は未照合。以下はD項目で指定した通常新版の配置であり、このファイルの全要素が一致するという意味ではない。未確認の状態差は実装対象外。\n';
  if(meta.previouslyReceived&&!known)body+='- このファイルは以前の受領分。後続の通常新版へ追加された配置を取り消す根拠には使わない。\n';
  body+='\n'+target+'\n\n**このSVGに関連する具体的な変更**\n\n'+shared+'\n\n';
  // Preserve old S checkboxes, but make each subordinate action an explicit scope.
  const tail=block.slice(actions).replace('**このSVGの実施候補**','**実施・除外の指定**');
  const retained=tail.replace(/(^- \[[ xX]\] \*\*対応不要：S\d+-1\*\*)[^\n]*/m,`$1 この節の「具体的な変更」に列挙した${relevant.map(d=>d.id+'「'+d.title+'」').join('、')}のみが対象。チェック済みの維持項目は変更しない。`)
   .replace(/(^- \[[ xX]\] \*\*対応不要：S\d+-2\*\*)[^\n]*/m,'$1 このSVG固有の未照合のエラー・候補展開・入力状態に対する新規変更は行わない。既知の通常配置の変更と分ける。')
   .replace(/(^- \[[ xX]\] \*\*対応不要：S\d+-3\*\*)[^\n]*/m,`$1 ${meta.width}px幅で上記の対象カード・項目を表示し、入力・クリック・開閉が可能で横はみ出しがないことを検証する。サンプル金額の一致は要求しない。`);
  body+=retained;blocks[i]=body;actionCount+=3;
 }
 text=blocks.join('');
 text=text.replace('判定が未確認の状態は最初に実画面とSVGを見て差を確定し、差がなければ対応不要へ変更する。未確認を未実装と断定しない。','未照合の状態は追加実装の対象外。D項目で明記した変更だけを実施し、未確認を未実装と断定しない。');
 text=text.replace(/1\. 本書の利用者編集と対応不要チェックを読み、[^\n]*/,'1. 本書の利用者編集・対応不要チェックとD項目を読み、変更するカード名・項目名・変更後の配置を確定する。D項目に記載のない変更は行わない。');
 text=text.replace(/2\. 必要な物件・会社・購入計画[^\n]*/,'2. 明記した変更の検証に使う物件・会社・購入計画・対象年を比較用データで用意する。利用者の保存データを書き換えてテストしない。');
 text=text.replace(/3\. 画像化したSVGと通常表示[^\n]*/,'3. 各D項目の「対応内容・除外理由」に記載したDOM構造・カード位置・入力行だけを変更する。維持指定と現在の計算・保存・実データ接続は保つ。');
 // Existing checked user decisions remain exactly as written.
 for(const check of keepChecks)assert.ok(text.includes(check),'Checked decision changed: '+task.file);
 for(const item of checkedIds)assert.ok(text.includes(`- [${item.mark}] **対応不要：${item.id}`),'Checked ID lost: '+task.file);
 fs.writeFileSync(task.file,text);
}
console.log(`Clarified ${index.screens.length} tasks and ${actionCount} SVG action lines without application changes.`);
