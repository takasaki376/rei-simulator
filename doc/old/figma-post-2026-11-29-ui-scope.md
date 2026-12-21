# 11/29以降のFigma反映依頼：対象と根拠

更新：2026-12-05。利用者による依頼後、修正版SVGを受領済み。[今回受領一覧](../latest-ui-receipt.md)を参照。01の緑の月額カードを部分反映済み。計算・保存は変更していない。

Figmaへ貼り付ける本文は[UIデザイン修正プロンプト](figma-post-2026-11-29-ui-prompt.md)。画面ごとに完結する26節で、1440/480幅の作業と状態差分を指定した。プロンプト本文にはローカルSVGファイル名やコードの実装指示を含めない。

## 対象の選び方

[最新SVG比較](../latest-ui-comparison.md)のB（後続の現行仕様）と、42の返済方式の表示を起点にした。11/29依頼済みの上下タブ・ヘッダ・物件操作は、今回の最新SVGにも存在するため一括再追加しない。04/40の計画タブも反映済み。44等の詳細ナビと、入力タブの５番目に追加する購入条件は別に扱う。

「以降」は11/29を含む。Gitによる変更日時の厳密な差分抽出ではなく、利用者の依頼経緯、最新受領SVGとの比較、現行ソースで確認した追加UIから対象を選んだ。金額のサンプル差だけでは修正対象にしない。

| 作業順 | 画面 | UIの依頼内容 | 主な現行ソース |
|---|---|---|---|
| 1 | 新設購入条件 | 購入日、確定金利、初期自己負担合計、保証加入日、管理費・修繕積立金の独立した期間表 | [PurchaseConditions48](../../src/v2/screens/48-purchase-conditions/PurchaseConditions48Page.tsx)、[管理費期間](../../src/ManagementFeePlanEditor.tsx)、[修繕計画](../../src/ReserveContributionPlanEditor.tsx) |
| 2 | 02 | 月額費用３列、路線・駅、リスク切替、購入条件へのリンク、日付 | [PropertyDataPage](../../src/v2/common/forms/PropertyDataPage.tsx)、[RailwayFields](../../src/v2/screens/02-property-conditions/RailwayFields.tsx) |
| 3 | 29 | 取得年月日、確定購入日参照、購入条件へのリンク | [Depreciation29](../../src/v2/screens/29-depreciation/Depreciation29DataPage.tsx) |
| 4〜7 | 13・15・14・16 | 購入条件タブ、会社共通／物件別の表示、保証・計画の配置 | [Steps](../../src/v2/common/ui/components.tsx)、[保証加入](../../src/PropertyWarrantyEnrollment.tsx) |
| 8 | 32 | 会社の保証提供・料金・対象・上限、旧値参照 | [CompanyEquipmentWarrantyEditor](../../src/CompanyEquipmentWarrantyEditor.tsx) |
| 9 | 33 | 設定タブと路線・駅の編集・並び替え | [RailwaySettings](../../src/v2/screens/33-common-settings/RailwaySettings.tsx)、[共通設定](../../src/v2/common/forms/SharedDataPages.tsx) |
| 10 | 01 | NET利回り、収支３段階・３区分、統合グラフ | [結果レイアウト](../../src/v2/screens/01-property-results/SimulationResults01Layout.tsx)、[MoneySummary](../../src/MoneySummary.tsx) |
| 11〜21 | 17〜26・28 | 収支３区分サマリーと画面固有の表・参考表示 | [ResultTabs](../../src/v2/common/navigation/ResultTabs.tsx)、[MoneyClassificationPanel](../../src/v2/common/financial/MoneyClassificationPanel.tsx)、[画面対応表](../v2-file-organization.md) |
| 22 | 04 | 購入確定状態、参照値、合算３区分、既存タブの接続 | [PurchasePlan04](../../src/v2/screens/04-purchase-plan/PurchasePlan04Page.tsx)、[計画タブ](../../src/v2/common/navigation/PurchasePlanTabs.tsx) |
| 23 | 42 | 返済額軽減型の表示文言 | [PrepaymentDesignPage](../../src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx) |
| 24〜26 | 43・44・45 | 詳細ナビ・年区分の切替、合算３区分、通常／一時収支の見分け | [計画結果](../../src/v2/common/purchase-plan/PlanResultsDataPages.tsx)、[44](../../src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx)、[45](../../src/v2/screens/45-contributions/Contributions45Page.tsx) |

## 今回依頼しない内容

- 月次計算、購入初月の日割り、ローン、税額、BS・PL・CF集計、保存・互換、コピー値の符号・単位、PDFの内部処理。UIの補足文・見出し・金額区分として必要な部分だけ依頼文に含めた。
- 最新SVGに既にある操作の再追加、画面40の同じ上段タブの再作成、デザインのほうが正しい箇所をReactの仮表示へ合わせること。
- 21/22のReact未反映レイアウト、51の専用表示未接続、狭幅メニュー等のReact側課題を、Figmaの不足として修正依頼すること。
- 標準予測の未接続、書類保存、履歴記録等の新しい処理。新設購入条件は旧48ヘルプとは別フレームで扱う。

画面18等の費目行は今後追加され得るため、サンプルにない全費目の網羅作業をFigmaへ要求しない。今回の独立行・区分名は、確定／積立／予測と通常／一時を視覚的に見分けるために指定したもの。

## 今回の確認

現行入力ラベル、期間表の年／年月、共有範囲、タブ定義、保証参照、３区分の見出しをソースと照合した。文書リンクと、依頼本文にSVGファイル名・コード操作要求がないことを検査する。アプリを変更していないため全テスト・ビルド・ブラウザ再検証は実施しない。
