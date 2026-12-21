import fs from 'node:fs';
const esc=v=>String(v??'—').replaceAll('|','\\|').replaceAll('\n',' ');
const statuses={not_started:'未着手',in_progress:'対応中',blocked:'要確認・保留',done:'対応完了',deferred:'後工程',not_applicable:'対象外'};
const uiNames={adapter_required:'入力先あり（接続進捗は別欄）',ui_gap:'原本の入力先不足・課題対応待ち',connection_gap:'原本UIあり・通常画面の接続待ち',preserve_only:'元値保持・直接編集対象外'};
const state=t=>statuses[t.status];
const ref=s=>s?`[${s.file}:${s.line}](../${s.file}#L${s.line})`:'—';
export function dataReviewSection(m){
 const count=Object.fromEntries(Object.keys(uiNames).map(k=>[k,m.dataFields.filter(d=>d.ui.readiness===k).length]));
 let s=`## 今回の表示・更新接続の比較\n\n今回の対象は、保存済みデータの初期表示・入力・更新・再読込です。計算は次工程です。従来の${m.rows.length}行のUI比較を残し、保存型に基づく${m.dataFields.length}件の保存パスを追加しました。配列は\`[]\`、辞書は\`*\`、予測キーは\`{forecast}\`で表すため、登録件数・実データの個数ではありません。控除は所得税・住民税を別パスにしています。\n\n| 保存パスの準備状況 | 件数 |\n|---|---:|\n${Object.entries(count).map(([k,n])=>`| ${uiNames[k]} | ${n} |`).join('\n')}\n\nUIの有無と接続進捗は別です。通常の/v2は保存データの表示・更新モード、?preview=designは比較用デザインです。接続・検証した入力をdone、課題対応が必要なものをblocked、計算と結果表示をdeferredとして管理します。最新の進捗は下の領域別集計とJSONを確認してください。\n\n[保存キーごとの接続一覧・進捗の付け方](v2-data-connection.md)／[保存キーのCSV](v2-data-connection.csv)。JSONの\`dataFields\`が保存データ単位の正本、\`rows\`は従来の画面単位の比較です。両方を重複集計して達成率を出しません。\n\n### データ表示・更新の前に整理する点\n\n| 保存キー | 新画面 | 未充足・要確認 |\n|---|---|---|\n`;
 const progress='| 接続処理 | 完了 | 保留 | 対象外 |\n|---|---:|---:|---:|\n'+['display','update','preservation'].map(k=>'| '+({display:'表示',update:'更新',preservation:'元値保持'})[k]+' | '+['done','blocked','not_applicable'].map(v=>m.dataFields.filter(d=>d.tracking[k].status===v).length).join(' | ')+' |').join('\n');
 s=s.replace('### データ表示・更新の前に整理する点',progress+'\n\n### データ表示・更新の前に整理する点');
 for(const d of m.dataFields.filter(d=>['ui_gap','connection_gap'].includes(d.ui.readiness)))s+=`| ${esc(d.key)} | ${esc(d.ui.route)} | ${esc(d.ui.note)} |\n`;
 s+='\n### 新UIの新規保存・表示項目（保留）\n\n| ID | 項目 | 保存・更新の整理 |\n|---|---|---|\n';
 for(const n of m.newFields)s+=`| ${n.reference} | ${n.label} | ${n.decision} |\n`;
 if(m.conditionalIssues?.length)s+='\n### 旧データの条件付き保留\n\n| 課題 | 条件 | 保留する処理 | 表示／更新／保持 |\n|---|---|---|---|\n'+m.conditionalIssues.map(d=>'| '+d.reference+' '+d.label+' | '+esc(d.condition)+' | '+esc(d.decision)+' | '+state(d.tracking.display)+'／'+state(d.tracking.update)+'／'+state(d.tracking.preservation)+' |').join('\n')+'\n';
 return s+'\n上記の差分がある領域を保留し、基本情報・既存条件など対応先がある領域から接続できます。入力UIの不足を、サンプル値・０・別スコープの値への置換で回避しません。\n\n';
}
export function writeDataReview(m){
 let s='# v2 保存データの表示・更新の接続一覧\n\n確認日：'+m.date+'。対象は現行ソースの保存型と新UI。保存データの表示・更新の実装と進捗を管理します。シミュレーション計算は後工程です。\n\n';
 s+=dataReviewSection(m);
 s+='## 管理する単位と対応順序\n\n1. 物件ID・委託先ID・選択IDと共通の読み込み／保存経路を用意する。旧の正常なデータをサンプルへ置換しない。\n2. 物件の基本情報、土地建物、費用、委託先と共通融資、プロフィールを順に表示・更新へ接続する。\n3. 評価・書類・設備、メンテ台数／保証／旧予定、共通マスターの保存値を接続する。評価点・資金推移・故障費の計算は後工程。\n4. 家賃・金利・費用スケジュールと予測、購入計画の保存条件を接続する。金額・時期の算出は後工程。\n5. 価格モデル、旧④利回り試算、旧⑤ローン売却比較、NISAなどは独立機能単位で接続する。\n6. メインのシミュレーション計算・結果表示・グラフ・Excel／PDFは次工程に進める。\n\n入力値から年齢・築年数・借入額・合計等を求める処理も、保存値をそのまま表示することとは別です。既存の値がない結果欄はサンプルを実績として見せず未接続とします。既存計算の呼出し・自動再計算を、この段階の完了条件に含めません。\n\n';
 s+='## 受渡しと保持の規則\n\n- 保存単位を基準とし、円／万円、月額／年額、月数／年数、率の小数／％を明示的に変換する。カンマは表示時だけ付ける。\n- 建築年と建築月を年月入力へ結合する。月未登録を１月で保存し直さない。年のみの旧データは元値を保持し、編集時の月未登録の扱いを決める。\n- 物件の取得年、試算開始年、購入計画の購入年月、価格モデルの需給基準年は別値。似た年月入力へまとめて保存しない。\n- 空欄・未登録・null・０を区別する。costsのnull／未登録は概算参照で、０は実額０円。任意の保険・税の専用値と旧の月額上書きは優先順位を維持する。\n- 共有融資は会社finance、会社未設定時はportfolio.finance。物件固有のfactsへ複写しない。会社共通の費用を物件側のcostsへ勝手に移さない。\n- 評価の辞書はIDで変換する。新プレビューの配列インデックスを保存キーにしない。徒歩分数の旧保存先はfacts.assessment.stationMinutes。\n- 工事・メンテ対象・保証対象・購入計画・返済設定はIDと順序を保持する。名称だけで再紐付けせず、表示順変更で保存順／返済実行順を変えない。\n- 購入計画initialCashは円、繰上返済amountも円。新UIの万円表示との間で変換する。initialCash=nullは登録値参照、０は０円。amount=nullは他物件残金の全額指定で、０とは別。\n- 建物想定の旧newはsameAgeへ移行済み。原資propertySourceのscheduledも旧互換値として保持する。売却／家賃への暗黙の置換はしない。\n- 価格モデルmarketGrowth／scenarioShiftsは小数率。需給基準年と建築年を混同しない。ケースの加減算を切り替えるとき、他ケースの保存値を捨てない。\n- UIに表示しない既存値、未知の辞書キー、旧互換値をオブジェクトの作り直しで落とさない。ただし旧正規化が意図して除去する値は既存の移行仕様を優先する。\n\n';
 s+='## ステータスの更新方法\n\n正本は[v2-field-comparison.json](v2-field-comparison.json)です。\n\n- `status`は従来のUI有無（あり／一部／なし／相違）で、実装進捗へ流用しません。\n- `dataFields[].key`は保存パスの固定キー。`rows[].key`は旧ファイル＋ラベル。F番号は再生成時に既存番号を維持します。\n- `tracking.display`：対象IDに紐づく保存値の初期表示と再読込。\n- `tracking.update`：編集・保存・再読込後の値一致。画面内のサンプル変更だけでは完了にしません。\n- `tracking.preservation`：同時に編集しなかった値・別物件・別予測・任意値・ID等を壊さない確認（保存キー一覧で管理）。\n- `tracking.calculation`：計算処理の接続。今回はdeferred（後工程）。\n- 各タスクのstatusはnot_started／in_progress／blocked／done／deferred／not_applicable。doneはevidence配列に実装ファイル・検証内容、verifiedAtに検証日を記載する。保留理由はnoteへ記録する。\n- conditionalIssuesは特定の旧データ条件だけで未対応になる課題です。dataFieldsのdoneを、その条件の更新完了と読み替えません。\n- データ接続の主進捗はdataFieldsで管理する。同じ値の別画面表示や操作はrowsで管理する。原項目が消えた場合はretiredDataFields／retiredRowsへ履歴を退避する。\n\n```json\n{"status":"done","evidence":["実装ファイル:行","検証コマンドと保存・再読込の結果"],"verifiedAt":"2026-11-27","note":"対象ID・単位・未登録と０の確認"}\n```\n\nこの記載は更新例であり、実際の完了実績は各キーのtrackingを確認してください。再実行は `node scripts/audit-v2-fields.mjs` → `node scripts/write-v2-audit-reports.mjs`。key単位で進捗と根拠を保持します。`node scripts/check-v2-field-review.mjs`でJSON構造・参照・進捗保持を確認します。\n\n';
 s+='## 保存領域ごとの進捗\n\n| 領域 | 保存パス数 | 表示完了 | 更新完了 | 元値保持完了 |\n|---|---:|---:|---:|---:|\n';
 for(const [g,v] of Object.entries(m.dataGroups)){const a=m.dataFields.filter(d=>d.group===g);s+=`| ${v.label} | ${a.length} | ${a.filter(d=>d.tracking.display.status==='done').length} | ${a.filter(d=>d.tracking.update.status==='done').length} | ${a.filter(d=>d.tracking.preservation.status==='done').length} |\n`;}
 s+='\n## 保存キーごとの全比較\n\n「入力先あり」はUIの準備状況です。実装の完了は別欄の表示／更新／保持のステータスで確認します。型・任意・null可・元定義・単位はJSONにも保持しています。辞書の具体キーは旧の定義配列を参照し、旧費用の既知キーだけは個別行を補っています。\n\n';
 for(const [g,v] of Object.entries(m.dataGroups)){
  s+=`### ${v.label}\n\n保存先：${v.store}。共有範囲：${v.scope}。\n\n| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |\n|---|---|---|---|\n`;
  for(const d of m.dataFields.filter(d=>d.group===g))s+=`| ${esc(d.key)}<br>${ref(d.source)} | ${esc(d.ui.route)}<br>${esc(d.ui.label)}<br>${d.ui.file?ref({file:d.ui.file,line:1}):'画面での直接編集なし'} | ${uiNames[d.ui.readiness]}<br>${esc(d.savedUnit)}<br>${esc(d.ui.note)} | ${state(d.tracking.display)}／${state(d.tracking.update)}／${state(d.tracking.preservation)} |\n`;
  s+='\n';
 }
 s+='## 旧形式の読み込み経路\n\n| 旧保存先 | 正規の接続先 | 注意 |\n|---|---|---|\n'+m.legacySources.map(d=>`| ${d.path} | ${d.canonical} | ${d.rule} |`).join('\n')+'\n\n## 今回の検証範囲\n\n現行の型・保存処理・入力部品をソースで再照合しました。node scripts/check-v2-data-store.mjsで保存・再読込・未編集値の同一性・不正JSON・競合・容量エラーを確認。node scripts/check-v2-connected-inputs.mjsでテスト用の登録データを使い、各入力領域の保存・再読込、別物件／別予測の分離、ID・０／null・単位変換、1440/960/480pxを確認しました。実際の利用者のlocalStorageはツールから取得・変更していません。計算一致は未検証で後工程です。新機能の全棚卸しは[v2-new-features-and-fields.md](v2-new-features-and-fields.md)を維持し、A03〜A05の書類添付等や履歴などを既存保存値へ仮に紐付けません。全新機能の実装を通常の保存値表示の前提にしません。\n';
 fs.writeFileSync('doc/old/v2-data-connection.md',s);
 const priorities='doc/old/v2-input-connection-priorities.md';
 let p=fs.readFileSync(priorities,'utf8');
 const begin='<!-- saved-data-review:start -->',end='<!-- saved-data-review:end -->';
 const current=begin+'\n'+dataReviewSection(m)+'\n'+end;
 if(p.includes(begin))p=p.slice(0,p.indexOf(begin))+current+p.slice(p.indexOf(end)+end.length);
 else p=p.replace('## 主な入力・設定の残課題',current+'\n\n## 主な入力・設定の残課題');
 p=p.replace('今回確認した主要な入力UIの先行差分は解消しました。繰上返済も修正版04・42の20 SVGを反映済みです。次の工程では、領域ごとに実データの型・単位・共有範囲を確認して接続します。','前回列挙したFigma修正は反映済みです。ただし、今回の保存キー照合では上表の編集先・互換保存の整理が残ると確認しました。基本情報など対応先がある領域から表示・更新へ接続し、不足領域は元値を保持して保留します。計算の呼出しは次工程です。');
 fs.writeFileSync(priorities,p);
}
