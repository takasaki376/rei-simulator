import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const previous=JSON.parse(fs.readFileSync('doc/latest-ui-comparison.json','utf8'));
const screens=JSON.parse(fs.readFileSync('docs/screen-list.json','utf8')).screens;
const files=fs.readdirSync('ui').filter(f=>f.endsWith('.svg')).sort().map(name=>{
 const file='ui/'+name,bytes=fs.readFileSync(file),root=bytes.toString().match(/<svg\b[^>]*>/)?.[0]??'',dimension=key=>Number(root.match(new RegExp('\\b'+key+'="([\\d.]+)"'))?.[1]);
 const number=name.match(/^(\d{2})/)?.[1]??null,purchase=name.startsWith('購入時の条件（新設）'),route=purchase?'/v2/purchase-conditions':screens.find(s=>s.number===number)?.route??null;
 const hash=crypto.createHash('sha256').update(bytes).digest('hex');
 return {file,number:purchase?'48（新設）':number,route,width:dimension('width'),height:dimension('height'),sha256:hash,previouslyReceived:previous.files.some(f=>f.sha256===hash),review:'received-not-certified-as-fully-implemented'};
});
const groups=[...new Set(files.map(f=>f.number??'共通'))].sort().map(number=>{const list=files.filter(f=>(f.number??'共通')===number);return {number,count:list.length,route:list[0].route,primary:list.find(f=>f.width===1440&&/通常-1440.svg$/.test(f.file))?.file??list.find(f=>f.width===1440)?.file??list[0].file};});
const report={date:'2026-12-05',purpose:'Received Figma revision after post-11/29 UI request. Inventory is not implementation completion.',previousComparison:'doc/latest-ui-comparison.json',files,groups};
fs.writeFileSync('doc/latest-ui-receipt.json',JSON.stringify(report,null,2)+'\n');
let md='# 追加受領SVGの一覧\n\n確認：2026-12-05。11/29以降のUI反映依頼に対する追加受領分を含む、現在のui直下の一覧。**受領と画面反映完了は別**。以前の[58件比較](latest-ui-comparison.md)は過去の受領時点の記録として維持し、現在のSVGに対する未反映判定へ流用しない。\n\n';
md+=`SVG ${files.length}件、番号・共通状態の分類 ${groups.length}群。以前の比較記録とハッシュ一致は${files.filter(f=>f.previouslyReceived).length}件。その他は新規または内容変更。全ファイルのハッシュ・幅・高さは[受領台帳](latest-ui-receipt.json)。主状態のリンクは通常1440を優先し、なければ別の1440状態を示す。全状態の実装一致を保証しない。\n\n| 画面番号 | URLパス | SVG件数 | 参照する主状態 |\n|---|---|---|---|\n`;
for(const g of groups)md+=`| ${g.number} | ${g.route??'独立URLなし'} | ${g.count} | [${path.basename(g.primary)}](<../${g.primary}>) |\n`;
md+='\n## 今回の確認範囲\n\n01通常1440/480を画像化し、指定された緑の月額カードを比較・反映した。購入条件通常、16通常、33通常は全体画像も確認し、購入条件新設・加入日／会社参照・設定タブの受領を確認した。02・32・44等の通常状態も画像化したが全675状態の本文・入力・展開の一致検証ではない。01のカード以外の画面は今回実装変更していない。\n\n01の新版にはNET利回り・３段階の本文カード・費目表もあるが、今回の実装対象は緑の月額カードだけ。サンプルの主金額8,000円と段階表示13,000→8,000→3,000はデザイン例として扱い、計算値の選択をサンプルから逆算して変更しない。\n\n今回のUI反映は部分対応のため01のSVGをfinishへ移動しない。全体反映の完了確認後に移動・主原本台帳の更新を行う。\n';
fs.writeFileSync('doc/latest-ui-receipt.md',md);
console.log(`Saved ${files.length} SVG references in ${groups.length} groups.`);
