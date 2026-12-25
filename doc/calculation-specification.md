# 現在の計算仕様

## 画面21のPL表示（最終更新：2026-12-24）

Pl21Page／pl21ModelはannualStatementsのPL所得・期間按分経費と既存classifiedPlAmountsの区分を参照し、表示先で税やPL総額を再算定しない。3指標は円を10000で割って小数1桁の万円、明細・従来Excelコピーは円をMath.round。元金と内部積立は経費外、PLはメンテ実費を計上する。売却別表の売却代金・諸費用・所得税／住民税の発生額はsoldの当年行、支払額はannualCashFlowsの普通徴収・本業税除外を参照し、発生額・支払額を合計しない。賃貸所得へ混ぜない。計算式・CFの実支払時期・V1・PDF・従来Excelの内容は変更しない。検証：scripts/check-v2-21-alignment.mjsの通常画面と旧TSV契約照合。


最終更新：2026-12-24（画面21のPL表示・売却別表を追記、画面20の表示変更を追記、画面19の共通月次参照と丸め・集計を追記）。その他の確認日：2026-12-08。現行コードの挙動を説明する。税制・価格予測の妥当性を新たに外部検証した文書ではない。詳細な係数・控除表・既定値はリンク先のコードを確認する。

## 画面19の月次参照（2026-12-22）

月次42列はmonthly19Dataの共通スナップショットをそのまま使用する。列のグループと初期スクロール位置だけを変更し計算式は維持。サマリーは表示年の共通3区分年額、期間計は表示月の合計、年内累計は末尾月の年初来値。金額は表示時に円整数四捨五入、金利は小数2桁、償却年数は最大小数2桁で途中丸めなし。売却手取り列は設定月のみの譲渡税精算前、譲渡税CFと本業税参考列は従来の支払月。内部振替・実費の二重計上はしない。実装：Monthly19Page.tsx、monthly19Data.ts。検証：scripts/check-v2-19-alignment.mjs、src/v2ResultForecast.test.ts。V1・年次・Excel・PDFの計算に変更なし。

## V2標準シナリオと画面18の表示（2026-12-22）

calculateV2PropertyResultsの任意第3引数にstandard／optimistic／pessimisticを受ける。未指定は従来の保存予測を使う。standardProjectionは物件の現行projection（なければ共通projection）の開始年・期間・売却時期・諸費用を保持し、rentGrowth／rentGrowthAmount／rateStep／managementInflation／reserveInflationを0、rentPeriods／ratePeriods／inflationPeriodsを空配列、salePriceRatioを100にする。standardPropertyは空室・管理費上昇・修繕積立金上昇リスクをfalseにする。確定済み費用計画と修繕、返済、償却、購入売却・税の時系列は保持する。標準でも未確定の概算費用が3区分のシミュレーション側に残ることがある。元データを変更しない。V1の2予測・共通計算式と保存値は維持する。

画面18はannual18Dataの円スナップショットを表示し、単位は列定義を正本とする。万円列は円÷10000の後に表示時小数1桁、円列は表示時整数四捨五入。負の0.0は表示しない。主CF・累計・売却／譲渡税の時期と本業税効果の参考表示を維持する。47の標準TSVも同じ標準soldをannualProjectionTsv／monthlyBreakdownTsvへ渡す。PDF・購入計画に標準計算を追加していない。

実装：src/v2ResultForecast.ts、src/v2PropertyResults.ts、src/v2Export47.ts、Annual18Page.tsx。検証：src/v2ResultForecast.test.ts（V1不変、年次/月次一致、標準コピー）、scripts/check-v2-18-alignment.mjs、468単体テスト・本番ビルド。

## 画面17の表示アダプタ（2026-12-21）

timelineForecast.ts の timelineSaleCandidates は holding の年末スナップショットを抽出する。候補は指定開始年から5年刻みと終点年。残債 balance、譲渡税控除後の売却手取り saleNetAfterTransferTax、総損益 saleProfitAfterTransferTax、累計CF cumulativeInvestment を参照し、画面内で売却額や税額を再計算しない。グラフは従来の sold／holding の統合5系列を維持する。表の累計は継続保有、グラフの累計は実売却反映であることを画面に明記する。3指標と比較表は円を10000で割ってから小数1桁の万円表示、内訳は円の四捨五入。内部値・CF/PL・丸め順序・Excel/PDFに変更はない。検証入口：src/timelineForecast.test.ts、scripts/check-v2-17-alignment.mjs、check-v2-17-data.mjs。

## 処理の入口・計算単位

画面13の独立編集は廃止し、旧 `/v2/financing` は画面15 `/v2/finance-conditions` へ転送する。頭金・金利・返済年数・空室率・銀行・借入組込の会社共通／未設定時共通の保存先、旧データ互換、計算式・丸め・月次／年次・Excel/PDFの参照値は変更しない。スキーマ変更・データ移行は不要。実装：next.config.ts、src/v2/common/forms/SharedDataPages.tsx。検証：scripts/check-v2-financing-redirect.mjs（会社金利の保存・再読込・閲覧時データ保持）。

- 単体：[calculateV2PropertyResults](../src/v2PropertyResults.ts) → `withSharedFinance` → `calculate`（通常月目安）／`projectCashFlow`（保有継続・売却反映）→ 財務・表示アダプタ。
- 購入計画：[calculateV2PurchaseResults](../src/v2PurchaseResults.ts) → [multiInvestment](../src/multiInvestment.ts)。通常計画・繰上返済なし・１件目参考を区別。個別物件の結果の単純合算で税額を求めない。
- PDF：[reportData](../src/reportData.ts)／[reportHtml](../src/reportHtml.ts)。Excelは各TSV共通関数。画面で独自の再予測をしない。
- 金額は計算内部では円。購入価格・頭金・購入諸費用等は保存時に万円のものがあり、計算入口で×10000。率はUI／保存で％、演算時に÷100（価格モデル入力は小数率）。

## 起算日・保有期間・丸め

[purchaseTerms](../src/purchaseTerms.ts)：購入確定日があれば全計算の起点とし、計画の購入年月も優先固定する。未登録は既存の試算開始条件を維持。旧の取得年だけの登録は１月１日扱い。取得日と試算開始日を勝手に同一保存キーに統合しない。

購入初月は購入日を含む残日数÷その月の日数。家賃・月額管理費・修繕積立金・委託費・税理士費用・その他・月払い保証料に適用。ローン返済、一括保険、税、初期自己負担、内部積立には日割りしない。保有期間は月単位、売却は月末。取得前の暦月は０、売却後は家賃・通常費用０だが未払税・譲渡税の精算月は残す。

途中で一律の円丸めはしない。空室損失、契約上の委託料・更新料等は各共通関数の所定位置で丸め、表示／TSVは円へ丸める。TSVの階層合計と円明細に差があれば明示的な端数調整行を出す。

## 家賃・更新料・金利

| 項目 | 式と適用範囲 | 実装 |
|---|---|---|
| 空室 | 満額家賃を保存したまま、`round(家賃×空室率/100)`を独立の予測控除。物件別OFFなら０。未登録ON | [rentalIncome](../src/rentalIncome.ts) |
| 家賃予測 | 開始後２年ごとの期間別％／金額改定、上限条件。登録家賃との差額を別表示。更新料を空室率で減額しない | [rentSchedule](../src/rentSchedule.ts) |
| 更新料 | 完全な更新間隔経過後の月に、新家賃×月数または固定円×会社のオーナー受取率を丸める | [renewalIncome](../src/renewalIncome.ts) |
| 借入額 | 販売価格−頭金＋借入組込の購入諸費用。初期自己負担合計を変えても元金を変更しない | [calculator](../src/calculator.ts)のloanPrincipal／initialCash |
| 返済 | 月利r、回数n：元金×r÷(1−(1+r)^−n)。０％は元金÷n。利息＝月初残債×月利、元金＝返済−利息 | [loan](../src/loan.ts) |
| 金利予測 | 期間別の見直し月数と変動幅。０〜20％へ制限。残期間で元利均等返済を更新 | [rateSchedule](../src/rateSchedule.ts) |
| 繰上返済 | 通常返済後・月末に実行。当初期限を保ち、翌月から返済額を軽減。資金不足を勝手にオーナー追加負担で補わない | multiInvestment／loan |

## 管理費・修繕積立金・保証・メンテ

画面16の表示確認（2026-12-21）：必要積立はrepairPlan.initialMonthly、開始残高は0円を維持し、画面側で新たな積立残高を算出しない。手残りはcalculateV2PropertyResults.current.cf／flow.availableを使い、表示時だけ円に四捨五入する。旧予定の期間外・2回目逆転の説明は既存repairPlanの判定に従う。今回のレイアウト変更で計算式・CF/PLの実費時期・Excel/PDFの値は変更しない。検証入口：scripts/check-v2-16-alignment.mjs、check-v2-16-data.mjs、npm run test:node。

- 管理費の確定月額は物件別の年月期間。新しい確定額はその開始月から使い、旧起点からの過去インフレを重ねない。該当期間なし／OFFは元の登録額・概算へ戻る。[managementFeePlan](../src/managementFeePlan.ts)。
- 修繕積立金の確定計画は物件別の年期間。従来どおり購入起点のインフレを適用する。[reserveContributionPlan](../src/reserveContributionPlan.ts)。
- 管理費と修繕積立金の％改定は全物件共通の期間・独立した改定間隔。各物件の上昇リスクOFFは％差額のみ０で、確定計画は反映する。委託費・保証料にはこの率を適用しない。[operatingCash](../src/operatingCash.ts)、[costInflation](../src/costInflation.ts)。
- 保証の提供有無・費用・補償は会社共通、加入／加入日は物件別。提供ON・加入ON・加入月以後だけ課金・補償。会社未設定／提供なしなら旧物件別金額へ戻さない。[repairWarranty](../src/repairWarranty.ts)。
- 故障予定・保証後の自己負担から内部積立を求める。内部積立はCFから控除してBSへ積み上げ、故障時に取り崩す。不足分のみ追加CF、PLは実費全額。売却時に残高を戻す。[repairPlan](../src/repairPlan.ts)、[maintenanceCash](../src/maintenanceCash.ts)。
- 保険は原則５年分を初回・60か月ごとに支払う。固定資産税は５月・６月・12月・翌３月。PLでは期間按分し、月額目安の確保額と実支払を二重控除しない。[periodCosts](../src/periodCosts.ts)。

## CF・PL・BSと３区分

CFは初期自己負担、満額家賃・更新料、空室控除、外部費用、返済、内部積立・不足分・戻し、売却と譲渡税精算を含む。本業の所得税・住民税の差は参考のみ。通常月目安01/26に購入・売却を混ぜない。23の月額平均は年額÷12で、登録月額とは別。

PLは満額家賃＋更新料−空室控除−期間按分経費−利息−減価償却−初年度取得税。元金返済・内部積立は経費外。管理組合修繕積立金の経費要件OFFなら当該経費も０。BSは購入価格基準の物件価値、預金、独立した内部積立資産、残債、純資産。売却後の物件価値・返済後残債は０。[annualStatements](../src/annualStatements.ts)、[cashFlowLedger](../src/cashFlowLedger.ts)。

| 金額区分 | 対象 |
|---|---|
| 確定収入・支出 | 登録条件を据え置いた家賃・更新料・金利・明示費用・確定期間計画。実績入出金ではない |
| 内部積立 | 手元で確保するメンテ資金と戻し。通常月目安では税・保険の確保額も含むが、実支払CFでは同じ月割り控除を追加しない |
| シミュレーション増減 | 家賃、返済元金／利息、管理費／修繕積立金、家賃連動の委託費／更新料の差額、空室、未登録概算、故障不足分、想定売却・精算 |

固定登録金利の比較用ローンを同じ繰上返済で並走させ、本計算との差額だけ分類する。本計算へ比較用残債を戻さない。３区分の合計＝既存CF。[moneyClassification](../src/moneyClassification.ts)、[classifiedCashFlows](../src/classifiedCashFlows.ts)、[classifiedPl](../src/classifiedPl.ts)。資産残高・非現金経費・小計等は集計／参考で、３区分の現金明細へ加算しない。

## 建物割合・償却・税・売却

- 建物割合は手入力モードなら登録値、それ以外は消費税額優先（税率10％前提で税込建物額＝税額×11）。税額なしなら敷地面積×共有持分×土地単価。専有面積は検算用で二重按分しない。[buildingAllocation](../src/buildingAllocation.ts)。
- 償却は構造・建築年月・取得時点の中古耐用年数または手入力年額。初年度の表示は取得年基準。残存価額等の細則は[building](../src/building.ts)。
- 所得税／住民税は[calculator](../src/calculator.ts)の税率・控除を用いた概算。所得と税額・源泉徴収税額を別扱い。土地取得負債利息は不動産所得の計算から最初に除くのではなく、赤字の損益通算対象から制限する。会社提供条件と個人控除を混同しない。
- 想定売却額は購入額×割合、手取りは売却額−諸費用−残債−譲渡所得税等。過去の初期自己負担や毎月の持出しを手取りから差し引かない。譲渡税には所得税・復興税・住民税を含む。課税譲渡益は千円未満切捨て。長短区分は実装の取得年と売却年で判定する。[saleTax](../src/saleTax.ts)。
- 譲渡の所得税等は翌３月、住民税は翌６・８・10月と翌々１月。元の利益発生年と現金支払年を分ける。個人本業税をここへ二重控除しない。

## 購入計画・価格モデル・比較

画面04は[PurchasePlanScreen](../src/v2/screens/04-purchase-plan/PurchasePlanScreen.tsx)からcalculateV2PurchaseResultsを呼ぶ。入力変更直後は以前の結果を隠し、待機表示を描画後に既存の同期計算を実行する。予約済みの旧入力の処理は取消し、現在の入力と一致する結果だけ表示する。計算式・期間・税の合算・丸めは変更しない。

結果の「内訳を見る年」は初期値が計算済み最終年。拠出・残債３カードと円グラフはinvestmentOutlayの同じ年末スナップショット、３区分５カードは同じ暦年のresult.rows[].moneyを参照する。全期間の３区分合算を選択年の代替にしない。年額明細はその年のparts[].moneyLinesをmergeClassifiedLinesで区分・費目別に合算する。確保後＝confirmed＋internal、反映後＝confirmed＋internal＋simulation。途中丸めは行わず、各表示時に円へ四捨五入するため、明細と合計の表示端数差はあり得る。グラフの税効果ONはCF３モードの既存系列にのみ適用し、年額３区分・拠出・円内訳を変更しない。０円と未算出の「—」を区別する。

検証入口：scripts/check-v2-04-results.mjs（共通スナップショットとの金額・明細比較）、scripts/check-v2-04-alignment.mjs、scripts/check-v2-04-editing.mjs。標準予測の計算・保存接続は未実装を維持する。

売却原資は売却翌月に未充当手取り全額を残債上限で返済。完済物件の家賃原資は翌月から売却まで毎月、月の費用・留保等を引いた利用可能残高を使う。物件間振替は全体の収益・費用に再加算しない。計画の順序と表示用委託先ソートを混同しない。将来購入で登録時築年を維持する仮定は建築年月を仮想的にずらす。購入確定済みは確定条件優先。[purchasePlan](../src/purchasePlan.ts)、multiInvestment。

価格モデルは[app-model.json](../src/data/mansion/app-model.json)を参照する実装を起点に確認する。経年維持率＝売却築年指数÷購入築年指数×面積築年補正、売却額＝購入額×経年維持率×市場倍率。手入力市況は(1+年率+ケース差)^年数、需給感度は需給比の比の弾力性乗。支持不足・系列欠落は他地域へ自動置換せず保留。０年は有効曲線があれば購入額。丸めは表示時。既存の市況・築年効果を二重適用しない。[mansionExit](../src/mansionExit.ts)。

表面利回り＝満室年額÷価格。NET＝(満室家賃−管理費・修繕積立金・その他)×12÷価格。実質＝(空室反映家賃−年間運営費)÷(価格＋購入諸費用＋取得税)。ROI／CCRは[saleMetrics](../src/holdingTotals.ts)を参照し、初期自己負担基準のサンプル値で置換しない。NISAは既存の積立枠・成長枠・元本上限を使う比較計算。[nisaComparison](../src/nisaComparison.ts)。

## 出力と検証先

Excelは符号付き円、カンマ・単位なし。年月・項目の次に金額区分を置き、階層小計は右へずらす。複数物件は年月・物件・BS/PL/CF・項目・金額区分・金額階層。表示フィルタによらず全期間コピー。年次／月次横持ち表は３区分列を持つ。参考行と合計行を明細へ二重加算しない。

主要テスト：`moneyClassification.test.ts`、`purchaseTerms.test.ts`、`rentalIncome.test.ts`、`prepayment.test.ts`、`managementFeePlan.test.ts`、`companyWarrantyEnrollment.test.ts`。実行入口は`node scripts/run-unit-tests.mjs`。ブラウザ・PDF生成確認とPDFファイルの画像化目視は区別する。今回は文書整理であり、過去のテスト件数を今回の実行結果として記載しない。

## 画面01の表示用スナップショット（2026-12-06）

月額表はsrc/v2PropertyResults.tsのmoneyRowsを使用し、既存monthlyMoneyEstimateの区分合計と一致させる。年額÷12や予測の再計算を表示先へ追加しない。保険・税の積立を実支払へ重複加算しない。表示円丸め、明細と合計の端数差あり。 検証：scripts/check-v2-01-money-table.mjs。


## 画面02の換算・入力検証（2026-12-08）

[ConditionEditors](../src/v2/screens/02-property-conditions/ConditionEditors.tsx)は保険換算にinsuranceMonthly、単位変更にchangeInsurancePeriod、税換算にoperatingCostsを用いる。月額／年額の保険はyearsを参照せず、複数年のみ整数1〜100の対象年数を編集する。途中丸めはせず表示時に円四捨五入し、入力エラー時は—。実支払の５年周期・税の支払月・年次／出力計算は変更なし。概算復帰は対応する入力上書きを解除して既存estimateCostsへ戻す。建物規模は既存buildingScaleの自動優先・登録scale参照を維持し、手動方式は未接続。検証は[通常モード検証](../scripts/check-v2-02-alignment.mjs)。

## 画面14の資金結果確認

2026-12-21：通常画面の結果確認ダイアログはassessPropertyが返すfunding（共通fundingForecast）をそのまま参照する。年初残高から各月に年間積立収入÷12を加え、工事支払月に基準年価格×(1＋上昇率÷100)^(実施年−基準年)を控除する既存式を維持。最少残高は表示時のみMath.roundで円へ丸め、最初の不足年月と期間外工事件数は既存値を使用する。残高・積立収入未登録は未計算、０円は計算可能。入力エラー時は結果確認不可。資金計画は通常CF・税額へ加算しない。年次表・グラフは追加しない。実装：src/propertyAssessment.ts、src/v2/screens/14-assessment/AssessmentDataPage.tsx・AssessmentFields.tsx。検証：src/propertyAssessment.test.ts、scripts/check-v2-14-alignment.mjs、check-v2-model-assessment.mjs。

### 画面15：管理委託先共通の融資・運用条件（2026-12-21）

通常の `/v2/finance-conditions` は `src/v2/screens/15-finance-conditions/FinanceDataPage.tsx` を使用する（旧SharedDataPagesから再export、画面専用CSSは同フォルダのfinance.css）。説明・結果確認、共通上下タブ、物件選択・保存状態・全幅再読込のカード、左の融資条件／右の委託先設定・料金、末尾の共有影響・戻る／次へを表示する。1440pxは本文２列、480pxは融資→会社の１列。下段タブは既存Stepsの１行横スクロール。共有帯には会社名・件数を常時表示し、物件名一覧のみ開閉する。値・件数・名称は保存データから取得する。

入力は頭金0〜1億万円、基準金利0〜20％／年、空室率0〜100％、返済期間1〜40年の整数。銀行・融資プランは任意文字列で会社共通（現行バリデータに200文字制限がないため、最大200文字とは表示しない）。購入時の確定金利が基準金利に優先する説明と48へのリンクを表示する。返済期間欄は保存年数そのものではなく、選択物件・選択予測の開始年を参照した既存loanPeriodの結果を表示する。自動は残り償却期間を1〜40年へ制限、未判定は35年、手動も1〜40年へ制限。方式未登録時の自動判定も既存規則（保存年数35以上）を維持。数値編集でyearsMode=manualとなる。自動へ戻す操作・方式ラジオ・償却期間参考／未判定パネルは設けない。旧41〜50年は読み込み・閲覧で書き換えず、旧値を補足し、計算上の年数を欄に表示する。編集したときだけ1〜40年で更新する。

会社選択時は同一会社で融資・運用条件を共有し、会社未設定は従来のportfolio.financeを参照する。会社共通値をfactsへ転記しない。管理会社の変更と物件切替は別操作。会社料金は読取専用で、既存operatingCostsの管理委託費・税理士月額、登録税理士年額、割合（固定額時は非表示）、募集・退去等の各登録料金、更新料受取割合を表示する。月額は表示時に円四捨五入し、内部の年額÷12は変更しない。会社編集リンクは当該company IDを渡す。未設定時は物件別保存値を優先し、未登録なら家賃5.5％の管理委託費と税理士0円の既存概算を表示する。実額0を未登録へ置き換えず、物件別費用の編集・概算／実額ラジオを追加しない。

物件参考結果はcalculateV2PropertyResultsとloanPrincipalから借入額・初期自己負担・月返済額を参照し、万円表示は円丸め後に÷10000、月額は表示時に円丸めする。実際の返済期間は未接続の「—」を維持。入力エラー・標準予測未対応等は参考結果を「—」と理由に置き換える。画面独自の返済計算は行わない。

自動保存は既存DataContextの300ms待機とエラー時の入力保持を維持する。上部カードへ物件選択・再読込を移し、末尾の重複操作欄を除く。保存中は回転マーク、入力エラー・失敗・競合は状態を区別し、失敗は赤字「保存できませんでした」、競合は「別の画面で変更されています」。詳細は開閉欄に残す。再読込は未保存入力を破棄する旨を明記し、エラー後の再読込には入力・保存状態の確認を促す赤字メッセージを残す（DataContextのreset通知）。手動保存は追加しない。

保存型・保存キー・旧データの読み込み、共通計算式・CF/PL/BS・Excel/PDFは変更しない。画面13の削除・旧URLの307転送は先行対応を維持し、13専用カードは復活させない。比較用preview=designの方式選択や費用編集は通常画面の仕様と区別する。

検証入口：scripts/check-v2-15-alignment.mjs（通常1440/480・会社有無／固定額／0・自動／手動／未判定／旧50年・共有・入力エラー・保存中／失敗／競合・保持と再読込・SVG描画）、scripts/check-v2-financing-redirect.mjs、scripts/run-unit-tests.mjs、npm run build。ブラウザPDF出力・PDF保存／レンダリングの検証は今回行わない。


2026-12-24 画面20：BS表示はannualStatementsとrepairFund、コピーはbsStatementTsvを維持。3指標の万円表示だけ小数1桁（末尾0あり）にし、円本表・Excelの整数値は変えない。表示の対象年・状態・0円・開閉・コピーで保存しない。保存型・キー・共有範囲・旧互換・計算式・PDFの変更なし。実装：src/v2/screens/20-bs/Bs20Page.tsx。検証：scripts/check-v2-20-alignment.mjs、check-v2-20-data.mjs。最終更新：2026-12-24。
