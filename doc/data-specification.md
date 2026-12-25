# データ構造・論理テーブル定義

## 画面21 PLの表示状態（最終更新：2026-12-24）

通常PLの対象年・年状態・0円フィルタ・明細開閉・コピー通知は画面内状態。新規保存キーはなく、既存データ・自動保存・共有範囲を維持する。年とV2予測は既存ResultTabsとresultForecastの経路で引き継ぐ。PLと売却別表は同じcalculateV2PropertyResultsのsoldを参照し、保存データの正本にしない。実装：src/v2/screens/21-pl/Pl21Page.tsx、pl21Model.ts。検証：scripts/check-v2-21-alignment.mjs（表示操作前後のlocalStorage一致と画面間の引継ぎ）。型の変更がないため保存辞書の再生成は不要。


最終更新：2026-12-24（画面21のPL表示・売却別表を追記、画面20の表示変更を追記、画面19の表示状態と保存非変更を追記）。その他の確認日：2026-12-08。サーバーDB／SQLテーブルはなく、ブラウザlocalStorageのJSONが保存先。以下の「テーブル」はJSON内の論理的なレコード集合を指す。DDLを新設したものではない。

## 画面19の表示状態（2026-12-22）

表示年・開始終了年月・移動年月・42列のON/OFF・期間と設定の開閉・選択年詳細・表内スクロールは画面内状態。シナリオのみ既存DataContextの物件別一時選択を共有し、初期standard、URLを優先する。表示と画面遷移でselectedForecast／forecasts／projection／選択物件IDを変更・保存しない。保存型・キー・共有範囲・旧互換は維持するため辞書再生成は不要。入力不足形式／物件0件は従来のローダーで拒否しJSONは保持する。実装：Monthly19Page.tsx、DataContext.tsx。検証：scripts/check-v2-19-alignment.mjs（操作・遷移後のlocalStorage不変）。

## V2の結果シナリオ・画面18（2026-12-22）

保存型・キー・辞書の変更なし。V2ResultForecast（standardを含む）はSavedDataへ追加しない。DataContextのresultChoicesを物件ID別に保持し、初期standard、URLのresultForecastを優先して画面間に引き継ぐ。再読込時はURL指定以外の表示選択をリセットする。結果の切替・年・期間・表示列・開閉・コピーはselectedForecast／forecasts／projectionを保存変更しない。24の楽観／悲観の編集・保存は従来経路を維持し、切替先をV2の表示状態にも反映する。

画面18の初期列10件・候補28件、期間と詳細開閉は画面内状態。3区分・CF・財務・Excelは共通の計算済み値を使う。標準は現行projectionからリスクと変動を不適用にした複製を計算し、V1の2予測を上書きしない。未入力形式・物件0件は読込エラーで停止し元のJSONを保持する。実装：DataContext.tsx、v2ResultForecast.ts、v2PropertyResults.ts、Annual18Page.tsx。検証：scripts/check-v2-18-alignment.mjs、src/v2ResultForecast.test.ts。保存型の変更がないためwrite-current-data-docsによる辞書再生成は不要。

## 画面17の参照表示（2026-12-21）

画面17の予測はV2内で物件別に引き継ぎ、年／月・表示期間・選択年・開閉・出力メニューは画面内状態で、保存予測・売却条件を変更しない。3区分は選択年の既存共通年額を参照し、無効な表示期間では値を表示しない。実データ売却比較も共通計算の年末値の参照に限り、候補行からのリンクでは保存中の売却条件を開く。保存キー・型・共有範囲・既定値・旧データ正規化は変更なし。辞書の再生成は不要。実装：TimelinePage.tsx、timelineForecast.ts。検証入口：scripts/check-v2-17-alignment.mjs（閲覧操作の保存非変更）、check-v2-17-data.mjs。

## 画面16の入力と互換保持（2026-12-21）

保存型・キー・共有範囲・移行処理の変更はない。画面16では会社の保証提供がない場合（会社なし・条件なしを含む）repairEnrollmentの加入・加入日を編集不可にし、既存値は保持する。旧repairWarrantyは開閉式の読取専用参照とし、会社条件を旧物件値へ複写しない。旧予定repairEventsはnameを複数行で編集する。年月1900〜2300年・金額0〜100億円の整数、2回目は初回より後。不正な編集中の値は保存データへ反映せず、DataContextへエラーを報告し自動保存を止める。2回目amount省略は初回参照を維持する。未知の台数キー・経費属性・積立開始月／期間は部分更新で保持する。閲覧・開閉では保存しない。実装：MaintenanceLegacyEditor.tsx、PropertyWarrantyEnrollment.tsx（maintenance指定）、MaintenanceDataPage.tsx。検証：scripts/check-v2-16-alignment.mjs、check-v2-16-data.mjs、check-company-warranty-enrollment.mjs。

## 保存単位

画面13の独立編集は廃止し、旧 `/v2/financing` は画面15 `/v2/finance-conditions` へ転送する。頭金・金利・返済年数・空室率・銀行・借入組込の会社共通／未設定時共通の保存先、旧データ互換、計算式・丸め・月次／年次・Excel/PDFの参照値は変更しない。スキーマ変更・データ移行は不要。実装：next.config.ts、src/v2/common/forms/SharedDataPages.tsx。検証：scripts/check-v2-financing-redirect.mjs（会社金利の保存・再読込・閲覧時データ保持）。

| キー | 型・用途 | 正本 |
|---|---|---|
| rei-portfolio-v2 | Portfolio、登録物件・会社・共通マスター・購入計画・選択ID。version=2 | [portfolio.ts](../src/portfolio.ts) |
| rei-profile-v1 | Profile、個人収入・所得税／住民税別控除・源泉徴収税額等 | [calculator.ts](../src/calculator.ts) |
| rei-projection-v1 | ProjectionSettings、共通・旧条件と独立目標利回り等 | calculator.ts／[v2DataStore](../src/v2DataStore.ts) |
| rei-property-v1 | 旧単体物件。現行Portfolioへ互換読込する元データ | normalizePortfolio |
| rei-v2-last-backup | 保存前のraw値と日時。業務レコードや操作履歴ではない | v2DataStore |

## レコード・参照関係

| 論理テーブル／オブジェクト | 主キー・外部キー | 主な内容・共有範囲 |
|---|---|---|
| portfolio.properties[] | id、managementCompanyId→companies.id | facts、forecasts、selectedForecast。保存順は登録順、表示のソートで配列を並べ替えない |
| properties[].facts | 所有者はproperty.id | 価格・賃料・土地建物・運営費・購入確定・加入・評価・費用計画。融資共通キーはここへ複製保存しない |
| properties[].forecasts | property.id＋optimistic/pessimistic | 物件別の予測条件。選択予測の未登録をサンプルで補わない。standardは現行型にない |
| portfolio.finance | キーなし・未委託時の共通fallback | 頭金・金利・年数・空室率・組込・銀行・期間方式 |
| managementCompanies[] | id | 名称、共通料金、finance、equipmentWarranty、更新料のオーナー受取率。会社名一致で結合しない |
| portfolio.repairTargets[] | id | 名称・適用範囲・故障時期・周期・単価。物件repairUnitsはtarget.id→台数 |
| properties[].facts.repairEnrollment | property.id | enabled、startDateのみ。提供・料金・補償内容は会社に所属 |
| properties[].facts.repairWarranty | property.id・旧互換 | 旧enabled/date/amount/coverage等を保持。会社条件で保存値を上書きしない。新加入設定優先 |
| properties[].facts.purchaseTerms | property.id | date（YYYY-MM-DD）、rate（％）、initialCash（円）。登録があれば計算・計画の仮定より優先 |
| managementFeePlan.periods[] | id（物件内） | startMonth/endMonth（YYYY-MM、end null可）、monthlyAmount円。100期間、重複不可 |
| reserveContributionPlan.periods[] | id（物件内） | startYear/endYear（整数年、end null可）、monthlyAmount円。管理費とは独立、100期間、重複不可 |
| purchasePlans[] | id | nameとplan。選択はselectedPurchasePlanId。旧purchasePlanは選択計画の互換写し |
| plan.items[] | propertyId→properties.id（同一計画内一意） | 購入年月、初期自己負担円/null、金利優遇、建物仮定、売却年月/null。順序が基準物件・実行に関わる |
| plan.prepayments[] | id（計画内）、targetPropertyId/sourcePropertyId | 原資・売却/家賃/旧scheduled・金額円/null・年月。100設定まで。資金元と先は別物件 |
| railwayCatalog[] | line.id、stations[].id | 路線名・駅名と配列順。物件は路線／駅文字列を保持し、旧駅から路線を推測しない |
| profile.deductionItems | 控除区分＋income/resident | 税別の円額・共通参照・旧未分類等。所得と税額を取り違えない |
| portfolio.inflation | 全物件共通 | 管理費／修繕積立金の旧年率または期間別間隔・率。物件別予測へ複製しない |

全保存パス・型・null可・任意・単位は[保存項目辞書](data-dictionary.md)、機械可読版は[data-schema.json](data-schema.json)。入力許容範囲は型だけでは表せず、`validPropertyFacts`・各`valid*`／`*Errors`を参照する。

## 保存・読み込み・優先順位

1. [v2DataStore](../src/v2DataStore.ts)が３キーを読み、JSON不正ならエラー。黙って初期データへ上書きしない。
2. normalizePortfolio／normalizeProfile／normalizeProjectionで既定値・旧形式を補完。元の未知キー・非適用値をできる限り保持し、表示だけでは保存しない。
3. [withSharedFinance](../src/portfolio.ts)で会社またはfallbackの融資・料金を実効Propertyへ解決し、購入確定日・金利・初期自己負担・建物割合・保証の優先規則を適用する。実効Propertyを丸ごとfactsへ保存しない。
4. 有効入力は[DataContext](../src/v2/common/data/DataContext.tsx)で自動保存。入力不正の間は下書きを保ち保存を止める。別タブ変更はreconcile／mergeStoredChangesで扱い、競合時は無言で上書きしない。書込確認・失敗時復元・バックアップがある。
5. 物件削除は全計画の購入／充当参照と最後の１件を検査する。名称変更で参照が切れないようIDを維持する。

### ０・未登録・null

０円は入力済み金額、undefined/nullは型ごとの未登録・継承の意味。例：物件costsのnullは既存概算、建物消費税０円は未入力と別、計画initialCash=nullは登録値参照、period.end=nullは終了未定。JSON.stringifyはundefinedを保存しない。未登録を０へ一律変換しない。

画面04の年月文字列・カレンダーの開閉／年・候補一覧の開閉・結果の選択年／グラフモード／税効果／拡大は画面内状態で、保存項目へ追加しない。年月の空欄・13月などの不正入力はそのまま画面内へ保持し、DataContext.reportへ通知して保存と結果表示を止める。保存済みの有効年月を0年0月へ書き換えない。有効年月・自己負担は既存plan.items[]へ渡し、選択中のpurchasePlans[].planと旧purchasePlanを同期する。初期自己負担0円は0、登録値に戻す操作はnull、売却時期を登録値に戻す操作はsaleDate=null。登録物件のfacts・融資条件を変更しない。

購入確定情報はpropertyPurchaseChoiceの既存優先規則を参照し、画面04では確定日・確定自己負担・金利を読み取り専用にする。保存済みの計画上の仮定を表示のために書き換えない。購入条件への移動時は既存selectPropertyで該当IDを選択してから遷移する。実装：[PurchasePlanInputs](../src/v2/screens/04-purchase-plan/PurchasePlanInputs.tsx)、[PurchasePlanScreen](../src/v2/screens/04-purchase-plan/PurchasePlanScreen.tsx)。検証：scripts/check-v2-04-editing.mjs。保存型・キー・旧データ補完に変更がないため辞書の再生成は不要。

### 主な単位・日付

- facts.price、共有down、closing、acquisitionTax、saleCosts等は万円で保存するものがある。rent・costs・税額・保証料・期間計画額・purchaseTerms.initialCash・繰上返済amountは円。
- rate・vacancy・改定率は％。面積は㎡、土地単価は円/㎡、共有持分は分子／分母。
- purchaseTerms.date、保証startDate、取得年月日はYYYY-MM-DD。年のみの旧取得値は１月１日。建築月未登録は保存状態を残したまま計算時１月とみなす。
- 管理費期間は年月、修繕積立金期間は年。これらを同じスケジュールへ統合しない。

### 画面14の保存操作

物件ごとのfacts.assessmentを既存のDataContextで自動保存する。新規保存項目・型変更・移行はないため辞書再生成は不要。複数行のevidence・notes・checks/risksのnoteは改行を保持する。画面の開閉、資金入力の表示、状態要約、通知、結果ダイアログ、桁区切り文字は保存しない。未登録fundingは閲覧だけでは生成せず、編集時に選択予測の開始年・30年・率０％・工事０件・確認OFFを初期値とする。

funding.basisの変更ではbalance・annualContributionをundefined（JSONではキーなし）、worksを[]、completeをfalseにする。年・期間・率は保持する。個人修繕計画の取り込みは同じ物件のrepairEventsの初回・２回目を新規IDのworksへ置換し、２回目金額未登録は初回金額を使う。completeはfalse、他の資金入力と元のrepairEventsは保持。取込元０件／200件超は置換不可。新築／中古切替はchecks.collection・conditionをunknown・note空欄に戻す。既存保存互換・物件分離を維持する。実装：src/v2/screens/14-assessment/AssessmentDataPage.tsx、AssessmentFields.tsx。検証：scripts/check-v2-14-alignment.mjs、scripts/check-v2-model-assessment.mjs。

## 保存しないデータ

AnnualProjectionRow、月次money、moneyLines、CF台帳、税額試算、価格モデル推論、資金充当実行結果は計算済みスナップショット。３区分用の新規保存キーはない。BS/PL/CFの表示表やPDF/Excel文字列を業務データの正本にしない。

現在は書類実ファイル・書類別メモ／確認日・購入計画変更履歴・更新日時等の保存テーブルは未実装。将来追加時に既存の評価全体メモやバックアップ日時を流用しない。

## 保守・検証

型／保存先／共有範囲変更時はこの文書、型辞書、比較JSONのtracking、互換・保存テストを更新する。辞書生成は`node scripts/write-current-data-docs.mjs`。データ接続のdoneは実施した表示・更新・再読込の証拠付きとし、UIの存在だけで完了扱いにしない。

## 画面01の表示用スナップショット（2026-12-06）

moneyRowsは計算時の表示用データで保存しない。localStorageキー・型・既定値・旧データ互換は変更なし。 検証：scripts/check-v2-01-money-table.mjs。


## 画面02の入力UI更新（2026-12-08）

保存型・キー・共有範囲・旧互換は変更しない。開閉・候補一覧・カレンダー表示は保存しない。費用内容のtextareaはfacts.otherCostDescriptionに改行を含めて保存。保険概算復帰はfacts.insuranceBillingとcosts.insurance、税はpropertyTaxAnnualとcosts.tax、その他はcosts.otherのみを削除する。０円指定とは別。月額／年額の保険でも既存yearsは削除せず保持する。既存Inputの数値ドラフトは不正値を保存せず、登録済み範囲外値も読込時に削除しない。所在階・規模方式など型追加が必要な未実装は[残課題](v2-input-connection-priorities.md)へ集約。実装：[ConditionEditors](../src/v2/screens/02-property-conditions/ConditionEditors.tsx)、検証：[通常モード検証](../scripts/check-v2-02-alignment.mjs)。

### 画面15：管理委託先共通の融資・運用条件（2026-12-21）

通常の `/v2/finance-conditions` は `src/v2/screens/15-finance-conditions/FinanceDataPage.tsx` を使用する（旧SharedDataPagesから再export、画面専用CSSは同フォルダのfinance.css）。説明・結果確認、共通上下タブ、物件選択・保存状態・全幅再読込のカード、左の融資条件／右の委託先設定・料金、末尾の共有影響・戻る／次へを表示する。1440pxは本文２列、480pxは融資→会社の１列。下段タブは既存Stepsの１行横スクロール。共有帯には会社名・件数を常時表示し、物件名一覧のみ開閉する。値・件数・名称は保存データから取得する。

入力は頭金0〜1億万円、基準金利0〜20％／年、空室率0〜100％、返済期間1〜40年の整数。銀行・融資プランは任意文字列で会社共通（現行バリデータに200文字制限がないため、最大200文字とは表示しない）。購入時の確定金利が基準金利に優先する説明と48へのリンクを表示する。返済期間欄は保存年数そのものではなく、選択物件・選択予測の開始年を参照した既存loanPeriodの結果を表示する。自動は残り償却期間を1〜40年へ制限、未判定は35年、手動も1〜40年へ制限。方式未登録時の自動判定も既存規則（保存年数35以上）を維持。数値編集でyearsMode=manualとなる。自動へ戻す操作・方式ラジオ・償却期間参考／未判定パネルは設けない。旧41〜50年は読み込み・閲覧で書き換えず、旧値を補足し、計算上の年数を欄に表示する。編集したときだけ1〜40年で更新する。

会社選択時は同一会社で融資・運用条件を共有し、会社未設定は従来のportfolio.financeを参照する。会社共通値をfactsへ転記しない。管理会社の変更と物件切替は別操作。会社料金は読取専用で、既存operatingCostsの管理委託費・税理士月額、登録税理士年額、割合（固定額時は非表示）、募集・退去等の各登録料金、更新料受取割合を表示する。月額は表示時に円四捨五入し、内部の年額÷12は変更しない。会社編集リンクは当該company IDを渡す。未設定時は物件別保存値を優先し、未登録なら家賃5.5％の管理委託費と税理士0円の既存概算を表示する。実額0を未登録へ置き換えず、物件別費用の編集・概算／実額ラジオを追加しない。

物件参考結果はcalculateV2PropertyResultsとloanPrincipalから借入額・初期自己負担・月返済額を参照し、万円表示は円丸め後に÷10000、月額は表示時に円丸めする。実際の返済期間は未接続の「—」を維持。入力エラー・標準予測未対応等は参考結果を「—」と理由に置き換える。画面独自の返済計算は行わない。

自動保存は既存DataContextの300ms待機とエラー時の入力保持を維持する。上部カードへ物件選択・再読込を移し、末尾の重複操作欄を除く。保存中は回転マーク、入力エラー・失敗・競合は状態を区別し、失敗は赤字「保存できませんでした」、競合は「別の画面で変更されています」。詳細は開閉欄に残す。再読込は未保存入力を破棄する旨を明記し、エラー後の再読込には入力・保存状態の確認を促す赤字メッセージを残す（DataContextのreset通知）。手動保存は追加しない。

保存型・保存キー・旧データの読み込み、共通計算式・CF/PL/BS・Excel/PDFは変更しない。画面13の削除・旧URLの307転送は先行対応を維持し、13専用カードは復活させない。比較用preview=designの方式選択や費用編集は通常画面の仕様と区別する。

検証入口：scripts/check-v2-15-alignment.mjs（通常1440/480・会社有無／固定額／0・自動／手動／未判定／旧50年・共有・入力エラー・保存中／失敗／競合・保持と再読込・SVG描画）、scripts/check-v2-financing-redirect.mjs、scripts/run-unit-tests.mjs、npm run build。ブラウザPDF出力・PDF保存／レンダリングの検証は今回行わない。


2026-12-24 画面20：BS表示はannualStatementsとrepairFund、コピーはbsStatementTsvを維持。3指標の万円表示だけ小数1桁（末尾0あり）にし、円本表・Excelの整数値は変えない。表示の対象年・状態・0円・開閉・コピーで保存しない。保存型・キー・共有範囲・旧互換・計算式・PDFの変更なし。実装：src/v2/screens/20-bs/Bs20Page.tsx。検証：scripts/check-v2-20-alignment.mjs、check-v2-20-data.mjs。最終更新：2026-12-24。
