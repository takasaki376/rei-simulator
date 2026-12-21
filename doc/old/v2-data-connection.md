# v2 保存データの表示・更新の接続一覧

確認日：2026-12-04。対象は現行ソースの保存型と新UI。保存データの表示・更新の実装と進捗を管理します。シミュレーション計算は後工程です。

## 今回の表示・更新接続の比較

今回の対象は、保存済みデータの初期表示・入力・更新・再読込です。計算は次工程です。従来の562行のUI比較を残し、保存型に基づく274件の保存パスを追加しました。配列は`[]`、辞書は`*`、予測キーは`{forecast}`で表すため、登録件数・実データの個数ではありません。控除は所得税・住民税を別パスにしています。

| 保存パスの準備状況 | 件数 |
|---|---:|
| 入力先あり（接続進捗は別欄） | 229 |
| 原本の入力先不足・課題対応待ち | 1 |
| 原本UIあり・通常画面の接続待ち | 5 |
| 元値保持・直接編集対象外 | 39 |

UIの有無と接続進捗は別です。通常の/v2は保存データの表示・更新モード、?preview=designは比較用デザインです。接続・検証した入力をdone、課題対応が必要なものをblocked、計算と結果表示をdeferredとして管理します。最新の進捗は下の領域別集計とJSONを確認してください。

[保存キーごとの接続一覧・進捗の付け方](v2-data-connection.md)／[保存キーのCSV](../v2-data-connection.csv)。JSONの`dataFields`が保存データ単位の正本、`rows`は従来の画面単位の比較です。両方を重複集計して達成率を出しません。

| 接続処理 | 完了 | 保留 | 対象外 |
|---|---:|---:|---:|
| 表示 | 242 | 1 | 31 |
| 更新 | 230 | 6 | 38 |
| 元値保持 | 266 | 0 | 0 |

### データ表示・更新の前に整理する点

| 保存キー | 新画面 | 未充足・要確認 |
|---|---|---|
| portfolio.properties[].facts.scale | /v2/conditions | 修正版02に自動／指定・比較区分のUIが存在。通常の方式・区分編集接続が保留。Figmaへの再追加不要。 |
| portfolio.managementCompanies[].finance.yearsMode | /v2/finance-conditions | 修正版13/15に償却残期間から自動／手動指定の選択UIが存在。通常の方式保存・自動算出は保留。Figmaへの再追加不要。 |
| portfolio.finance.yearsMode | /v2/finance-conditions | 修正版13/15に償却残期間から自動／手動指定の選択UIが存在。通常の方式保存・自動算出は保留。Figmaへの再追加不要。 |
| projection.targetGrossYield | /v2/sale-basis | 実保存先はrei-projection-v1.targetGrossYield。旧④独立ツールの入力画面がない。新の参考価格は代替ではなく、独立ツールのUI課題対応後に表示・更新する。 |
| portfolio.properties[].facts.costs.agency | /v2/finance-conditions | 修正版13/15の会社未設定状態に物件別管理委託費・税理士費用の概算／実額UIが存在。通常の編集接続が保留。会社共通料金へ移さない。 |
| portfolio.properties[].facts.costs.accountant | /v2/finance-conditions | 修正版13/15の会社未設定状態に物件別管理委託費・税理士費用の概算／実額UIが存在。通常の編集接続が保留。会社共通料金へ移さない。 |

### 新UIの新規保存・表示項目（保留）

| ID | 項目 | 保存・更新の整理 |
|---|---|---|
| A01 | 標準予測と購入計画の標準選択 | 旧ForecastKeyと購入計画は２値。標準を保存する方式は未実装。楽観／悲観へ置換しない。変動を適用しない計算は次工程。 |
| A15 | 所在階（購入住戸） | groundFloorsは建物の地上階数。所在階の旧保存キーはない。別の任意キーとして型・保存・旧データ未登録を設計する。 |
| A16 | 建物割合の明示的な自動／手入力 | 2026-12-01接続済み。任意buildingAllocationModeを保存。未登録／autoは旧優先順位、manualだけ手入力割合を優先。非適用の割合・税額・土地情報も保持。 |
| A03 | 添付書類の実ファイル・ファイル名・差替え | 旧の書類確認状態には実ファイルの保存先がない。保存方式・容量・物件と書類種別の対応を決めるまで保留。架空のファイルを保存データとして表示しない。 |
| A04 | 書類ごとの確認日 | 旧のassessment.checkedOnは評価全体の確認日。書類ごとの値へコピーせず、個別日付の保存モデルを決めてから接続する。 |
| A05 | 書類ごとの確認メモ | 旧の資料根拠や購入判断メモと別の保存値。各書類への紐付けと保存モデルを決めてから接続する。 |
| A11 | 購入計画の更新日時 | 旧の購入計画に更新日時はない。自動記録の保存仕様を決めてから接続する。過去の日時を捏造せず、手入力項目にも置き換えない。 |
| A12 | 購入計画の変更履歴 | 旧の計画に履歴は保存されていない。履歴の記録時点・対象・差分・容量を決めてから接続する。現在値から過去の操作を生成しない。 |

### 旧データの条件付き保留

| 課題 | 条件 | 保留する処理 | 表示／更新／保持 |
|---|---|---|---|
| D11 旧propertySource=scheduledの指定月・上限額編集 | funding=property && propertySource=scheduled | 旧指定月方式は読み込み・保持のみ。新UIの売却翌月／完済後家賃へ黙って置換しない。時期・上限額の編集UIを設計してから、この条件の表示・更新を接続する。 | 要確認・保留／要確認・保留／対応完了 |

上記の差分がある領域を保留し、基本情報・既存条件など対応先がある領域から接続できます。入力UIの不足を、サンプル値・０・別スコープの値への置換で回避しません。

## 管理する単位と対応順序

1. 物件ID・委託先ID・選択IDと共通の読み込み／保存経路を用意する。旧の正常なデータをサンプルへ置換しない。
2. 物件の基本情報、土地建物、費用、委託先と共通融資、プロフィールを順に表示・更新へ接続する。
3. 評価・書類・設備、メンテ台数／保証／旧予定、共通マスターの保存値を接続する。評価点・資金推移・故障費の計算は後工程。
4. 家賃・金利・費用スケジュールと予測、購入計画の保存条件を接続する。金額・時期の算出は後工程。
5. 価格モデル、旧④利回り試算、旧⑤ローン売却比較、NISAなどは独立機能単位で接続する。
6. メインのシミュレーション計算・結果表示・グラフ・Excel／PDFは次工程に進める。

入力値から年齢・築年数・借入額・合計等を求める処理も、保存値をそのまま表示することとは別です。既存の値がない結果欄はサンプルを実績として見せず未接続とします。既存計算の呼出し・自動再計算を、この段階の完了条件に含めません。

## 受渡しと保持の規則

- 保存単位を基準とし、円／万円、月額／年額、月数／年数、率の小数／％を明示的に変換する。カンマは表示時だけ付ける。
- 建築年と建築月を年月入力へ結合する。月未登録を１月で保存し直さない。年のみの旧データは元値を保持し、編集時の月未登録の扱いを決める。
- 物件の取得年、試算開始年、購入計画の購入年月、価格モデルの需給基準年は別値。似た年月入力へまとめて保存しない。
- 空欄・未登録・null・０を区別する。costsのnull／未登録は概算参照で、０は実額０円。任意の保険・税の専用値と旧の月額上書きは優先順位を維持する。
- 共有融資は会社finance、会社未設定時はportfolio.finance。物件固有のfactsへ複写しない。会社共通の費用を物件側のcostsへ勝手に移さない。
- 評価の辞書はIDで変換する。新プレビューの配列インデックスを保存キーにしない。徒歩分数の旧保存先はfacts.assessment.stationMinutes。
- 工事・メンテ対象・保証対象・購入計画・返済設定はIDと順序を保持する。名称だけで再紐付けせず、表示順変更で保存順／返済実行順を変えない。
- 購入計画initialCashは円、繰上返済amountも円。新UIの万円表示との間で変換する。initialCash=nullは登録値参照、０は０円。amount=nullは他物件残金の全額指定で、０とは別。
- 建物想定の旧newはsameAgeへ移行済み。原資propertySourceのscheduledも旧互換値として保持する。売却／家賃への暗黙の置換はしない。
- 価格モデルmarketGrowth／scenarioShiftsは小数率。需給基準年と建築年を混同しない。ケースの加減算を切り替えるとき、他ケースの保存値を捨てない。
- UIに表示しない既存値、未知の辞書キー、旧互換値をオブジェクトの作り直しで落とさない。ただし旧正規化が意図して除去する値は既存の移行仕様を優先する。

## ステータスの更新方法

正本は[v2-field-comparison.json](../v2-field-comparison.json)です。

- `status`は従来のUI有無（あり／一部／なし／相違）で、実装進捗へ流用しません。
- `dataFields[].key`は保存パスの固定キー。`rows[].key`は旧ファイル＋ラベル。F番号は再生成時に既存番号を維持します。
- `tracking.display`：対象IDに紐づく保存値の初期表示と再読込。
- `tracking.update`：編集・保存・再読込後の値一致。画面内のサンプル変更だけでは完了にしません。
- `tracking.preservation`：同時に編集しなかった値・別物件・別予測・任意値・ID等を壊さない確認（保存キー一覧で管理）。
- `tracking.calculation`：計算処理の接続。今回はdeferred（後工程）。
- 各タスクのstatusはnot_started／in_progress／blocked／done／deferred／not_applicable。doneはevidence配列に実装ファイル・検証内容、verifiedAtに検証日を記載する。保留理由はnoteへ記録する。
- conditionalIssuesは特定の旧データ条件だけで未対応になる課題です。dataFieldsのdoneを、その条件の更新完了と読み替えません。
- データ接続の主進捗はdataFieldsで管理する。同じ値の別画面表示や操作はrowsで管理する。原項目が消えた場合はretiredDataFields／retiredRowsへ履歴を退避する。

```json
{"status":"done","evidence":["実装ファイル:行","検証コマンドと保存・再読込の結果"],"verifiedAt":"2026-11-27","note":"対象ID・単位・未登録と０の確認"}
```

この記載は更新例であり、実際の完了実績は各キーのtrackingを確認してください。再実行は `node scripts/audit-v2-fields.mjs` → `node scripts/write-v2-audit-reports.mjs`。key単位で進捗と根拠を保持します。`node scripts/check-v2-field-review.mjs`でJSON構造・参照・進捗保持を確認します。

## 保存領域ごとの進捗

| 領域 | 保存パス数 | 表示完了 | 更新完了 | 元値保持完了 |
|---|---:|---:|---:|---:|
| 路線・駅マスター | 4 | 4 | 4 | 4 |
| 物件の基本情報・費用 | 69 | 62 | 59 | 69 |
| 物件評価・長期資金計画の入力 | 26 | 26 | 26 | 26 |
| メンテ台数・保証・旧予定 | 21 | 18 | 11 | 19 |
| 委託先共通条件 | 28 | 27 | 26 | 22 |
| 委託先未設定時の共通融資 | 7 | 7 | 6 | 7 |
| 収入・税のプロフィール | 34 | 31 | 31 | 34 |
| 予測別の試算条件 | 30 | 20 | 20 | 30 |
| 価格モデルの入力 | 9 | 9 | 9 | 9 |
| 旧④表面利回り試算の入力 | 1 | 0 | 0 | 1 |
| 全物件共通費用・NISA | 9 | 9 | 9 | 9 |
| メンテ対象マスター | 6 | 5 | 5 | 6 |
| 購入計画の設定 | 23 | 20 | 20 | 23 |
| 選択ID・旧互換・管理値 | 7 | 4 | 4 | 7 |

## 保存キーごとの全比較

「入力先あり」はUIの準備状況です。実装の完了は別欄の表示／更新／保持のステータスで確認します。型・任意・null可・元定義・単位はJSONにも保持しています。辞書の具体キーは旧の定義配列を参照し、旧費用の既知キーだけは個別行を補っています。

### 路線・駅マスター

保存先：rei-portfolio-v2。共有範囲：全物件共通。路線IDと駅ID・順序を保持。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.railwayCatalog[].id<br>[src/railwayCatalog.ts:1](../../src/railwayCatalog.ts#L1) | /v2/settings<br>路線・駅：id<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.railwayCatalog[].name<br>[src/railwayCatalog.ts:1](../../src/railwayCatalog.ts#L1) | /v2/settings<br>路線・駅：name<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.railwayCatalog[].stations[].id<br>[src/railwayCatalog.ts:1](../../src/railwayCatalog.ts#L1) | /v2/settings<br>路線・駅：stations[].id<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.railwayCatalog[].stations[].name<br>[src/railwayCatalog.ts:1](../../src/railwayCatalog.ts#L1) | /v2/settings<br>路線・駅：stations[].name<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |

### 物件の基本情報・費用

保存先：rei-portfolio-v2。共有範囲：物件IDごと。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.properties[].facts.purchaseTerms.date<br>[src/purchaseTerms.ts:3](../../src/purchaseTerms.ts#L3) | /v2/purchase-conditions<br>購入年月日<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年月日（YYYY-MM-DD）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.purchaseTerms.rate<br>[src/purchaseTerms.ts:3](../../src/purchaseTerms.ts#L3) | /v2/purchase-conditions<br>購入時の確定金利<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／年<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.purchaseTerms.initialCash<br>[src/purchaseTerms.ts:3](../../src/purchaseTerms.ts#L3) | /v2/purchase-conditions<br>購入時の初期自己負担合計<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円保存（画面は万円）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.mansionRegion<br>[src/calculator.ts:32](../../src/calculator.ts#L32) | /v2/conditions<br>購入地域 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.mansionPurchaseAge<br>[src/calculator.ts:33](../../src/calculator.ts#L33) | —<br>mansionPurchaseAge<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧互換値。建築年月からの自動表示で上書きしない。現在のモデルはmansionPurchaseAgeを直接参照しない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.renewalTerms.mode<br>[src/renewalIncome.ts:3](../../src/renewalIncome.ts#L3) | /v2/renewal-costs<br>指定方法<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.renewalTerms.amount<br>[src/renewalIncome.ts:3](../../src/renewalIncome.ts#L3) | /v2/renewal-costs<br>更新料（固定金額／新家賃の月数）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>mode=monthsなら月数、fixedなら円<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.renewalTerms.intervalMonths<br>[src/renewalIncome.ts:3](../../src/renewalIncome.ts#L3) | /v2/renewal-costs<br>更新間隔（保存する月数）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月数<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.name<br>[src/calculator.ts:37](../../src/calculator.ts#L37) | /v2/conditions<br>物件名 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.propertyType<br>[src/calculator.ts:38](../../src/calculator.ts#L38) | /v2/conditions<br>物件種別 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.unitCount<br>[src/calculator.ts:39](../../src/calculator.ts#L39) | /v2/conditions<br>総戸数／戸数（一棟全体）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.groundFloors<br>[src/calculator.ts:40](../../src/calculator.ts#L40) | /v2/conditions<br>建物の地上階数 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.grossFloorArea<br>[src/calculator.ts:41](../../src/calculator.ts#L41) | /v2/conditions<br>建築延床面積（建物全体）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>㎡<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.managementFeePlan.enabled<br>[src/managementFeePlan.ts:2](../../src/managementFeePlan.ts#L2) | /v2/purchase-conditions<br>管理費の確定月額計画：managementFeePlan.enabled<br>[src/ManagementFeePlanEditor.tsx:1](../../src/ManagementFeePlanEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.managementFeePlan.periods[].id<br>[src/managementFeePlan.ts:1](../../src/managementFeePlan.ts#L1) | —<br>managementFeePlan.periods[].id<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>管理費期間IDを維持する。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.managementFeePlan.periods[].startMonth<br>[src/managementFeePlan.ts:1](../../src/managementFeePlan.ts#L1) | /v2/purchase-conditions<br>管理費の確定月額計画：managementFeePlan.periods[].startMonth<br>[src/ManagementFeePlanEditor.tsx:1](../../src/ManagementFeePlanEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年月（YYYY-MM、終了nullは終了未定）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.managementFeePlan.periods[].endMonth<br>[src/managementFeePlan.ts:1](../../src/managementFeePlan.ts#L1) | /v2/purchase-conditions<br>管理費の確定月額計画：managementFeePlan.periods[].endMonth<br>[src/ManagementFeePlanEditor.tsx:1](../../src/ManagementFeePlanEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年月（YYYY-MM、終了nullは終了未定）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.managementFeePlan.periods[].monthlyAmount<br>[src/managementFeePlan.ts:1](../../src/managementFeePlan.ts#L1) | /v2/purchase-conditions<br>管理費の確定月額計画：managementFeePlan.periods[].monthlyAmount<br>[src/ManagementFeePlanEditor.tsx:1](../../src/ManagementFeePlanEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／月<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.managementIncreaseRiskEnabled<br>[src/calculator.ts:48](../../src/calculator.ts#L48) | /v2/conditions /v2/purchase-conditions<br>管理費の上昇リスクを計上する<br>[src/CostIncreaseRiskFields.tsx:1](../../src/CostIncreaseRiskFields.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveIncreaseRiskEnabled<br>[src/calculator.ts:49](../../src/calculator.ts#L49) | /v2/conditions /v2/purchase-conditions<br>修繕積立金の上昇リスクを計上する<br>[src/CostIncreaseRiskFields.tsx:1](../../src/CostIncreaseRiskFields.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.url<br>[src/calculator.ts:50](../../src/calculator.ts#L50) | /v2/conditions<br>掲載元URL 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.buildingAge<br>[src/calculator.ts:51](../../src/calculator.ts#L51) | —<br>buildingAge<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧互換値。建築年月からの自動表示で上書きしない。現在のモデルはmansionPurchaseAgeを直接参照しない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.constructionYear<br>[src/calculator.ts:52](../../src/calculator.ts#L52) | /v2/conditions<br>建築年月 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.constructionMonth<br>[src/calculator.ts:53](../../src/calculator.ts#L53) | /v2/conditions<br>建築年月 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.nearestStation<br>[src/calculator.ts:54](../../src/calculator.ts#L54) | /v2/conditions<br>駅名 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.railwayLine<br>[src/calculator.ts:55](../../src/calculator.ts#L55) | /v2/conditions<br>路線 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.statutoryLife<br>[src/calculator.ts:56](../../src/calculator.ts#L56) | /v2/depreciation<br>法定耐用年数（その他の構造用・物件情報を参照）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.structure<br>[src/calculator.ts:57](../../src/calculator.ts#L57) | /v2/conditions<br>構造 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.acquisitionYear<br>[src/calculator.ts:58](../../src/calculator.ts#L58) | /v2/depreciation<br>取得・賃貸開始日（年）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.acquisitionMonth<br>[src/calculator.ts:59](../../src/calculator.ts#L59) | /v2/depreciation<br>取得・賃貸開始日（月）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.acquisitionDay<br>[src/calculator.ts:60](../../src/calculator.ts#L60) | /v2/depreciation<br>取得・賃貸開始日（日）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.depreciationMode<br>[src/calculator.ts:61](../../src/calculator.ts#L61) | /v2/depreciation<br>償却費の指定方法<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.acquisitionTax<br>[src/calculator.ts:62](../../src/calculator.ts#L62) | /v2/conditions<br>不動産取得税<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.insuranceBilling.amount<br>[src/periodCosts.ts:2](../../src/periodCosts.ts#L2) | /v2/conditions<br>火災・地震保険：amount<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.insuranceBilling.period<br>[src/periodCosts.ts:3](../../src/periodCosts.ts#L3) | /v2/conditions<br>火災・地震保険：period<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.insuranceBilling.years<br>[src/periodCosts.ts:4](../../src/periodCosts.ts#L4) | /v2/conditions<br>火災・地震保険：years<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.propertyTaxAnnual<br>[src/calculator.ts:64](../../src/calculator.ts#L64) | /v2/conditions<br>固定資産税・都市計画税（年額）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.otherCostDescription<br>[src/calculator.ts:65](../../src/calculator.ts#L65) | /v2/conditions<br>費用の内容<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.price<br>[src/calculator.ts:66](../../src/calculator.ts#L66) | /v2/conditions<br>購入価格 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.rent<br>[src/calculator.ts:67](../../src/calculator.ts#L67) | /v2/conditions<br>月額家賃 必須<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.area<br>[src/calculator.ts:68](../../src/calculator.ts#L68) | /v2/conditions<br>専有面積 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>㎡<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.siteArea<br>[src/calculator.ts:69](../../src/calculator.ts#L69) | /v2/conditions /v2/depreciation<br>敷地面積（建物全体）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>㎡<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.landShareNumerator<br>[src/calculator.ts:70](../../src/calculator.ts#L70) | /v2/conditions /v2/depreciation<br>共有持分（分子）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>持分の分子／分母（小数可）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.landShareDenominator<br>[src/calculator.ts:71](../../src/calculator.ts#L71) | /v2/conditions /v2/depreciation<br>共有持分（分母）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>持分の分子／分母（小数可）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.buildingConsumptionTax<br>[src/calculator.ts:72](../../src/calculator.ts#L72) | /v2/conditions /v2/depreciation<br>建物の消費税額<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.landUnitPrice<br>[src/calculator.ts:73](../../src/calculator.ts#L73) | /v2/conditions /v2/depreciation<br>土地の平均単価<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／㎡<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.layout<br>[src/calculator.ts:74](../../src/calculator.ts#L74) | /v2/conditions<br>間取り 任意<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.buildingRatio<br>[src/calculator.ts:80](../../src/calculator.ts#L80) | /v2/conditions /v2/depreciation<br>販売価格のうち建物割合（手入力時）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.buildingAllocationMode<br>[src/calculator.ts:81](../../src/calculator.ts#L81) | /v2/conditions /v2/depreciation<br>建物割合の指定方法<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveContributionPlan.enabled<br>[src/reserveContributionPlan.ts:2](../../src/reserveContributionPlan.ts#L2) | /v2/purchase-conditions<br>修繕積立金の期間計画：reserveContributionPlan.enabled<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveContributionPlan.periods[].id<br>[src/reserveContributionPlan.ts:1](../../src/reserveContributionPlan.ts#L1) | —<br>reserveContributionPlan.periods[].id<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>期間IDを維持する。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.reserveContributionPlan.periods[].startYear<br>[src/reserveContributionPlan.ts:1](../../src/reserveContributionPlan.ts#L1) | /v2/purchase-conditions<br>修繕積立金の期間計画：reserveContributionPlan.periods[].startYear<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveContributionPlan.periods[].endYear<br>[src/reserveContributionPlan.ts:1](../../src/reserveContributionPlan.ts#L1) | /v2/purchase-conditions<br>修繕積立金の期間計画：reserveContributionPlan.periods[].endYear<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveContributionPlan.periods[].monthlyAmount<br>[src/reserveContributionPlan.ts:1](../../src/reserveContributionPlan.ts#L1) | /v2/purchase-conditions<br>修繕積立金の期間計画：reserveContributionPlan.periods[].monthlyAmount<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.depreciation<br>[src/calculator.ts:83](../../src/calculator.ts#L83) | /v2/depreciation<br>年間減価償却費<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.closing<br>[src/calculator.ts:84](../../src/calculator.ts#L84) | /v2/conditions<br>購入諸費用（取得税を除く）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.scale<br>[src/calculator.ts:85](../../src/calculator.ts#L85) | /v2/conditions<br>建物全体の規模（旧の比較区分）<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 原本UIあり・通常画面の接続待ち<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>修正版02に自動／指定・比較区分のUIが存在。通常の方式・区分編集接続が保留。Figmaへの再追加不要。 | 対応完了／要確認・保留／対応完了 |
| portfolio.properties[].facts.vacancyRiskEnabled<br>[src/calculator.ts:86](../../src/calculator.ts#L86) | /v2/conditions<br>空室リスクを計上する<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.reserveDeductible<br>[src/calculator.ts:87](../../src/calculator.ts#L87) | /v2/depreciation<br>修繕積立金の経費算入<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.*<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | —<br>月額費用の上書き値 costs.*<br>画面での直接編集なし | 元値保持・直接編集対象外<br>円（家賃・costsは月額、償却は年額）<br>既知キーは具体キーで別行に照合。未知キーも削除しない。null／未登録は概算値、０は実額０円。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.costs.management<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/conditions<br>管理組合への管理費<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.reserve<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/conditions<br>管理組合への修繕積立金<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.insurance<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/conditions<br>保険料の旧月額上書き<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br>旧の月額上書きを新のinsuranceBilling／propertyTaxAnnualの入力と重複させない。未登録・null・０を保持し、未編集で新形式へ強制変換しない。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.tax<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/conditions<br>固定資産税の旧月額上書き<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br>旧の月額上書きを新のinsuranceBilling／propertyTaxAnnualの入力と重複させない。未登録・null・０を保持し、未編集で新形式へ強制変換しない。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.other<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/conditions<br>その他の費用<br>[src/v2/common/forms/PropertyDataPage.tsx:1](../../src/v2/common/forms/PropertyDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（家賃・costsは月額、償却は年額）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.costs.agency<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/finance-conditions<br>委託先未設定時の管理委託費<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 原本UIあり・通常画面の接続待ち<br>円（家賃・costsは月額、償却は年額）<br>修正版13/15の会社未設定状態に物件別管理委託費・税理士費用の概算／実額UIが存在。通常の編集接続が保留。会社共通料金へ移さない。 | 対応完了／要確認・保留／対応完了 |
| portfolio.properties[].facts.costs.accountant<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | /v2/finance-conditions<br>委託先未設定時の税理士費用<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 原本UIあり・通常画面の接続待ち<br>円（家賃・costsは月額、償却は年額）<br>修正版13/15の会社未設定状態に物件別管理委託費・税理士費用の概算／実額UIが存在。通常の編集接続が保留。会社共通料金へ移さない。 | 対応完了／要確認・保留／対応完了 |
| portfolio.properties[].facts.costs.repair<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | —<br>旧メンテ積立上書き<br>画面での直接編集なし | 元値保持・直接編集対象外<br>円（家賃・costsは月額、償却は年額）<br>現在のoperatingCostsはrepairを０、warrantyをrepairWarranty由来で扱う。旧の上書き値を新入力として復活させない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.costs.warranty<br>[src/calculator.ts:88](../../src/calculator.ts#L88) | —<br>旧保証料上書き<br>画面での直接編集なし | 元値保持・直接編集対象外<br>円（家賃・costsは月額、償却は年額）<br>現在のoperatingCostsはrepairを０、warrantyをrepairWarranty由来で扱う。旧の上書き値を新入力として復活させない。 | 対象外／対象外／対応完了 |

### 物件評価・長期資金計画の入力

保存先：rei-portfolio-v2。共有範囲：物件IDごと。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.properties[].facts.assessment.lifecycle<br>[src/propertyAssessment.ts:6](../../src/propertyAssessment.ts#L6) | /v2/assessment<br>lifecycle<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.checks.*.status<br>[src/propertyAssessment.ts:2](../../src/propertyAssessment.ts#L2) | /v2/assessment<br>checks.*.status<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.checks.*.note<br>[src/propertyAssessment.ts:2](../../src/propertyAssessment.ts#L2) | /v2/assessment<br>checks.*.note<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.documents.*<br>[src/propertyAssessment.ts:8](../../src/propertyAssessment.ts#L8) | /v2/assessment<br>documents.*<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.risks.*.status<br>[src/propertyAssessment.ts:2](../../src/propertyAssessment.ts#L2) | /v2/assessment<br>risks.*.status<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.risks.*.note<br>[src/propertyAssessment.ts:2](../../src/propertyAssessment.ts#L2) | /v2/assessment<br>risks.*.note<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.amenities.*<br>[src/propertyAssessment.ts:10](../../src/propertyAssessment.ts#L10) | /v2/assessment<br>amenities.*<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.drivers.*.presence<br>[src/propertyAssessment.ts:11](../../src/propertyAssessment.ts#L11) | /v2/assessment<br>drivers.*.presence<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.drivers.*.budgeted<br>[src/propertyAssessment.ts:11](../../src/propertyAssessment.ts#L11) | /v2/assessment<br>drivers.*.budgeted<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.basis<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.basis<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.startYear<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.startYear<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.years<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.years<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.balance<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.balance<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.annualContribution<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.annualContribution<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.increase<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.increase<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.costInflation<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.costInflation<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.complete<br>[src/propertyAssessment.ts:12](../../src/propertyAssessment.ts#L12) | /v2/assessment<br>funding.complete<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.works[].id<br>[src/propertyAssessment.ts:4](../../src/propertyAssessment.ts#L4) | —<br>工事予定ID<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>追加・削除時の参照ID。利用者の直接編集対象ではなく、既存IDと順序を保持する。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.works[].name<br>[src/propertyAssessment.ts:4](../../src/propertyAssessment.ts#L4) | /v2/assessment<br>funding.works[].name<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.works[].year<br>[src/propertyAssessment.ts:4](../../src/propertyAssessment.ts#L4) | /v2/assessment<br>funding.works[].year<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.works[].month<br>[src/propertyAssessment.ts:4](../../src/propertyAssessment.ts#L4) | /v2/assessment<br>funding.works[].month<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.funding.works[].amount<br>[src/propertyAssessment.ts:4](../../src/propertyAssessment.ts#L4) | /v2/assessment<br>funding.works[].amount<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.evidence<br>[src/propertyAssessment.ts:13](../../src/propertyAssessment.ts#L13) | /v2/assessment<br>evidence<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.checkedOn<br>[src/propertyAssessment.ts:13](../../src/propertyAssessment.ts#L13) | /v2/assessment<br>checkedOn<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.notes<br>[src/propertyAssessment.ts:13](../../src/propertyAssessment.ts#L13) | /v2/assessment<br>notes<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.assessment.stationMinutes<br>[src/propertyAssessment.ts:13](../../src/propertyAssessment.ts#L13) | /v2/conditions<br>駅から徒歩 任意<br>[src/v2/screens/14-assessment/AssessmentDataPage.tsx:1](../../src/v2/screens/14-assessment/AssessmentDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>分（０～240）<br>旧保存先はfacts.assessment.stationMinutes。facts直下にstationMinutesを新設して二重管理しない。 | 対応完了／対応完了／対応完了 |

### メンテ台数・保証・旧予定

保存先：rei-portfolio-v2。共有範囲：物件IDごと（対象ID参照）。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.properties[].facts.repairEvents[].id<br>[src/repairPlan.ts:5](../../src/repairPlan.ts#L5) | —<br>repairEvents[].id<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>旧予定のID・経費属性・積立開始月は利用者向けの追加入力ではない。予定名・年月金額を更新するときも元の属性を保持。故障実費と旧積立予定の扱いを混同しない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.repairEvents[].name<br>[src/repairPlan.ts:5](../../src/repairPlan.ts#L5) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].name<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].year<br>[src/repairPlan.ts:5](../../src/repairPlan.ts#L5) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].year<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].month<br>[src/repairPlan.ts:5](../../src/repairPlan.ts#L5) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].month<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].amount<br>[src/repairPlan.ts:5](../../src/repairPlan.ts#L5) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].amount<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].expense<br>[src/repairPlan.ts:6](../../src/repairPlan.ts#L6) | —<br>repairEvents[].expense<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧予定のID・経費属性・積立開始月は利用者向けの追加入力ではない。予定名・年月金額を更新するときも元の属性を保持。故障実費と旧積立予定の扱いを混同しない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.repairEvents[].savingStart<br>[src/repairPlan.ts:6](../../src/repairPlan.ts#L6) | —<br>repairEvents[].savingStart<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧予定のID・経費属性・積立開始月は利用者向けの追加入力ではない。予定名・年月金額を更新するときも元の属性を保持。故障実費と旧積立予定の扱いを混同しない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].facts.repairEvents[].savingDuration<br>[src/repairPlan.ts:6](../../src/repairPlan.ts#L6) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].savingDuration<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].second.year<br>[src/repairPlan.ts:7](../../src/repairPlan.ts#L7) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].second.year<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].second.month<br>[src/repairPlan.ts:7](../../src/repairPlan.ts#L7) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].second.month<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairEvents[].second.amount<br>[src/repairPlan.ts:7](../../src/repairPlan.ts#L7) | /v2/maintenance<br>旧メンテ予定（互換設定）：repairEvents[].second.amount<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairUnits.*<br>[src/calculator.ts:44](../../src/calculator.ts#L44) | /v2/maintenance<br>対象別の台数・箇所数<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].facts.repairWarranty.enabled<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.enabled<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.startDate<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.startDate<br>画面での直接編集なし | 元値保持・直接編集対象外<br>年月日（YYYY-MM-DD）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.amount<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.amount<br>画面での直接編集なし | 元値保持・直接編集対象外<br>円（元型・入力ラベルも照合）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.period<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.period<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.coverage[].targetId<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.coverage[].targetId<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.coverage[].mode<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.coverage[].mode<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairWarranty.coverage[].limit<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | —<br>旧物件別保証（保存値のみ）：repairWarranty.coverage[].limit<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。 | 対応完了／対象外／対応完了 |
| portfolio.properties[].facts.repairEnrollment.enabled<br>[src/repairWarranty.ts:6](../../src/repairWarranty.ts#L6) | /v2/maintenance /v2/purchase-conditions<br>設備保証への加入<br>[src/v2/common/forms/PropertyWarrantyEnrollmentFields.tsx:1](../../src/v2/common/forms/PropertyWarrantyEnrollmentFields.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／未着手 |
| portfolio.properties[].facts.repairEnrollment.startDate<br>[src/repairWarranty.ts:6](../../src/repairWarranty.ts#L6) | /v2/maintenance /v2/purchase-conditions<br>設備保証の加入年月日<br>[src/v2/common/forms/PropertyWarrantyEnrollmentFields.tsx:1](../../src/v2/common/forms/PropertyWarrantyEnrollmentFields.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年月日（YYYY-MM-DD）<br> | 対応完了／対応完了／未着手 |

### 委託先共通条件

保存先：rei-portfolio-v2。共有範囲：管理委託先IDごと。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.managementCompanies[].equipmentWarranty.amount<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.amount<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（periodで月額／年額）<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].equipmentWarranty.period<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.period<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].targetId<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.coverage[].targetId<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].mode<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.coverage[].mode<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].limit<br>[src/repairWarranty.ts:5](../../src/repairWarranty.ts#L5) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.coverage[].limit<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１台・１故障<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].equipmentWarranty.provided<br>[src/management.ts:2](../../src/management.ts#L2) | /v2/companies/edit<br>会社の設備保証：equipmentWarranty.provided<br>[src/CompanyEquipmentWarrantyEditor.tsx:1](../../src/CompanyEquipmentWarrantyEditor.tsx#L1) | 入力先あり（接続進捗は別欄）<br>boolean（会社の提供有無）<br> | 対応完了／対応完了／未着手 |
| portfolio.managementCompanies[].renewalOwnerPercent<br>[src/management.ts:12](../../src/management.ts#L12) | /v2/companies/edit<br>更新料のオーナー受取割合<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.financeClosing<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>購入諸費用の借入組込<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.down<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>頭金<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.rate<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>金利<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.years<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>返済期間<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.vacancy<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>空室率<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.bankName<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>紹介銀行名・融資プラン<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].finance.yearsMode<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>返済期間の初期値<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 原本UIあり・通常画面の接続待ち<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>修正版13/15に償却残期間から自動／手動指定の選択UIが存在。通常の方式保存・自動算出は保留。Figmaへの再追加不要。 | 対応完了／要確認・保留／対応完了 |
| portfolio.managementCompanies[].id<br>[src/management.ts:14](../../src/management.ts#L14) | —<br>管理委託先ID<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>同じ会社名でもIDで紐付ける。名称変更で物件の所属を変えない。 | 対象外／対象外／対応完了 |
| portfolio.managementCompanies[].name<br>[src/management.ts:15](../../src/management.ts#L15) | /v2/companies/edit<br>管理会社名 必須<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].managementMode<br>[src/management.ts:16](../../src/management.ts#L16) | /v2/companies/edit<br>管理委託費の方式<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].managementRate<br>[src/management.ts:17](../../src/management.ts#L17) | /v2/companies/edit<br>月額賃料に対する割合<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].managementMonthly<br>[src/management.ts:18](../../src/management.ts#L18) | /v2/companies/edit<br>登録済み固定金額<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／月<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].brokerage<br>[src/management.ts:19](../../src/management.ts#L19) | /v2/companies/edit<br>会社共通費用：brokerage<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].advertising<br>[src/management.ts:20](../../src/management.ts#L20) | /v2/companies/edit<br>会社共通費用：advertising<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].photography<br>[src/management.ts:21](../../src/management.ts#L21) | /v2/companies/edit<br>会社共通費用：photography<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].renewal<br>[src/management.ts:22](../../src/management.ts#L22) | /v2/companies/edit<br>会社共通費用：renewal<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].guarantee<br>[src/management.ts:23](../../src/management.ts#L23) | /v2/companies/edit<br>会社共通費用：guarantee<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].cleaning<br>[src/management.ts:24](../../src/management.ts#L24) | /v2/companies/edit<br>会社共通費用：cleaning<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].restoration<br>[src/management.ts:25](../../src/management.ts#L25) | /v2/companies/edit<br>会社共通費用：restoration<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].accountant<br>[src/management.ts:26](../../src/management.ts#L26) | /v2/companies/edit<br>会社共通費用：accountant<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年<br> | 対応完了／対応完了／対応完了 |
| portfolio.managementCompanies[].memo<br>[src/management.ts:27](../../src/management.ts#L27) | /v2/companies/edit<br>会社ごとのメモ<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |

### 委託先未設定時の共通融資

保存先：rei-portfolio-v2。共有範囲：portfolio.finance。会社financeがあれば会社条件優先。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.finance.financeClosing<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>購入諸費用の借入組込<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.down<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>頭金<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.rate<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>金利<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.years<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>返済期間<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.vacancy<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>空室率<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.bankName<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>紹介銀行名・融資プラン<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。 | 対応完了／対応完了／対応完了 |
| portfolio.finance.yearsMode<br>[src/management.ts:4](../../src/management.ts#L4) | /v2/finance-conditions<br>返済期間の初期値<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 原本UIあり・通常画面の接続待ち<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>修正版13/15に償却残期間から自動／手動指定の選択UIが存在。通常の方式保存・自動算出は保留。Figmaへの再追加不要。 | 対応完了／要確認・保留／対応完了 |

### 収入・税のプロフィール

保存先：rei-profile-v1。共有範囲：全物件共通。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| profile.birthYear<br>[src/calculator.ts:183](../../src/calculator.ts#L183) | /v2/settings<br>生まれ年<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年<br> | 対応完了／対応完了／対応完了 |
| profile.salary<br>[src/calculator.ts:184](../../src/calculator.ts#L184) | /v2/settings<br>給与年収（額面）<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円／年<br> | 対応完了／対応完了／対応完了 |
| profile.sideRevenue<br>[src/calculator.ts:185](../../src/calculator.ts#L185) | /v2/settings<br>副業の年間売上<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円／年<br> | 対応完了／対応完了／対応完了 |
| profile.sideCosts<br>[src/calculator.ts:186](../../src/calculator.ts#L186) | /v2/settings<br>副業の年間経費<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円／年<br> | 対応完了／対応完了／対応完了 |
| profile.deductions<br>[src/calculator.ts:187](../../src/calculator.ts#L187) | —<br>deductions<br>画面での直接編集なし | 元値保持・直接編集対象外<br>万円／年（旧合計。控除明細の円とは別）<br>旧の合計控除。normalizeProfileで未分類を引き継ぐ。新の明細合計で消さない。 | 対象外／対象外／対応完了 |
| profile.residentDeductions<br>[src/calculator.ts:188](../../src/calculator.ts#L188) | —<br>residentDeductions<br>画面での直接編集なし | 元値保持・直接編集対象外<br>万円／年（旧合計。控除明細の円とは別）<br>旧の合計控除。normalizeProfileで未分類を引き継ぐ。新の明細合計で消さない。 | 対象外／対象外／対応完了 |
| profile.withheld<br>[src/calculator.ts:189](../../src/calculator.ts#L189) | /v2/settings<br>源泉徴収税額（所得税）<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.saved<br>[src/calculator.ts:190](../../src/calculator.ts#L190) | —<br>saved<br>画面での直接編集なし | 元値保持・直接編集対象外<br>boolean（確認済み）<br>プロフィール確認済みフラグ。保存操作に合わせて維持。 | 対象外／対象外／対応完了 |
| profile.deductionItems.social.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.social.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.social.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.social.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.mutual.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.mutual.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.mutual.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.mutual.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.life.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.life.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.life.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.life.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.earthquake.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.earthquake.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.earthquake.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.earthquake.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.widow.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.widow.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.widow.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.widow.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.student.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.student.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.student.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.student.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.spouse.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.spouse.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.spouse.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.spouse.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.dependent.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.dependent.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.dependent.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.dependent.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.relative.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.relative.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.relative.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.relative.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.casualty.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.casualty.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.casualty.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.casualty.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.medical.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.medical.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.medical.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.medical.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.donation.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.donation.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.donation.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.donation.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.legacy.income<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.legacy.income<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |
| profile.deductionItems.legacy.resident<br>[src/calculator.ts:180](../../src/calculator.ts#L180) | /v2/settings<br>所得税／住民税の控除：deductionItems.legacy.resident<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／年（生まれ年は西暦）<br> | 対応完了／対応完了／対応完了 |

### 予測別の試算条件

保存先：rei-portfolio-v2。共有範囲：物件ID×予測キー（旧はoptimistic/pessimistic）。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.properties[].forecasts.{forecast}.horizon<br>[src/calculator.ts:473](../../src/calculator.ts#L473) | /v2/scenario-settings<br>試算期間<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentGrowth<br>[src/calculator.ts:474](../../src/calculator.ts#L474) | /v2/scenario-settings<br>rentGrowth<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／家賃改定（２年ごと）<br>旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentGrowthMode<br>[src/calculator.ts:475](../../src/calculator.ts#L475) | /v2/scenario-settings<br>rentGrowthMode<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentGrowthAmount<br>[src/calculator.ts:476](../../src/calculator.ts#L476) | /v2/scenario-settings<br>rentGrowthAmount<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円／月額家賃の改定幅（新UIの千円から×1000）<br>旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].startYear<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].startYear<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].endYear<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].endYear<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].mode<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].mode<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].value<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].value<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>mode=percentなら％、amountなら円（新UI千円から×1000）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].capEnabled<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].capEnabled<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].capPercent<br>[src/rentSchedule.ts:1](../../src/rentSchedule.ts#L1) | /v2/scenario-settings<br>家賃期間行：rentPeriods[].capPercent<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.managementInflation<br>[src/calculator.ts:478](../../src/calculator.ts#L478) | —<br>managementInflation<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].startYear<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].startYear<br>画面での直接編集なし | 元値保持・直接編集対象外<br>西暦年（nullの終了年は終了なし）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].endYear<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].endYear<br>画面での直接編集なし | 元値保持・直接編集対象外<br>西暦年（nullの終了年は終了なし）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].managementEveryYears<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].managementEveryYears<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].managementRate<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].managementRate<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].reserveEveryYears<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].reserveEveryYears<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].reserveRate<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | —<br>inflationPeriods[].reserveRate<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.reserveInflation<br>[src/calculator.ts:480](../../src/calculator.ts#L480) | —<br>reserveInflation<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.nisaReturn<br>[src/calculator.ts:481](../../src/calculator.ts#L481) | —<br>nisaReturn<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％／年<br>旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].forecasts.{forecast}.startYear<br>[src/calculator.ts:482](../../src/calculator.ts#L482) | /v2/scenario-settings<br>試算開始年<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].startYear<br>[src/calculator.ts:466](../../src/calculator.ts#L466) | /v2/scenario-settings<br>金利期間行：ratePeriods[].startYear<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].endYear<br>[src/calculator.ts:467](../../src/calculator.ts#L467) | /v2/scenario-settings<br>金利期間行：ratePeriods[].endYear<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].intervalMonths<br>[src/calculator.ts:468](../../src/calculator.ts#L468) | /v2/scenario-settings<br>金利期間行：ratePeriods[].intervalMonths<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月数<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].step<br>[src/calculator.ts:469](../../src/calculator.ts#L469) | /v2/scenario-settings<br>金利期間行：ratePeriods[].step<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rateEvery<br>[src/calculator.ts:484](../../src/calculator.ts#L484) | /v2/scenario-settings<br>rateEvery<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年（期間行のintervalMonthsは月）<br>旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.rateStep<br>[src/calculator.ts:485](../../src/calculator.ts#L485) | /v2/scenario-settings<br>rateStep<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br>旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.salePriceRatio<br>[src/calculator.ts:486](../../src/calculator.ts#L486) | /v2/scenario-settings<br>想定売却価格（購入価格に対する割合）<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.saleCosts<br>[src/calculator.ts:487](../../src/calculator.ts#L487) | /v2/scenario-settings<br>個別物件の売却諸費用<br>[src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx:1](../../src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>万円<br>修正版24に売却年月・諸費用の入力が存在し、通常の表示・更新も接続済み。過去のUI不足判定へ戻さない。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.saleAfterMonths<br>[src/calculator.ts:488](../../src/calculator.ts#L488) | /v2/scenario-settings<br>個別物件の売却時期<br>[src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx:1](../../src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>試算開始からの月数（売却月を含む）<br>修正版24に売却年月・諸費用の入力が存在し、通常の表示・更新も接続済み。過去のUI不足判定へ戻さない。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.targetGrossYield<br>[src/calculator.ts:489](../../src/calculator.ts#L489) | —<br>予測内の旧目標表面利回り<br>画面での直接編集なし | 元値保持・直接編集対象外<br>％<br>現在の旧④はrei-projection-v1.targetGrossYieldを使う。予測内の同名値は互換保持し、共通値へ勝手に上書きしない。実際の旧④入力はprojection.targetGrossYield行で管理する。 | 対象外／対象外／対応完了 |

### 価格モデルの入力

保存先：rei-portfolio-v2。共有範囲：物件ID×予測キー。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.properties[].forecasts.{forecast}.mansionExit.cohort<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.cohort<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenario<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.scenario<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.marketMode<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.marketMode<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.marketGrowth<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.marketGrowth<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>率は小数、弾力性は倍率（UIの％との変換が必要）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.baseYear<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.baseYear<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.demandElasticity<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.demandElasticity<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>率は小数、弾力性は倍率（UIの％との変換が必要）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.楽観<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.scenarioShifts.楽観<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>率は小数、弾力性は倍率（UIの％との変換が必要）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.標準<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.scenarioShifts.標準<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>率は小数、弾力性は倍率（UIの％との変換が必要）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.悲観<br>[src/mansionExitSettings.ts:3](../../src/mansionExitSettings.ts#L3) | /v2/sale-reference<br>mansionExit.scenarioShifts.悲観<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>率は小数、弾力性は倍率（UIの％との変換が必要）<br> | 対応完了／対応完了／対応完了 |

### 旧④表面利回り試算の入力

保存先：rei-projection-v1。共有範囲：旧の共通試算条件。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| projection.targetGrossYield<br>[src/calculator.ts:489](../../src/calculator.ts#L489) | /v2/sale-basis<br>目標表面利回り<br>[src/v2/common/route-entries/CalculationPages.tsx:1](../../src/v2/common/route-entries/CalculationPages.tsx#L1) | 原本の入力先不足・課題対応待ち<br>％<br>実保存先はrei-projection-v1.targetGrossYield。旧④独立ツールの入力画面がない。新の参考価格は代替ではなく、独立ツールのUI課題対応後に表示・更新する。 | 要確認・保留／要確認・保留／対応完了 |

### 全物件共通費用・NISA

保存先：rei-portfolio-v2。共有範囲：全物件共通。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.inflation.managementInflation<br>[src/portfolio.ts:53](../../src/portfolio.ts#L53) | /v2/settings<br>全物件共通費用：managementInflation<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.reserveInflation<br>[src/portfolio.ts:53](../../src/portfolio.ts#L53) | /v2/settings<br>全物件共通費用：reserveInflation<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].startYear<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].startYear<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].endYear<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].endYear<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].managementEveryYears<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].managementEveryYears<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].managementRate<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].managementRate<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].reserveEveryYears<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].reserveEveryYears<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.inflation.inflationPeriods[].reserveRate<br>[src/costInflation.ts:2](../../src/costInflation.ts#L2) | /v2/settings<br>全物件共通費用：inflationPeriods[].reserveRate<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.nisaReturn<br>[src/portfolio.ts:52](../../src/portfolio.ts#L52) | /v2/settings<br>NISAの想定利回り<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／年<br> | 対応完了／対応完了／対応完了 |

### メンテ対象マスター

保存先：rei-portfolio-v2。共有範囲：全物件共通。対象IDを維持。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.repairTargets[].id<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | —<br>メンテ対象ID<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>全物件の台数・保証対象の参照ID。利用者の直接編集対象にせず保持する。 | 対象外／対象外／対応完了 |
| portfolio.repairTargets[].name<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | /v2/settings/maintenance-master<br>共通対象：name<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.repairTargets[].scope<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | /v2/settings/maintenance-master<br>共通対象：scope<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.repairTargets[].firstAge<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | /v2/settings/maintenance-master<br>共通対象：firstAge<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>年数（周期０は初回のみ）<br> | 対応完了／対応完了／対応完了 |
| portfolio.repairTargets[].interval<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | /v2/settings/maintenance-master<br>共通対象：interval<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.repairTargets[].unitCost<br>[src/repairWarranty.ts:4](../../src/repairWarranty.ts#L4) | /v2/settings/maintenance-master<br>共通対象：unitCost<br>[src/v2/common/maintenance/MaintenanceDataPage.tsx:1](../../src/v2/common/maintenance/MaintenanceDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（元型・入力ラベルも照合）<br> | 対応完了／対応完了／対応完了 |

### 購入計画の設定

保存先：rei-portfolio-v2。共有範囲：購入計画IDごと。物件ID参照。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.purchasePlans[].id<br>[src/purchasePlan.ts:33](../../src/purchasePlan.ts#L33) | —<br>購入計画ID<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>プランの選択・複製・削除で参照整合性を維持。 | 対象外／対象外／対応完了 |
| portfolio.purchasePlans[].name<br>[src/purchasePlan.ts:33](../../src/purchasePlan.ts#L33) | /v2/purchase-plan/plans<br>プラン名<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.forecast<br>[src/purchasePlan.ts:32](../../src/purchasePlan.ts#L32) | /v2/purchase-plan<br>使用する予測<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>旧はoptimistic/pessimisticの２値。新の標準は旧型で保存不可。標準を別キーへ黙って置換しない。 | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].propertyId<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>購入する物件<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].year<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>購入年月／売却年月<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].month<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>購入年月／売却年月<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].initialCash<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>初期自己負担（1件目も編集可）<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円（新UIが万円なら×10000／÷10000）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].downPayment<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | —<br>旧downPayment<br>画面での直接編集なし | 元値保持・直接編集対象外<br>円（新UIが万円なら×10000／÷10000）<br>normalizedPurchasePlansが旧値を除去する。initialCashと同一値として自動転記しない。 | 対象外／対象外／対応完了 |
| portfolio.purchasePlans[].plan.items[].rateAdjustment<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>金利優遇（元の金利から差引）<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>％／ポイント（変動方式amountは円、元型の契約を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].buildingAtPurchase<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>参照方法<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].saleDate.year<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>購入年月／売却年月<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.items[].saleDate.month<br>[src/purchasePlan.ts:5](../../src/purchasePlan.ts#L5) | /v2/purchase-plan/property<br>購入年月／売却年月<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].id<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | —<br>繰上返済設定ID<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>追加／削除後もIDと実行順を保持する。 | 対象外／対象外／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].targetPropertyId<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：targetPropertyId<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].funding<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：funding<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].propertySource<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：propertySource<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].sourcePropertyId<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：sourcePropertyId<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].year<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：year<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].month<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：month<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].amount<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：amount<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>円またはnull（新UI万円との変換。nullは全額、0は0円）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].repeat<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：repeat<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].endYear<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：endYear<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>西暦年（nullの終了年は終了なし）<br> | 対応完了／対応完了／対応完了 |
| portfolio.purchasePlans[].plan.prepayments[].endMonth<br>[src/prepaymentTypes.ts:1](../../src/prepaymentTypes.ts#L1) | /v2/purchase-plan/transfers<br>繰上返済：endMonth<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>月（１～12）<br> | 対応完了／対応完了／対応完了 |

### 選択ID・旧互換・管理値

保存先：rei-portfolio-v2。共有範囲：ルート／物件／計画のIDを保持。

| 保存キー・元型 | 新UIの入力・参照先 | 準備状況・受渡しの注意 | 表示／更新／保持 |
|---|---|---|---|
| portfolio.version<br>[src/portfolio.ts:54](../../src/portfolio.ts#L54) | —<br>version<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>選択ID・旧形式・バージョンは画面の入力項目ではない。旧正規化と参照IDを保持し、新規保存で落とさない。 | 対象外／対象外／対応完了 |
| portfolio.selectedId<br>[src/portfolio.ts:56](../../src/portfolio.ts#L56) | /v2/compare<br>物件名リンクから選択<br>[src/v2/common/data/DataContext.tsx:1](../../src/v2/common/data/DataContext.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br>現状は固定物件名と共通URL。IDを選択状態またはURLへ渡し、サイドバー・各ページ・再読込で同じ物件を参照する。 | 対応完了／対応完了／対応完了 |
| portfolio.selectedManagementCompanyId<br>[src/portfolio.ts:59](../../src/portfolio.ts#L59) | —<br>selectedManagementCompanyId<br>画面での直接編集なし | 元値保持・直接編集対象外<br>ID／文字列／日付（型参照）<br>選択ID・旧形式・バージョンは画面の入力項目ではない。旧正規化と参照IDを保持し、新規保存で落とさない。 | 対象外／対象外／対応完了 |
| portfolio.selectedPurchasePlanId<br>[src/portfolio.ts:51](../../src/portfolio.ts#L51) | /v2/purchase-plan<br>購入プラン<br>[src/v2/common/purchase-plan/PurchaseDataPage.tsx:1](../../src/v2/common/purchase-plan/PurchaseDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br> | 対応完了／対応完了／対応完了 |
| portfolio.properties[].id<br>[src/portfolio.ts:39](../../src/portfolio.ts#L39) | —<br>id<br>画面での直接編集なし | 元値保持・直接編集対象外<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br>選択ID・旧形式・バージョンは画面の入力項目ではない。旧正規化と参照IDを保持し、新規保存で落とさない。 | 対象外／対象外／対応完了 |
| portfolio.properties[].managementCompanyId<br>[src/portfolio.ts:41](../../src/portfolio.ts#L41) | /v2/finance-conditions<br>選択中の管理会社<br>[src/v2/common/forms/SharedDataPages.tsx:1](../../src/v2/common/forms/SharedDataPages.tsx#L1) | 入力先あり（接続進捗は別欄）<br>ID／文字列／日付（型参照）<br>保存データ接続時に未設定と旧参照を区別する候補を補完。null／undefined／会社IDを区別し、会社名ではなくIDで保存する。 | 対応完了／対応完了／対応完了 |
| portfolio.properties[].selectedForecast<br>[src/portfolio.ts:44](../../src/portfolio.ts#L44) | /v2/scenario-settings<br>編集中の予測<br>[src/v2/common/forms/ForecastDataPage.tsx:1](../../src/v2/common/forms/ForecastDataPage.tsx#L1) | 入力先あり（接続進捗は別欄）<br>元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）<br> | 対応完了／対応完了／対応完了 |

## 旧形式の読み込み経路

| 旧保存先 | 正規の接続先 | 注意 |
|---|---|---|
| portfolio.properties[].projection | portfolio.properties[].forecasts.{forecast} | 旧単一予測。normalizePortfolio／forecastsForの補完規則を再利用。予測なし・選択なしを新UIのサンプルで埋めない。 |
| portfolio.purchasePlan | portfolio.purchasePlans[].plan | normalizedPurchasePlans／storePurchasePlansで旧単一計画と選択計画の写しを同期。二重に編集しない。 |
| rei-projection-v1 | commonProjection／portfolio.inflation／portfolio.nisaReturn／各物件予測 | Simulator.tsxの初期化・commonInflation・withoutInflationに従う。全キーを各物件に一律コピーしない。targetGrossYieldは旧独立ツールの条件として保持。 |
| rei-property-v1 | portfolio.properties[].facts / portfolio.finance | normalizePortfolioの移行経路を維持。旧融資値と物件固有値を分離。 |

## 今回の検証範囲

現行の型・保存処理・入力部品をソースで再照合しました。node scripts/check-v2-data-store.mjsで保存・再読込・未編集値の同一性・不正JSON・競合・容量エラーを確認。node scripts/check-v2-connected-inputs.mjsでテスト用の登録データを使い、各入力領域の保存・再読込、別物件／別予測の分離、ID・０／null・単位変換、1440/960/480pxを確認しました。実際の利用者のlocalStorageはツールから取得・変更していません。計算一致は未検証で後工程です。新機能の全棚卸しは[v2-new-features-and-fields.md](../v2-new-features-and-fields.md)を維持し、A03〜A05の書類添付等や履歴などを既存保存値へ仮に紐付けません。全新機能の実装を通常の保存値表示の前提にしません。
