import fs from 'node:fs';
import {applyDesignPresenceReview} from './lib/apply-v2-design-review.mjs';
import ts from 'typescript';
import {buildDataReview,enrichRows} from './lib/v2-data-review.mjs';

// Presence review only: a matching UI does not mean calculation/save parity.
const entries=[];
const clean=s=>s.replace(/\s+/g,' ').trim();
const textOf=n=>ts.isJsxText(n)?n.text:ts.isJsxExpression(n)?n.expression&&ts.isStringLiteral(n.expression)?n.expression.text:'':ts.isJsxElement(n)?n.children.map(textOf).join(''):'';
const configurations=new Set(['deductionFields','companyFeeFields','assessmentChecks','accountingChecks','documentItems','riskItems','costDrivers','amenityItems','monthlyExpenseItems','monthlySummaryHeaders']);
function extract(file){const text=fs.readFileSync(file,'utf8'),sf=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const add=(n,kind,label)=>{label=clean(label);if(label&&/[一-龯ぁ-んァ-ン]/.test(label)&&label.length<220)entries.push({file,line:sf.getLineAndCharacterOfPosition(n.getStart()).line+1,kind,label});};
 function visit(n){
  if(ts.isJsxAttribute(n)&&n.name.text==='label'&&n.initializer){const v=n.initializer;if(ts.isStringLiteral(v))add(n,'入力・表示ラベル',v.text);else if(ts.isJsxExpression(v)&&v.expression)add(n,'動的ラベル',v.expression.getText(sf));}
  if(ts.isJsxElement(n)){const tag=n.openingElement.tagName.getText(sf);if(['dt','th'].includes(tag))add(n,'明細・列',n.children.map(textOf).join(''));if(tag==='label'){const span=n.children.find(c=>ts.isJsxElement(c)&&c.openingElement.tagName.getText(sf)==='span');add(n,'入力ラベル',span?textOf(span):n.children.filter(ts.isJsxText).map(textOf).join(''));}}
  if(ts.isVariableDeclaration(n)&&configurations.has(n.name.getText(sf))&&n.initializer){let a=n.initializer;while(ts.isAsExpression(a)||ts.isSatisfiesExpression(a))a=a.expression;if(ts.isArrayLiteralExpression(a))for(const e of a.elements){if(ts.isObjectLiteralExpression(e)){for(const p of e.properties)if(ts.isPropertyAssignment(p)&&['label','newLabel'].includes(p.name.getText(sf))&&ts.isStringLiteral(p.initializer))add(p,n.name.getText(sf),p.initializer.text);}else if(ts.isArrayLiteralExpression(e)&&e.elements[1]&&ts.isStringLiteral(e.elements[1]))add(e,n.name.getText(sf),e.elements[1].text);else if(ts.isStringLiteral(e))add(e,n.name.getText(sf),e.text);}}
  ts.forEachChild(n,visit);
 }visit(sf);
}
for(const file of fs.readdirSync('src').filter(f=>f.endsWith('.tsx')))extract('src/'+file);
for(const file of ['calculator.ts','management.ts','propertyAssessment.ts','monthlyBreakdown.ts','periodSummary.ts'])extract('src/'+file);
const extra=(file,labels,kind='動的な表・操作')=>labels.forEach(label=>{const text=fs.readFileSync('src/'+file,'utf8'),pos=text.indexOf(label);entries.push({file:'src/'+file,line:pos<0?null:text.slice(0,pos).split('\n').length,kind,label});});
extra('CompanyFinanceEditor.tsx',['自己資金（頭金）','借入金利','返済期間']);
extra('Projection.tsx',['試算開始年（１月開始）','試算期間','開始年','終了年','１回の変動幅（ポイント）','楽観的予測・悲観的予測の比較','年間収支・累計収支・各年末売却時の総損益','本業の税効果込み・なしの切替']);
extra('AnnualSummaryTable.tsx',['年／築年数・年齢（年末）','年内金利（最小～最大）','月額家賃','残り償却年数（年末）','資産合計（年末・BSと同じ）','年間収支（不動産投資のみ）','累計収支（初期自己負担控除済み）','本業所得税等の増減（支払年）','本業住民税の増減（支払年）','税額増減の累計（所得税＋住民税のみ）','年末残債','売却手取り（該当年のみ）','年次詳細']);
extra('Simulator.tsx',['表面利回り','実質利回り','管理費','修繕積立金','その他の費用','運営費用 合計','所得税の還付増加見込み','残り償却期間','所得税の負担軽減','翌年度住民税の軽減','減価償却による税負担軽減','月々のお金の流れ','家賃収入','空室による収入減','ローン返済','手元に残るお金','火災・地震保険の毎月積立','固定資産税等の毎月積立','メンテ計画の積立額','積立後に使えるお金','試算を書き出す・読み込む']);
extra('PropertyList.tsx',['物件名','物件種別／戸数','修繕・管理の比較評価','書類・その他の懸念','設備・入居条件','委託先','ローン・空室率','価格','家賃','表面利回り','実質利回り','月額収支','売却時総損益','初期自己負担','掲載元を開く','削除']);
extra('MultiInvestmentView.tsx',['年間CF（購入自己負担を含む）','年間収支（③と同じ基準）','累計収支','繰上返済なしの場合の線','年末残債合計','オーナー拠出分の累計','他物件からの充当を含む累計','購入時期・売却時期の築年数','物件ごとのBS／PL／CF明細']);
extra('OwnerContributionPie.tsx',['頭金・購入諸費用・取得税・利息・運営費など費目別のオーナー拠出','指定年までの費目別累計・割合・多い順','家賃の元金→利息への優先充当']);
extra('MansionExitReference.tsx',['データ期間・出典リンク・元データSHA-256','採用モデル・観測築年範囲','購入時・売却時築年の近傍件数','学習件数・検証件数','未算定理由・外挿・支持不足の表示']);
extra('GrossYieldCalculator.tsx',['価格・賃料の連動スライダー','掲載価格・賃料へリセット','価格・賃料一覧のページ切替']);
extra('LoanSaleTableView.tsx',['借入金利','月返済額','年間返済額','年間利息','年間元金返済','残高','月額賃料（満室）','同利回りでの売却価格','売却価格別マトリクス・ROI色分け','比較セルの年月・売却割合を③へ反映','築20年境界・年齢・左右同期スクロール']);
extra('MonthlyCashFlowChart.tsx',['メンテ積立金残高','メンテ費の実費・積立金からの実支払い','月別／年別の家賃線と費目別積上げ棒グラフ','全期間の月別内訳をExcel用にコピー']);
extra('PdfExportDialog.tsx',['選択物件／全登録物件の出力','楽観・悲観両予測をまとめたPDF','物件比較・利回り一覧・ローン売却表の収録']);
extra('MultiInvestmentDetailsCopyButton.tsx',['全期間・全物件・BS／PL／CFのExcel明細コピー（年月／物件名／区分／項目／階層別金額列）']);
extra('StatementCopyButton.tsx',['BS／PL／CFを階層別金額列へExcelコピー']);
extra('PurchasePlanToolbar.tsx',['新規プラン','プランを複製','プラン削除','プラン保存']);

const A=(routes,place,note='同じ概念の入力・表示枠あり。表示・更新・計算の進捗はtrackingを参照。')=>({status:'あり',routes,place,note});
const P=(routes,place,note)=>({status:'一部',routes,place,note});
const N=(routes,place,note)=>({status:'なし',routes,place,note});
const D=(routes,place,note)=>({status:'相違',routes,place,note});
function review(r){const f=r.file.split('/').at(-1),l=r.label;
 switch(f){
 case 'SchedulePreviewButton.tsx':case 'InflationPreviewButton.tsx':return A('/v2/scenario-settings /v2/settings','期間別の適用結果ダイアログ','年月・改定前後・対象物件・費目別月額を受け取る表。数値は固定例で、計算接続は未実施。');
 case 'AnnualStatementsView.tsx':
  if(/本業の税効果|住民税の支払い方法|税効果込み/.test(l))return A('/v2/cf','税効果ON/OFF・徴収方式の表示枠','操作はUIプレビュー。計算接続は別作業。');
  if(/物件価値|預金（|メンテ積立金（|年末のメンテ積立|資産合計|ローン残債|純資産|今年の積立|メンテ費の支払い|積立戻し/.test(l))return A('/v2/bs /v2/cf','購入価格基準BS・独立した預金と積立・内部振替明細');
  if(/更新料収入|必要経費合計|不動産取得税|不動産所得/.test(l))return A('/v2/pl','更新料・費目別経費・取得税・必要経費合計・不動産所得');
  if(/累計現金増減|営業CF|この年の現金増減|保有中の年間CF|固定資産税|火災・地震保険|売却代金|売却諸費用|売却時の残債|翌年度住民税/.test(l))return A('/v2/cf','直接入出金・購入売却・納税年・未払の明細');
  if(/損益通算|減価償却なし|計上することで|復興特別|今年の所得税|今年の住民税|calendarYear-|本業の税効果|住民税の支払い方法|税効果込み/.test(l))return N('/v2/tax-effects /v2/cf','初年度・翌年の簡略税効果／CF','土地利息調整、償却なしとの税額比較、復興税込みの税額、個人税CFへの加算、納税年の繰越・徴収方式はない。');
  if(/本業所得税|本業住民税|所得税・住民税の増減|減価償却を含めた税額|翌年度住民税/.test(l))return P('/v2/tax-effects','税負担の軽減例','初年度と翌年の固定例のみ。任意年度の税額増減明細はない。');
  if(/物件価値|預金（|メンテ積立金（|年末のメンテ積立/.test(l))return D('/v2/bs','資産の部','旧は購入価格で物件価値を表示し預金と積立金を別資産にする。新は土地・償却後建物と現預金内数の積立で表示。');
  if(/資産合計|ローン残債|純資産/.test(l))return A('/v2/bs','BSの合計・残債・純資産','同名概念の枠あり。ただし物件評価・積立の内訳定義が旧と異なり金額一致は未検証。');
  if(/今年の積立/.test(l))return A('/v2/cf','うち内部積立');
  if(/メンテ費の支払い|積立戻し/.test(l))return N('/v2/bs /v2/cf','積立の関連表示','積立の実費取崩し・売却時の戻しの明細がない。');
  if(/満室時の年間家賃|空室による収入減/.test(l))return A('/v2/income-details','満室家賃・空室率の月額／年額');
  if(/更新料収入/.test(l)&&!l.includes('statement.'))return P('/v2/renewal-costs','年額平均の更新料収入','更新料設定に年額平均はあるが、PL・CFの実収入の独立行はない。');
  if(/必要経費合計|不動産取得税/.test(l))return N('/v2/pl /v2/tax-effects','PL／初年度費用（関連表示）','旧の取得税単独費用・必要経費合計の階層行はない。取得費用当期振替11.6万円は同じ項目とは扱わない。');
  if(/不動産所得/.test(l))return P('/v2/pl /v2/tax-effects','当期損益・不動産所得','概念表示はあるが、新は取得費用の当期振替を含む別の固定例。旧の税務PLと同じ構成ではない。');
  if(/初期自己負担を差し引いた|累計現金増減|運営・売却の累計/.test(l))return D('/v2/annual /v2/sale-basis','累計CF・売却総損益','旧の初期費用控除済み現金累計と新の積立後CF累計・総損益の扱いが異なる。');
  if(/初期自己負担|購入時の自己負担/.test(l))return A('/v2/sale-basis','初期自己負担');
  if(/資産・収支一覧の表示単位/.test(l))return P('/v2/annual /v2/monthly','年次・月次の別ページ','同一データからの集約切替は未接続。');
  if(/選択売却年の譲渡所得税|売却代金|売却諸費用|売却時の残債/.test(l))return P('/v2/sale-basis','売却時の現金の流れ','売却時総額の表示はあるが、個別年の発生・入出金と税金の支払年の区別はない。');
  if(/固定資産税|火災・地震保険/.test(l))return P('/v2/operating-basis /v2/income-details','運営費の平均・年額','費目の額はあるが、旧の四期税払・複数年一括保険の実際の支払年のCFではない。');
  if(/営業CF|この年の現金増減|保有中の年間CF/.test(l))return D('/v2/cf','間接法の営業CF・現金増加','旧の支払年に基づく直接入出金表と新の当期損益への非現金加算の固定例は同じ明細構成ではない。');
  return A('/v2/pl /v2/cf /v2/income-details','家賃・運営費・利息・元金・償却の基本行');
 case 'BuildingAllocationFields.tsx':return A('/v2/conditions /v2/depreciation','共有持分の分子・分母／土地の平均単価（円/㎡）／建物消費税額（円）','独立した数値欄と単位を共通部品で統一。未登録・０・小数・エラー値を保持。計算・保存は未接続。');
 case 'BuildingDetails.tsx':if(/取得・賃貸開始年|法定耐用|償却終了|残り償却/.test(l))return A('/v2/conditions /v2/depreciation','取得年・法定耐用年数・償却終了年・残年数','取得年は独立入力、その他構造の耐用年数は条件画面で入力。結果欄は読取専用で計算未接続。');if(/経過期間|取得後の償却期間/.test(l))return P('/v2/depreciation','築年数／設定した償却期間','旧の取得時経過月数・中古簡便法による期間の詳細と一致しない。');if(/総戸数|地上階数|最寄り駅|徒歩/.test(l))return A('/v2/conditions','最寄り駅・徒歩分数・建物総戸数・地上階数の独立欄','文字列と数値を分離。単位・数値範囲・空欄を保持する入力先あり。実データ・保存は未接続。');return A('/v2/conditions /v2/depreciation','基本情報／償却設定');
 case 'CompanyFinanceEditor.tsx':if(/紹介銀行/.test(l))return A('/v2/finance-conditions','紹介銀行名・融資プラン','会社共通・任意200文字。保存未接続。');if(/初期値/.test(l))return N('/v2/finance-conditions','融資条件（関連画面）','銀行名の入力先は補完済み。償却残期間から返済期間を自動設定する方式の選択欄はない。年数の手入力とは別の保存条件。');return A('/v2/finance-conditions','管理委託先共通の融資・運用条件','修正版15で委託先共通の入力・対象物件と物件別結果を分離。共有の文言差分は解消。');
 case 'CostInflationEditor.tsx':return A('/v2/settings','全物件共通の期間別費用スケジュール','開始・終了・終了なし、管理費と修繕積立金の独立した間隔・上昇率、追加削除・適用結果の枠あり。');
 case 'DeductionEditor.tsx':return A('/v2/settings','所得から差し引かれる金額・税別控除合計','修正版33・33a〜cで項目別の税別入力、同額参照、未分類、合計を表示。実保存・税額計算は未接続。');
 case 'GrossYieldCalculator.tsx':return N('/v2/sale-basis','利回り維持の参考価格のみ（関連表示）','旧④の目標表面利回り、価格・家賃の連動試算、一覧・ページ切替に相当する画面はない。参考売却価格は代替にならない。');
 case 'InflationPreviewButton.tsx':case 'SchedulePreviewButton.tsx':return N('/v2/scenario-settings','変動スケジュール（関連画面）','年ごとの改定前後・適用年月のプレビュー表がない。');
 case 'IntegratedForecastChart.tsx':return P('/v2/timeline','累計CF・年末売却総損益の別々の図','旧の年間収入・支出・CF線＋累計CF・売却時累計の統合グラフはない。構成要素の一部のみ。');
 case 'InvestmentOutlayChart.tsx':return P('/v2/purchase-plan/contributions','表示時点（2037/2036/2042のみ）','年末累計を指定する概念あり。全期間任意年の費目別表示には未対応。');
 case 'LoanSaleTableView.tsx':return N('/v2/timeline /v2/finance-conditions','売却時点比較／融資条件（関連画面）','旧⑤のローン返済年表・売却価格別マトリクス・表示切替・セル反映・ROI着色・同期スクロールは存在しない。');
 case 'ManagementCompanyEditor.tsx':if(/会社ごとのメモ/.test(l))return A('/v2/companies/edit','会社ごとのメモ');if(/従来の/.test(l))return N('/v2/companies/edit','会社条件（関連画面）','会社メモ／旧方式の物件別管理委託費の上書き欄はない。');if(/月額固定/.test(l))return A('/v2/companies/edit','管理委託費の割合／固定金額','満室時賃料の割合と円/月を分離。方式変更でも非適用値を保持。保存は未接続。');return A('/v2/companies /v2/companies/edit /v2/finance-conditions','管理会社・委託費');
 case 'MansionExitReference.tsx':if(/経年維持率|参考下限|支持状況|学習件数/.test(l))return A('/v2/sale-reference','モデルの根拠（デモ）');if(/ケース|市場計算|基準年|市場年率|価格弾力性|物件区分/.test(l))return /加減算/.test(l)?P('/v2/sale-reference','手入力時のケース加減算','選択中ケースの１欄のみ。ケース別３値を同時編集する表ではない。'):A('/v2/sale-reference','地域モデルの条件');if(/未算定理由/.test(l))return P('/v2/sale-reference','警告文のみ','理由表示の説明はあるが、未算定・外挿・支持不足の実状態画面はない。');return N('/v2/sale-reference','モデルの根拠（関連画面）','市場倍率・価格維持率・下落額・年平均下落率・詳細な支持件数／出典メタデータ等は省略。学習検証件数・モデル版のみ表示。');
 case 'MansionPropertyFields.tsx':return A('/v2/conditions /v2/sale-reference','購入地域','旧と同じmansionRegionsの20分析区分＋未選択を参照。モデル詳細は参照表示、実データ・推論は未接続。');
 case 'MonthlyCashFlowChart.tsx':if(/本業の税効果/.test(l))return N('/v2/income-details','家賃・支出明細','本業税効果を表示する切替と税金明細はない。');if(/グラフ|積立金残高|実支払/.test(l))return N('/v2/income-details /v2/monthly','表形式の収支（関連画面）','費目別積上げ棒・家賃線、メンテ積立残高・実費・取崩しの詳細はない。');if(/Excel/.test(l))return P('/v2/export','Excel用コピー','出力設定UIのみ。全期間の符号・階層列TSVを作成する処理は未接続。');return P('/v2/income-details /v2/annual /v2/monthly','表示年／平均・年額・月別の切替','月次・年次の枠は別画面にあるが、旧の全期間グラフと任意年月の内訳選択ではない。');
 case 'MonthlySummaryTable.tsx':case 'AnnualSummaryTable.tsx':case 'periodSummary.ts':if(/金利|償却|年齢|税額|本業|資産合計/.test(l))return N('/v2/annual /v2/monthly','収支・残債一覧','旧のこの列に対応する新一覧列がない。BSの資産合計や基本情報の家賃表示は一覧列の代替に数えない。');if(/売却手取り/.test(l))return P('/v2/sale-basis','売却手取り','根拠画面にあるが、年次・月次の該当年月の列はない。');if(/累計収支/.test(l))return D('/v2/annual /v2/monthly','累計CF','旧は初期自己負担控除済み。新は積立後CFの単純累積例で初期費用を除く。');return A('/v2/annual /v2/monthly','年次・月次の収支表');
 case 'MultiInvestmentView.tsx':if(/不動産取得税|更新料収入|必要経費合計|小計|物件ごとの|物件価値|預金|積立金|純資産|資産合計/.test(l))return A('/v2/purchase-plan/statements','物件別の購入価格基準BS・費目別PL・直接CF・階層別小計');if(/本業の税効果|通常年/.test(l))return N('/v2/purchase-plan','全体グラフ','税効果のON/OFF、通常年を拡大するチェックはない。');if(/使う予測/.test(l))return A('/v2/purchase-plan','使用する予測・結果の予測名バッジ','楽観・標準・悲観を選択し表示が連動する。計算・保存は未接続。');if(/不動産取得税|更新料収入|必要経費合計|小計|物件ごとの/.test(l))return N('/v2/purchase-plan/statements','集約BS・PL・CF','取得税・更新料・必要経費階層・物件別財務明細が省略されている。');if(/物件価値|預金|積立金|純資産|資産合計/.test(l))return D('/v2/purchase-plan/statements','BS','旧は保有物件を購入価額で表示し積立金を別資産とする。新は土地・建物帳簿価額と現預金の内数で表示。');if(/年間CF|年間収支|累計収支/.test(l))return P('/v2/purchase-plan /v2/purchase-plan/statements','年間CF・累計CF','登録購入月の初期費用を含む旧系列と同じ定義ではない。新グラフは固定棒、累計タブも系列計算しない。');if(/売却時期/.test(l)&&l==='売却時期')return P('/v2/purchase-plan/property','売却年月','登録の売却条件を使う／プラン指定へ切替える選択肢はない。');if(/年目/.test(l))return P('/v2/purchase-plan/statements','年度','年目・年齢・築年の一覧列はない。');return A('/v2/purchase-plan /v2/purchase-plan/property /v2/purchase-plan/transfers /v2/purchase-plan/statements','予定・充当・集約財務明細');
 case 'OwnerContributionPie.tsx':return D('/v2/purchase-plan/contributions','オーナー自己拠出 vs 他物件売却の２区分','旧は家賃を元金→利息へ優先充当した後の持ち出しを費目別に分類する円グラフ。新は資金源２区分で、費目別内訳・多い順・家賃配賦ルールがない。');
 case 'PdfExportDialog.tsx':if(/全登録|出力する物件/.test(l))return P('/v2/export','出力対象','選択肢は中野と購入プランの２例で、全登録物件をまとめる選択肢はない。');if(/両予測|比較・利回り/.test(l))return N('/v2/export','PDFプレビュー','楽観・悲観を一括収録する指定、④⑤や確認記録等の収録範囲がない。');return P('/v2/export','年次・月次を含めるチェック','含めるUIはあるが、全期間全明細の実出力は未接続。');
 case 'PeriodicExpenses.tsx':return A('/v2/conditions','独立した保険・固定資産税・その他費用','保険の月額／年額／複数年総額・対象年数、年税額、月額換算の枠、概算へ戻す操作を反映。実データ・計算結果は未接続。');
 case 'PeriodSwitch.tsx':return P('/v2/annual /v2/monthly /v2/income-details','年次／月次の別ページ','表示単位の概念あり。同一データの年・月集約を切り替える処理は未接続。');
 case 'PlanPrepaymentEditor.tsx':return A('/v2/purchase-plan/transfers','原資・実行年月・金額・頻度・終了年月・設定追加削除','修正版42でオーナー追加資金と他物件の売却／家賃を切替。自動時期・充当額は読取専用。計算・実保存は未接続。');
 case 'PrepaymentFundingAmount.tsx':return A('/v2/purchase-plan/transfers','充当額・未充当額・他の返済先への充当済み額の内訳','修正版42で読取専用の内訳と算定済み０円の理由枠を追加。実際の金額計算は未接続。');
 case 'Projection.tsx':if(/想定売却価格（購入価格に対する割合）|売却価格の割合（この物件）/.test(l))return A('/v2/scenario-settings','予測別の売却価格割合','登録値の表示・入力・保存を接続。金額換算・売却損益の計算は後工程。');if(/^(見直し間隔|終了年を設けない|開始年|終了年|１回の変動幅（ポイント）)$/.test(l))return A('/v2/scenario-settings','物件・予測別の期間別金利スケジュール');if(/試算開始|試算期間/.test(l))return A('/v2/scenario-settings','試算期間と予測の対象');if(/NISAの想定/.test(l))return A('/v2/settings /v2/nisa','NISA想定利回り');if(/年末|用意した自己資金|投資元本|投信評価額|待機現金|運用利益/.test(l))return D('/v2/nisa','NISA比較','旧は年別の投資枠・待機現金・追加持ち出しを考慮。新は追加投資なし・上限考慮なしの単純複利サンプル。');if(/売却する時期/.test(l))return A('/v2','売却年月');if(/売却価格|諸費用/.test(l))return P('/v2 /v2/sale-basis','想定売却価格・売却諸費用','旧の購入価格比%入力は円額に変更。売却諸費用は表示のみで編集欄がない。');if(/予測/.test(l))return A('/v2 /v2/scenario-settings','楽観・標準・悲観の選択・比較欄','３ケースの方針は決定済み。修正版24で対象と共有範囲を明示。標準の計算・旧データ引継ぎは未接続。');if(/年間収支・累計/.test(l))return P('/v2/timeline','各系列の別グラフ','税効果込み／なしの６系列比較ではない。');if(/通常年|税効果|減価償却累計|減価償却後|課税譲渡|所得税／/.test(l))return N('/v2/timeline /v2/sale-basis','売却・税効果の関連画面','旧のこの切替・譲渡税の算定内訳がない。合計の固定税額しか表示しない。');return N('/v2/scenario-settings','年率単一欄（関連画面）','開始終了年・見直し間隔・１回変動幅・終了なし等の期間別スケジュール項目はない。');
 case 'PropertyAssessmentEditor.tsx':if(/最低|期末残高|年末残高/.test(l)||['積立収入','修繕支払'].includes(l))return N('/v2/assessment','長期資金計画の結果ダイアログ','入力枠は対応済み。計算結果のグラフ・年次明細は後工程。');return A('/v2/assessment','修正版14の基本情報・確認状態・根拠・長期資金計画','既存定義の確認項目と資金計画の入力枠を保持。実データ・採点・資金推移・保存は未接続。');
 case 'PropertyToolbar.tsx':return P('/v2/compare','一覧から条件・結果へ','旧の全画面上部の選択物件プルダウンはない。サイドバーは固定の中野表示。');
 case 'PurchasePlanToolbar.tsx':return A('/v2/purchase-plan /v2/purchase-plan/plans','プラン選択・名称・新規複製削除保存（プレビュー）');
 case 'RenewalFields.tsx':return A('/v2/renewal-costs','固定金額／新家賃の月数・更新間隔（月数）','１～600か月。18か月・小数の更新料、会社受取割合の参照欄を保持。');
 case 'RentScheduleEditor.tsx':return A('/v2/scenario-settings','期間別の家賃改定','２年ごとの割合／千円、開始終了年・終了なし・上限率・基準額・追加削除の枠あり。');
 case 'RepairPlanEditor.tsx':return A('/v2/maintenance','旧メンテ予定（互換設定）','修正版16の９原本で内容・初回／２回目の年月金額、２回目有無、個別削除とエラー・期間外の表示先に対応。算出結果の基本枠は既存表示へ接続予定で計算・実保存は未接続。');
 case 'RepairTargetPlanEditor.tsx':return A('/v2/settings/maintenance-master','全物件共通の対象・適用種別・築年・周期・単価','修正版34で行の追加削除と各入力枠に対応。実保存・全物件への適用は未接続。');
 case 'RepairWarrantyEditor.tsx':return A('/v2/maintenance','物件別台数・物件単位保証・対象別補償と故障予定の表示枠','修正版16で月額／年額保証料、全額／１台１故障上限、補償対象を入力。予定と負担の結果は表示先のみで計算未接続。');
 case 'SaleResult.tsx':if(/ROI|投資総額|物件購入価格|運営費（|売却月までのローン利息/.test(l))return N('/v2 /v2/sale-basis','ROIの結果欄はあるが投資総額の内訳欄は不足','サンプル数値は比較対象外。旧計算済みの投資総額・費目別の保有累計を表示する専用内訳がない。');if(/CCR|CCRの分子|追加持ち出し|自己投資額/.test(l))return N('/v2 /v2/sale-basis','CCRの結果欄はあるが自己投資額の内訳欄は不足','サンプル数値は比較対象外。売却選択月の分子・追加持ち出し・自己投資額合計の専用表示がない。');if(/未払|累計運営費|累計ローン|累計家賃/.test(l))return N('/v2/sale-basis','累計CFの総額','未払固定資産税や家賃・費用・返済別の保有累計はない。');return A('/v2/sale-basis /v2','初期負担・売却手取り・累計CF・総損益の基本内訳');
 case 'Simulator.tsx':if(/年間減価償却費/.test(l))return A('/v2/depreciation','年間減価償却費の手入力','auto/manual/none切替。非適用の手入力額を保持。計算保存は未接続。');if(/必要経費の要件/.test(l))return A('/v2/depreciation','修繕積立金の経費算入チェック');if(/費用の内容/.test(l))return A('/v2/conditions','その他費用の内容');;if(/一棟.*家賃|家賃.*一棟/.test(l))return P('/v2/conditions','家賃','一棟全体の家賃を扱う明示的な入力モードはない。');if(/建物全体の規模|必要経費の要件|費用の内容|還付.*減価|減価償却による税負担/.test(l))return N('/v2/conditions /v2/tax-effects','関連欄','建物規模比較の手動区分／修繕積立金の経費算入ON/OFF／その他費用の内容／償却だけの税効果の独立欄はない。');if(/副業の年間/.test(l))return A('/v2/settings','副業の年間売上・年間経費・副業所得','売上と経費を独立入力し、差引額をプレビュー表示する。実計算・保存は未接続。');if(/戸数/.test(l))return A('/v2/conditions','物件種別別の建物全体の戸数','区分ではマンション全体の総戸数、一棟では一棟全体の戸数を独立した数値欄へ表示。実保存は未接続。');if(/試算を書き出す/.test(l))return N('/v2/export','出力UI（関連）','試算データJSONの書出し・読込みはない。PDF/Excelは別機能。');if(/⑤/.test(l))return N('—','—','⑤ローン返済・売却比較に相当する新画面がない。');if(/残り償却/.test(l))return N('/v2/depreciation /v2/tax-effects','償却設定・税効果','初年度・翌年の残り償却期間・償却終了年を表示しない。');if(/毎月積立|空室による収入減|メンテ計画の積立額/.test(l))return P('/v2/income-details /v2/operating-basis /v2/maintenance','費用・内部積立','空室減と内部積立はあるが保険・税の毎月留保額を分けた資金フロー表示はない。');return A('/v2/conditions /v2/depreciation /v2/operating-basis /v2/tax-effects /v2/settings /v2','基本条件・購入費用・月次フロー・税効果');
 case 'PropertyList.tsx':if(/修繕・管理|書類・その他|設備・入居/.test(l))return P('/v2/compare/financing','評価・書類・設備概要','旧の点数・確認率・懸念件数・設備26項目の内訳はない。');if(/ローン・空室/.test(l))return A('/v2/compare/financing','銀行・頭金・金利・返済期間の登録値・空室率','保存値を一覧へ表示。借入額や実効返済期間の算出は後工程。');if(/掲載元/.test(l))return A('/v2/compare','掲載元を開く','登録されたHTTP(S)のURLを開くリンクを接続。');if(/戸数/.test(l))return A('/v2/compare','物件種別と戸数の独立列','保存データを一覧へ表示。');return A('/v2/compare /v2/compare/cashflow /v2/property-actions','比較一覧・物件操作');
 case 'MultiInvestmentDetailsCopyButton.tsx':case 'StatementCopyButton.tsx':return P('/v2/export','Excel用コピーのプレビュー','階層別金額列・全期間のデータ生成は未接続。実際に同じデータをコピーできるという判定ではない。');
 case 'calculator.ts':return A('/v2/settings','申告書項目別の所得税・住民税控除','旧の控除区分定義を参照する13区分（未分類は該当状態のみ）。実データ移行・保存・税効果は未接続。');
 case 'management.ts':return A('/v2/companies/edit /v2/renewal-costs','会社共通の費用８項目','旧companyFeeFieldsを共通参照。円／募集・撮影・更新・契約・退去１回と税理士年額を分離。実保存・計算は未接続。');
 case 'propertyAssessment.ts':return A('/v2/assessment','修正版14の既存定義に対応する個別項目','修繕・管理、会計５項目、維持費９項目、書類７区分、リスク７項目、設備26項目を既存カタログから表示。確認状態・メモ・対象外理由・予算確認の入力枠あり。計算・実保存は未接続。');
 case 'monthlyBreakdown.ts':if(/固定資産税/.test(l))return A('/v2/income-details /v2/operating-basis','固定資産税等');if(/税|保証料|実費/.test(l))return N('/v2/income-details','収支の簡略表','税理士の費用は会社設定にあるが、明細の独立列はない。個人税・譲渡税分割・保証料・メンテ実費の月別行もない。');return A('/v2/income-details /v2/operating-basis','家賃支出・運営費の項目');
 default:return N('—','—','対応する新画面上の独立項目を確認できない。');
 }
}
const previous=fs.existsSync('doc/v2-field-comparison.json')?JSON.parse(fs.readFileSync('doc/v2-field-comparison.json','utf8')):{};
const rows=enrichRows([...new Map(entries.filter(r=>!['万円','円','削除','年','月'].includes(r.label)).map(r=>[[r.file,r.label].join('|'),r])).values()].map(r=>({...r,...review(r)})),previous);
applyDesignPresenceReview(rows);
const dataReview=buildDataReview(previous);
fs.mkdirSync('doc',{recursive:true});fs.writeFileSync('doc/v2-field-comparison.json',JSON.stringify({...previous,...dataReview,rows,retiredRows:[...(previous.retiredRows??[]),...(previous.rows??[]).filter(r=>!rows.some(n=>n.key===(r.key??r.file+'|'+r.label)))]},null,2)+'\n');
const csv=[['ID','旧実装','行','分類','旧項目','UI判定','新画面URL','新画面の箇所','差分・制限','工程','表示接続','更新接続','計算接続','進捗キー'],...rows.map(r=>[r.id,r.file,r.line,r.kind,r.label,r.status,r.routes,r.place,r.note,r.phase,r.tracking.display.status,r.tracking.update.status,r.tracking.calculation.status,r.key])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');fs.writeFileSync('doc/v2-field-comparison.csv','\uFEFF'+csv+'\r\n');
const dataCsv=[['保存キー','領域','共有範囲','保存先','型','任意','保存単位','入力UI準備','新画面','新入力の箇所','接続上の注意','表示','更新','元データ保持'],...dataReview.dataFields.map(d=>[d.key,d.label,d.scope,d.store,d.type,d.optional,d.savedUnit,d.ui.readiness,d.ui.route,d.ui.label,d.ui.note,d.tracking.display.status,d.tracking.update.status,d.tracking.preservation.status])].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');fs.writeFileSync('doc/v2-data-connection.csv','\uFEFF'+dataCsv+'\r\n');
const count=Object.fromEntries(['あり','一部','なし','相違'].map(s=>[s,rows.filter(r=>r.status===s).length]));console.log(JSON.stringify({rows:rows.length,count}));
