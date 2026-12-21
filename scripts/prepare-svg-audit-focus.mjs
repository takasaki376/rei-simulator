// OCR only locates a candidate crop. Each crop still needs visual review.
import fs from 'node:fs';import sharp from 'sharp';
const screen=process.argv[2]??'02',dir=`tmp/audit${screen}`,data=JSON.parse(fs.readFileSync(`${dir}/svg-deltas.json`,'utf8'));
const pick=name=>{
 if(screen==='45'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/全明細|資金源別/.test(name))return /資金源別の構成/;
  if(/購入時の/.test(name))return /購入時の自己負担明細/;
  if(/物件からの/.test(name))return /物件からの資金充当明細/;
  if(/ホバー/.test(name))return /累計拠出額/;
  if(/出力・/.test(name))return /出力・コピー/;
  if(/集計年/.test(name))return /集計する年/;
  return /年末までのオーナー拠出内訳|費目別内訳は未算出|費目別内訳を更新|取得できません/;
 }
 if(screen==='32'){
  if(/以前/.test(name))return /以前の物件別登録値/;
  if(/範囲外|固定額/.test(name))return /費目別の会社共通費用|管理委託費の方式/;
  if(/新規受取/.test(name))return /更新料のオーナー受取割合/;
  return /管理委託先が提供する設備保証/;
 }
 if(screen==='29'){
  if(/日付|購入日|取得年/.test(name))return /取得・賃貸開始/;
  if(/償却|構造/.test(name))return /償却費の指定方法/;
  return /土地の共有持分/;
 }
 if(screen==='28'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/CCR/.test(name))return /CCRと自己投資額/;
  if(/ROI/.test(name))return /ROIと投資総額/;
  if(/初期自己/.test(name))return /初期自己負担の内訳/;
  if(/譲渡所得税/.test(name))return /譲渡所得税の[３3]税目/;
  if(/費目別/.test(name))return /費目別の保有累計/;
  if(/すべて/.test(name))return /売却時の現金の流れ/;
  return /選択中の予測/;
 }
 if(screen==='24'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/自動保存|予測切替|結果|参照情報不足/.test(name))return /対象物件/;
  if(/売却/.test(name))return /予測別の売却時期/;
  if(/金利/.test(name)&&!/家賃/.test(name))return /金利の変動スケジュール/;
  if(/編集中/.test(name))return /試算期間と予測の対象/;
  return /家賃の変動スケジュール/;
 }
 if(screen==='21'||screen==='22'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  return /表示中/;
 }
 if(screen==='20'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/積立から/.test(name))return /メンテ計画の詳細/;
  return /表示中/;
 }
 if(screen==='19'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/詳細/.test(name))return /年の財務明細/;
  if(/期間・年月/.test(name))return /表示開始年月/;
  if(/表示列/.test(name))return /表示列を選択.*[⌃^人]/;
  return /月次の資産・収支と実支払/;
 }
 if(screen==='18'){
  if(/３区分/.test(name))return /年額・[３3]区分の費目別内訳/;
  if(/表示期間/.test(name))return /^開始年/;
  if(/表示列設定/.test(name))return /表示列を選択/;
  if(/年次詳細を展開/.test(name))return /年の年次詳細/;
  return /年間収支と残債/;
 }
 if(screen==='17'){
  if(/３区分/.test(name))return /年額・３区分の費目別内訳/;
  if(/５系列の見方/.test(name))return /[５5]系列の見方/;
  if(/出力/.test(name))return /PDF出力/;
  if(/ホバー|悲観へ|終点2036/.test(name))return /内訳を閉じる/;
  if(/結果|入力不足|５系列0/.test(name))return /運用・売却の統合グラフ/;
  return /対象物件/;
 }
 if(screen==='16'){
  if(/旧予定/.test(name))return /旧メンテ予定/;
  if(/建築|台数|一棟/.test(name))return /この物件の台数/;
  if(/故障予定なし|全額保証/.test(name))return /この物件の故障予定/;
  return /設備保証への加入/;
 }
 if(screen==='14'){
  if(/管理・会計|維持費9/.test(name))return /^管理・会計・維持費の確認/;
  if(/書類|災害/.test(name)&&!name.includes('通常'))return /^書類・権利・災害リスク/;
  if(/設備・入居/.test(name))return /^賃貸検索の設備・入居条件/;
  if(/所有者|個人修繕/.test(name))return /^金額の対象範囲/;
  if(/資金|工事|残高|確認チェック/.test(name))return /^長期資金計画$/;
  if(/新築|中古|対象外/.test(name))return /^修繕の確認/;
  return /^評価の基本情報/;
 }
 if(screen==='13'||screen==='15'){
  if(/保存/.test(name))return /保存済|保存中|保存でき|別の画面/;
  if(/委託先未設定|共通料金|選択肢/.test(name))return /管理委託先の設定/;
  if(/共有対象/.test(name))return /共有対象の物件/;
  if(/入力エラー|手動指定|償却期間/.test(name))return /返済期間の初期値/;
  return /管理委託先共通の融資|委託先未設定時の共通/;
 }
 if(screen==='02'){
  if(/保存/.test(name))return /保存済|保存中|保存でき|別の画面/;
  if(/保険/.test(name))return /^火災・地震保険/;
  if(/持分|土地|消費税|割合|小数/.test(name))return /共有持分|土地の平均単価|建物割合/;
  if(/構造/.test(name))return /構造|法定耐用/;
  if(/規模|比較区分/.test(name))return /比較区分|建物規模/;
  if(/建築/.test(name))return /建築年月/;
  if(/間取り/.test(name))return /間取り/;
  if(/地域/.test(name))return /購入地域/;
  if(/路線|駅|手入力/.test(name))return /路線|駅名|徒歩/;
  return /物件の基本情報|購入価格/;
 }
 if(/保存/.test(name))return /保存済|保存中|保存でき|別の画面/;
 if(/３区分/.test(name))return /収支３区分|確定分・内部積立/;
 if(/拡大|年間|累計収支|ツールチップ/.test(name))return /全物件のキャッシュフロー/;
 if(/2045/.test(name))return /内訳を見る年/;
 if(/結果|計算エラー|全額0/.test(name))return /プラン全体の結果/;
 if(/繰上/.test(name))return /02繰上返済|繰上返済1/;
 return /購入する物件|購入年月|初期自己負担/;
};
const tiles=[];const manifest=[];
for(const [i,e]of data.files.entries()){
 const name=e.file.split('/').at(-1),re=pick(name);let found;
 for(const file of fs.readdirSync(`${dir}/ocr`).filter(n=>n.startsWith(`svg-${i+1}-`)&&n.endsWith('.json'))){
  const o=JSON.parse(fs.readFileSync(`${dir}/ocr/${file}`,'utf8').replace(/^\uFEFF/,''));
  for(const line of (o.lines??[]).sort((a,b)=>Math.min(...a.words.map(w=>w.y))-Math.min(...b.words.map(w=>w.y)))){const t=line.text.replace(/\s/g,'');if(re.test(t)){const offset=Number(file.match(/-(\d+)\.png/)[1]);found={y:Math.min(...line.words.map(w=>w.y))+offset,text:t};break;}}if(found)break;
 }
 const back=screen==='17'&&/ホバー|悲観へ|終点2036/.test(name)?(e.width===480?620:440):70;
 const top=Math.max(0,Math.min(e.height-1,(found?.y??e.bands[0]?.start??0)-back)),height=Math.min(e.height-top,e.width===480?880:900),left=e.width===1440&&screen!=='13'?192:0,width=e.width-left;
 const png=await sharp(fs.readFileSync(e.file),{limitInputPixels:false}).extract({left,top:Math.round(top),width,height:Math.round(height)}).resize({width:600}).png().toBuffer();
 const meta=await sharp(png).metadata(),label=Buffer.from(`<svg width="600" height="32"><rect width="600" height="32" fill="#ddd"/><text x="8" y="22" font-size="19">${screen} case ${i+1} / y=${Math.round(top)}</text></svg>`);
 const tile=await sharp({create:{width:600,height:meta.height+32,channels:3,background:'#fff'}}).composite([{input:label,top:0,left:0},{input:png,top:32,left:0}]).png().toBuffer();tiles.push(tile);manifest.push({index:i+1,file:e.file,cropTop:top,locatedLabel:found?.text});
}
for(let i=0;i<tiles.length;i+=4){const group=tiles.slice(i,i+4),ms=await Promise.all(group.map(b=>sharp(b).metadata())),row1=Math.max(...ms.slice(0,2).map(m=>m.height)),row2=Math.max(0,...ms.slice(2).map(m=>m.height));await sharp({create:{width:1200,height:row1+row2,channels:3,background:'#fff'}}).composite(group.map((input,k)=>({input,left:(k%2)*600,top:k<2?0:row1}))).png().toFile(`${dir}/focus-${String(i+1).padStart(2,'0')}.png`);}
fs.writeFileSync(`${dir}/focus-manifest.json`,JSON.stringify(manifest,null,2));
