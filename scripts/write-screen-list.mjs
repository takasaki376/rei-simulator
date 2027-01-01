import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {referenceAvailableOrExternal} from './lib/external-svg-storage.mjs';

const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8'));
const receipt=fs.existsSync('doc/latest-ui-receipt.json')?JSON.parse(fs.readFileSync('doc/latest-ui-receipt.json','utf8')):null;
const archivedMoves=new Map(fs.readdirSync('docs').filter(f=>/^svg-finish-moves.*\.json$/.test(f)).flatMap(f=>JSON.parse(fs.readFileSync('docs/'+f,'utf8')).moves.map(m=>[m.from,m.to])));
const previousInventory=fs.existsSync('docs/screen-list.json')?JSON.parse(fs.readFileSync('docs/screen-list.json','utf8')).screens:[];
const knownArchives=new Set(manifest.screens.flatMap(s=>[s,...(s.variants??[])].map(r=>r.archive)).concat([...archivedMoves.values()],previousInventory.flatMap(s=>[s.svg,s.mobile,...s.variants,...s.newer.map(f=>f.file)])));
const resolveReceived=f=>{const archived=archivedMoves.get(f.file)??f.file.replace(/^ui\//,'ui/finish/');return !fs.existsSync(f.file)&&(knownArchives.has(archived)||fs.existsSync(archived))?{...f,file:archived}:f;};
const receivedFor=route=>{
 const files=(receipt?.files.filter(f=>f.route===route)??[]).map(resolveReceived);
 const normal=files.filter(f=>/通常-(1440|480)\.svg$/.test(f.file));
 return normal.length?normal.map(f=>({...f,variant:'screen'})):(manifest.latestComparison?.files??[]).filter(f=>f.route===route).map(resolveReceived);
};
const organization=fs.readFileSync('doc/v2-file-organization.md','utf8');
// 2026-12-29受領：単体と購入計画でシミュレーション部分のUIを揃えるためFigmaへ依頼したSVG。
// 索引（分割後画面52〜59・41・42・43・45・46）を正とし、現行画面04・44・43・45・46へ集約して反映する。41・42は今回SVGなし（0件）。
const planIndex=fs.readFileSync('tasks/purchase-plan-screen-svg-index.md','utf8');
const planExpected={'52':20,'53':6,'54':8,'55':2,'56':3,'57':4,'58':2,'59':2,'41':0,'42':0,'43':2,'45':2,'46':1};
const planCurrent={'52':'04','53':'04','54':'04','55':'44','56':'44','57':'44','58':'44','59':'44','41':'41','42':'42','43':'43','45':'45','46':'46'};
const planReceiptByCurrent=new Map();
for(const section of planIndex.split(/^## 画面(?=\d{2} )/m).slice(1)){
 const planned=section.match(/^(\d{2}) /)?.[1];assert.ok(planExpected[planned]!==undefined,'purchase-plan index section '+planned);
 const files=[...section.matchAll(/\]\(\.\.\/(ui\/[^)]+\.svg)\)/g)].map(m=>m[1]);
 assert.equal(files.length,planExpected[planned],'purchase-plan index count '+planned);
 const current=planCurrent[planned];
 planReceiptByCurrent.set(current,[...(planReceiptByCurrent.get(current)??[]),...files.map(file=>({plannedScreen:planned,file}))]);
}
const planCommonNote=planIndex.match(/## 全画面共通の参照資料[\s\S]*?\]\(\.\.\/(ui\/[^)]+\.svg)\)/)?.[1];
assert.ok(planCommonNote,'purchase-plan common note SVG');
assert.equal([...planReceiptByCurrent.values()].flat().length,52,'purchase-plan receipt total');

const descriptions={
 '01':['物件の結果','月額収支・利回り・税参考・売却損益・統合グラフを表示。','物件／選択予測'],
 '02':['物件の条件を入力','価格・家賃・月額費用・建築情報・地域・駅・更新料等を表示し自動保存。','物件'],
 '03':['物件の比較','複数物件の一覧比較、条件検索、一括選択、表内スクロール。','全物件／比較選択'],
 '04':['購入計画の結果','購入・売却・初期自己負担・資金充当を設定し、合算CFを確認。','購入計画'],
 '12':['参考売却価格の詳細','地域モデルの条件・推論結果・参考上下限と根拠を表示。割合への反映操作。','物件／地域モデル'],
 '13':['廃止：融資・運用の詳細設定','旧URLは画面15へリダイレクト。専用画面・メンテ計画カードは廃止。','画面15を参照'],
 '14':['物件評価・長期資金計画','評価、確認状態、書類、設備・入居条件、長期資金計画を表示・編集。','物件／共通評価基準'],
 '15':['管理委託先共通の融資・運用条件','頭金・金利・返済年数・空室率・借入組込・会社を設定。','管理委託先共通'],
 '16':['メンテ計画','対象台数、故障予定、旧メンテ予定と物件の保証加入を設定。','物件／共通メンテ対象'],
 '17':['運用と売却のタイミング','年・月のCFと累計、各年末売却時の損益をグラフで比較。','物件／選択予測'],
 '18':['年次の資産・収支一覧','年ごとの資産・負債・収支・税等を一覧表示し、明細へ遷移。','物件／選択予測'],
 '19':['月次の資産・収支一覧','月ごとの収入・支出・積立・残債等を表示。','物件／選択予測'],
 '20':['BS 貸借対照表','指定年末の資産・負債・純資産と内部積立を表示・コピー。','物件／選択年'],
 '21':['PL 損益計算書','指定年の賃貸PLを4列・開閉3表で表示・コピー。売却取引と譲渡税は別表。','物件／選択年'],
 '22':['CF キャッシュフロー計算書','実支払月基準の通常収支と購入・売却等の一時収支を表示・コピー。','物件／選択年'],
 '23':['家賃収入と支出の明細','月額平均・年額・月別支払、費目別３区分と全期間コピー。','物件／選択年・予測'],
 '24':['計算前提・シナリオ設定','試算期間、個別売却条件、家賃・金利の予測変動を表示・更新。','物件／予測別'],
 '25':['NISAとの比較','不動産投資とNISA積立の比較結果を表示。','物件／選択予測'],
 '26':['毎月CF・運営費用の根拠','通常月の収入・費用・返済・積立と計算根拠を表示。','物件／選択予測'],
 '27':['税金の還付・軽減の根拠','取得年と翌年の税効果、減価償却、損益通算等の根拠を表示。','物件／全体税務設定参照'],
 '28':['売却手取り・総損益の根拠','売却価格・諸費用・残債・譲渡税と累計損益を表示。','物件／売却条件'],
 '29':['土地・建物評価・減価償却','土地持分、建物割合、消費税、取得日、償却方式等を表示・更新。','物件'],
 '30':['廃止：更新料・更新関連費用','旧URLは画面02へ転送。更新料等の入力は画面02へ統一。','画面02を参照'],
 '31':['管理会社一覧','管理委託先の一覧・登録・編集入口。','管理委託先'],
 '32':['管理会社の費用・保証条件','共通料金・更新料受取割合・保証提供有無・保証料・補償内容を編集。','管理委託先共通'],
 '33':['共通設定','税務入力、費用改定、路線・駅候補など全体設定を表示・更新。','全物件共通／個人税務'],
 '34':['共通メンテ対象マスター','メンテ対象、交換費用・周期等の共通マスターを管理。','全物件共通'],
 '35':['物件比較 収支・売却','物件ごとの収支・売却結果を横並びに比較。','比較対象物件'],
 '36':['物件比較 融資・評価','融資条件と修繕・管理等の評価を比較。','比較対象物件／会社参照'],
 '37':['物件検索・表示列設定','物件比較の検索条件と表示列を設定。物件一覧の重複表示はしない。','比較表示設定'],
 '39':['物件の複製・削除','物件を複製・削除。購入計画使用中と最後の１件を削除保護。','物件／購入計画参照'],
 '40':['購入プランを管理','購入計画の切替・新規作成・名称等を管理。','購入計画一覧'],
 '41':['購入計画の物件条件','計画内の物件条件・購入売却時期等を表示・編集。','購入計画の物件'],
 '42':['繰上返済・物件間の資金充当','返済先・原資・資金元を設定し、充当額と実行時期を表示。','購入計画'],
 '43':['繰上返済あり・なし比較','同じ購入計画の繰上返済あり／なしのCF等を比較。','購入計画'],
 '44':['購入計画の年次・財務明細','合算／物件別の年次BS・PL・CFを表示し全期間コピー。','購入計画／選択年'],
 '45':['オーナー拠出内訳','指定年までの累計拠出を費目・原資・購入時明細と円グラフで確認。','購入計画／選択年'],
 '46':['購入計画の変更履歴','履歴画面の空状態を表示。履歴記録機能は未実装。','購入計画'],
 '47':['Excelコピー・PDF出力','この画面の対象・予測・収録指定で既存Excel／PDF出力を実行。','出力対象・収録条件'],
 '48':['使い方・ヘルプ','操作説明を表示。新設の購入条件画面とは別。','ヘルプ'],
 '49':['確認書類のプレビュー','書類プレビューのデザイン。通常モードは汎用保存情報表示。','物件／未接続書類'],
 '50':['参考価格の反映確認','参考売却価格反映の確認デザイン。通常モードは12と同じモデル画面へ接続。','物件／地域モデル'],
 '51':['廃止：参考価格の反映後','旧URLは画面01へ転送。反映後の状態は画面01で表示し、専用画面は廃止。','画面01を参照'],
};
const notes={
 '13':'専用画面は廃止。SVGは履歴保持で、新版の反映完了とは扱わない。', '14':'実ファイル保管は未実装。',
 '15':'会社共通値を物件へコピーしない。方式選択等の保留あり。',
 '16':'保証内容は会社32、加入と加入日は物件。',
 '21':'通常1440/480で開閉3表と売却別表・年状態を検証。除外旧版・算定不可SVGは未一致。',
 '22':'通常モードの明細配置はSVG展開配置と完全一致ではない。',
 '23':'月額平均は年額÷12。端数年は契約月額とは異なる。',
 '24':'標準はUIのみ。保存・計算は未接続。',
 '29':'敷地面積等はfactsへ保存。確定購入日を優先。',
 '30':'専用画面は廃止。旧URLは画面02への転送入口だけを維持。',
 '32':'物件の加入／加入日とは分離。',
 '40':'更新日時の記録は未実装。',
 '42':'現行は返済額軽減型。最新SVGの短縮型表記と相違。',
 '04':'現行は購入・売却条件の設定と合算結果を含む。分割計画（結果52、入力は既存41・42、グラフ53、明細54。04廃止方向）は未実装。',
 '43':'2026-12-29受領SVGは未反映（索引参照）。',
 '44':'上部CF比較等と表示年・区分操作は利用者指定で維持。単体18〜22に合わせた分割（55〜59、44廃止方向、旧URLは55へ転送する案）は計画で未実装。',
 '45':'2026-12-29受領SVGは未反映（索引参照）。',
 '46':'過去履歴を架空作成しない。2026-12-29受領SVG（共通タブ）は未反映で、履歴保存の実装を意味しない。',
 '47':'未対応の新規収録章は有効扱いにしない。',
 '48':'番号48は購入条件と重複。URLで識別。',
 '49':'実ファイル保存・専用プレビュー未接続。',
 '50':'専用確認デザインと通常ルートの実装を混同しない。',
 '51':'専用画面は廃止。旧URLは画面01への転送入口だけを維持。',
};
const link=(file,label=path.basename(file))=>`[${label}](<../${file}>)`;
const sourceRows=new Map(organization.split('\n').filter(line=>/^\| \d{2} \|/.test(line)).map(line=>{const cells=line.split('|').map(c=>c.trim());const route=cells[2].match(/\[(\/v2[^\]]*)\]/)?.[1];return [route,{normal:cells[3],preview:cells[4]}];}));
const rows=manifest.screens.map(screen=>{
 const number=path.basename(screen.source).match(/(?:】|^)(\d{2})/)?.[1];assert.ok(descriptions[number],screen.route);
 const [title,summary,scope]=descriptions[number];
 assert.ok(referenceAvailableOrExternal(screen.archive),screen.archive);
 const variants=(screen.variants??[]).filter(v=>v.archive?.startsWith('ui/finish/'));
 const mobile=screen.archive.replace('-1440.svg','-480.svg');
 const newer=receivedFor(screen.route);
 return {number,title,route:screen.route,svg:screen.archive,mobile:mobile!==screen.archive&&(knownArchives.has(mobile)||fs.existsSync(mobile))?mobile:null,variants:variants.map(v=>v.archive),newer,planReceipt20261229:planReceiptByCurrent.get(number)??[],summary,scope,note:notes[number]??'接続状況・既知の差分は現行仕様と残課題を参照。',...sourceRows.get(screen.route)};
});
rows.push({number:'48（新設）',title:'購入時の条件',route:'/v2/purchase-conditions',svg:null,mobile:null,variants:[],newer:receivedFor('/v2/purchase-conditions'),planReceipt20261229:[],summary:'確定購入日・金利・初期自己負担合計・保証加入日、管理費／修繕積立金の将来計画を入力。',scope:'物件／購入後の確定条件',note:'新設SVG32件は2026-12-29にui/finishへ移動済み（Git管理外、移動台帳docs/svg-finish-moves-45-48-2026-12-29.json）。原本台帳には未登録のため受領欄の通常SVGを参照。旧48ヘルプとは別。購入確定日を計算起算日に使用。',...sourceRows.get('/v2/purchase-conditions')});
rows.sort((a,b)=>parseInt(a.number)-parseInt(b.number)||a.route.localeCompare(b.route));
const actual=fs.readdirSync('src/app/v2',{recursive:true}).filter(f=>path.basename(f)==='page.tsx').map(f=>'/v2'+('/'+f.replaceAll('\\','/')).replace(/\/page\.tsx$/,'')).sort();
assert.deepEqual(rows.map(r=>r.route).sort(),actual,'Every v2 route must have one inventory row');
let md=`# 画面一覧

更新：2027-01-01。現行のv2全44経路と旧画面の入口を記載。番号はデザイン上の番号で、連番ではない。05〜11・38等を欠番だけで未実装と判断しない。

## 読み方・SVGの優先順位

- **最新SVG（finish）**は[原本台帳](v2-design-sources.json)で現在の主原本として登録された\`ui/finish/\`内のファイル。更新日時やファイル名の辞書順で主状態を選ばない。通常状態と入力エラー等の別状態を区別する。\`ui/finish/\`は対応完了分を所有者がローカルへ移動した保管先で、Git管理外のためGitHubには登録されていない（過去コミットには残る）。リンクは原本の相対パスとして保持し、照合時はGoogle Driveのフォルダ「ui」配下の「finish」（2026-12-29確認時点でfinish直下1,255件・約1.7GB）からローカルの\`ui/finish/\`へ戻す。詳細は[完了SVGの外部保管](svg-external-storage.md)。
- \`ui/\`直下はGit管理下の63件（2026-12-29受領の購入計画関連SVG53件、画面51の2件、物件切替ダイアログ6件、参考PDF2件）。対応が終わったSVGは\`ui/finish/\`へ移動済みで、移動の判定は[SVG移動状況](svg-finish-status.md)を参照。以前の追加受領分（675件）は移動済みのため直下には残っていない。
- 2026-12-29受領の53件は、物件単体と購入計画でシミュレーション部分のUIを揃えるためFigmaへ依頼して出てきたファイルで、設計書・実装へは未反映。画面別・状態別の内訳は[購入計画の画面別・参照SVG一覧](../tasks/purchase-plan-screen-svg-index.md)、単体との対応は[画面対比表](../tasks/single-vs-purchase-plan-screen-comparison.md)を参照。現行画面04・43・44・45・46の受領欄に件数を併記し、ファイル名は[機械可読版](screen-list.json)のplanReceipt20261229に収録した。
- 分割計画（未実装）：2027-01-01に番号を振りなおした。単体01（結果）→52購入計画の結果（結果表示のみ、URL \`/v2/purchase-plan\` を維持）、単体02（条件入力）→既存41購入計画の物件条件・42繰上返済・物件間の資金充当（現行04の入力部を移行、新規の条件入力画面は作らない）、画面04のグラフ・明細→53運用と売却のタイミング・54家賃収入と支出の明細、画面44→55年次一覧・56月次一覧・57BS・58PL・59CF。旧04・44は廃止方向（旧 \`/v2/purchase-plan/statements\` は55へ転送する案）。本一覧は現行画面のみを記載し、分割後の画面は実施時に追加し、04・44を廃止として残す。
- 新設48購入条件のSVG32件は2026-12-29に\`ui/finish/\`へ移動済み（Git管理外）。原本台帳には未登録のため主原本欄ではなく受領欄を参照する。旧48ヘルプとはURLで識別する。
- URL欄のリンクはNext.jsのソース入口。ブラウザでは表示されたパスを現在の開発サーバーのURLへ付ける。通常モードと\`?preview=design\`／\`state\`による比較用表示は別。主SVGがあることは、同じ配置・機能での実装完了を意味しない。

## 画面番号・パス・SVG・機能

| 番号 | 画面名／URLパス | 最新SVG（finish内の主原本） | さらに新しい受領SVG | 機能の概要 | データの範囲・注意 |
|---|---|---|---|---|---|
`;
for(const r of rows){const latest=r.newer.filter(f=>f.variant==='screen').map(f=>link(f.file,`${f.width}px`)).join(' ／ ');const plan=r.planReceipt20261229;const breakdown=[...new Set(plan.map(f=>f.plannedScreen))].map(n=>`${n}:${plan.filter(f=>f.plannedScreen===n).length}`).join('・');const planText=plan.length?`2026-12-29受領${plan.length}件（分割後${breakdown}）[索引](../tasks/purchase-plan-screen-svg-index.md)`:'';const received=[latest,planText].filter(Boolean).join('<br>');md+=`| ${r.number} | **${r.title}**<br>${link(`src/app${r.route}/page.tsx`,r.route)} | ${r.svg?link(r.svg)+(r.mobile?'<br>'+link(r.mobile,'480px'):''):'台帳未登録（finish移動済みの受領SVGを参照）'} | ${received||'今回の追加なし'} | ${r.summary} | ${r.scope}。${r.note} |\n`;}
md+='\n## 実装を編集するときの入口\n\n[DataPages](../src/v2/common/data/DataPages.tsx)が通常モードの接続を選ぶ。App Routerのpageがnull／再exportでも未実装とは限らない。以下は[画面とファイル対応表](../doc/v2-file-organization.md)と照合した実装入口。通常表示を直す際に比較用レイアウトだけを変更しない。\n\n| 番号 | パス | 通常表示の主実装 | 比較用表示 |\n|---|---|---|---|\n';
for(const r of rows){assert.ok(r.normal,r.route+' implementation');md+=`| ${r.number} | \`${r.route}\` | ${r.normal} | ${r.preview} |\n`;}
md+='\n## 状態別SVG・共通操作\n\n主原本以外の展開・エラー・幅違いは台帳のvariants、旧版はpreviousVersionsで追う。台帳に登録された状態ファイルの一覧を[機械可読版](screen-list.json)のvariantsに収録した。以下の数は主原本以外を含む台帳登録数で、全状態の実装完了件数ではない。2026-12-29受領の購入計画関連SVGは台帳未登録で、件数を右列に、ファイル名を機械可読版のplanReceipt20261229と[索引](../tasks/purchase-plan-screen-svg-index.md)に収録した（共通注記1件は索引の全画面共通の参照資料）。\n\n| 番号 | 状態SVG登録数 | 新しく受領した追加状態 | 2026-12-29受領（購入計画UI統一） |\n|---|---|---|---|\n';
for(const r of rows.filter(r=>r.variants.length||r.newer.some(f=>f.variant!=='screen')||r.planReceipt20261229.length)){md+=`| ${r.number} | ${r.variants.length} | ${r.newer.filter(f=>f.variant!=='screen').map(f=>link(f.file)).join('<br>')||'—'} | ${r.planReceipt20261229.length?r.planReceipt20261229.length+'件':'—'} |\n`;}
const dialogs=(manifest.latestComparison?.files??[]).filter(f=>f.variant==='property-dialog');
md+='\n物件切替・削除ダイアログは独立URL／画面番号を持たない。上段タブ脇のアイコンから開く。SVGはui直下に残る受領分：'+dialogs.map(f=>link(f.file)).join(' ／ ')+'。\n\n';
md+='## 旧画面と共通改修の注意\n\n| 番号 | URLパス | SVG | 機能の概要・入口 |\n|---|---|---|---|\n| 旧画面（番号なし） | [/](../src/app/page.tsx) | v2のSVGは適用しない | 従来の物件入力・試算・比較・購入計画等。[Simulator](../src/Simulator.tsx)を起点に確認。v2と同じ保存・共通計算を使うため、独立した数値再計算を加えない |\n\n';
md+='- 上段・下段タブ、物件操作、ヘッダは共通実装を先に確認する。結果の[ResultTabs](../src/v2/common/navigation/ResultTabs.tsx)、入力の[Steps](../src/v2/common/ui/components.tsx)、計画の[PurchasePlanTabs](../src/v2/common/navigation/PurchasePlanTabs.tsx)、[PropertyActions](../src/v2/common/navigation/PropertyActions.tsx)。共有リンクの変更は既存利用画面へ反映し、未指定画面への新設とは分ける。\n- [現行画面仕様](../doc/current-screen-specification.md)、[計算仕様](../doc/calculation-specification.md)、[データ仕様](../doc/data-specification.md)、[残課題](../doc/v2-input-connection-priorities.md)を確認する。タブ・物件操作は最新Figmaにもあり、購入条件・収支３区分等は後続React仕様。SVGとの差だけを理由に削除しない。\n- この一覧の再生成：`node scripts/write-screen-list.mjs`。主原本・経路・機能変更時に本スクリプトの説明と台帳／画面対応表を更新して再生成する。`node scripts/check-screen-list.mjs`で経路網羅・リンク・台帳との対応を検証する。\n- 今回の追加受領と01の月額カード部分反映の検証範囲は[現行画面仕様](../doc/current-screen-specification.md)を参照。画面一覧は全状態の実装完了を保証しない。\n';
fs.writeFileSync('docs/screen-list.md',md);
fs.writeFileSync('docs/screen-list.json',JSON.stringify({updated:'2027-01-01',source:'docs/v2-design-sources.json + doc/v2-file-organization.md + tasks/purchase-plan-screen-svg-index.md + src/app/v2',purchasePlanReceipt20261229:{total:53,commonNote:planCommonNote,index:'tasks/purchase-plan-screen-svg-index.md',comparison:'tasks/single-vs-purchase-plan-screen-comparison.md',note:'単体と購入計画でシミュレーション部分のUIを揃えるためFigmaへ依頼した未反映SVG。分割計画04→52・53・54（入力は既存41・42）、44→55〜59は未実装。2027-01-01に52〜59へ番号を振りなおした。'},screens:rows},null,2)+'\n');
console.log(`Wrote ${rows.length} v2 routes and the legacy entry to docs/screen-list.md.`);
