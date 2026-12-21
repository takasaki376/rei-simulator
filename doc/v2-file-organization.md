# v2 画面とファイルの対応表

更新：2026-12-21。画面13は廃止し、旧URL入口は画面15へのリダイレクトのみです。既存画面の配置と、新設した画面48（購入時の条件）の入口を記載します。旧パスからの対応は [移動台帳](../docs/v2-file-moves.json) を参照してください。

## 分類

- `src/v2/screens/画面番号-用途/`：その画面に専用の通常表示・比較用表示・レイアウト。
- `src/v2/common/`：共通UI、ナビゲーション、データ接続、複数画面を扱う既存モジュール。
- １ファイルに複数画面がある既存モジュールは処理を分割せず共通側へ置きます。番号に対応するフォルダがない画面は、下表の共通ファイルを参照してください。
- `src/app/v2/`：Next.jsのURL入口。旧URLは必要に応じて現行画面へのリダイレクトを保持します。

## 画面別の入口と実装

「通常表示」と「比較用表示」は異なる場合があります。この表は実装先の所在を示し、機能接続の完了を意味しません。

| 画面 | URL | 通常表示の主な実装 | 比較用表示の定義 |
| --- | --- | --- | --- |
| 01 | [/v2](../src/app/v2/page.tsx) | [src/v2/screens/01-property-results/SimulationResults01Layout.tsx](../src/v2/screens/01-property-results/SimulationResults01Layout.tsx)：`SimulationResultsDataPage` | [src/v2/common/preview/ResultsPage.tsx](../src/v2/common/preview/ResultsPage.tsx) |
| 02 | [/v2/conditions](../src/app/v2/conditions/page.tsx) | [src/v2/common/forms/PropertyDataPage.tsx](../src/v2/common/forms/PropertyDataPage.tsx)：`PropertyDataPage` | [src/v2/screens/02-property-conditions/ConditionsPage.tsx](../src/v2/screens/02-property-conditions/ConditionsPage.tsx) |
| 03 | [/v2/compare](../src/app/v2/compare/page.tsx) | [src/v2/common/comparison/PropertySearchDataPage.tsx](../src/v2/common/comparison/PropertySearchDataPage.tsx)：`PropertySearchDataPage` | [src/v2/screens/03-property-comparison/ComparePage.tsx](../src/v2/screens/03-property-comparison/ComparePage.tsx) |
| 04 | [/v2/purchase-plan](../src/app/v2/purchase-plan/page.tsx) | [src/v2/screens/04-purchase-plan/PurchasePlan04Page.tsx](../src/v2/screens/04-purchase-plan/PurchasePlan04Page.tsx)：`PurchasePlan04Page` | [src/v2/screens/04-purchase-plan/PurchasePlanPage.tsx](../src/v2/screens/04-purchase-plan/PurchasePlanPage.tsx) |
| 12 | [/v2/sale-reference](../src/app/v2/sale-reference/page.tsx) | [src/v2/screens/12-sale-reference/Model12DataPage.tsx](../src/v2/screens/12-sale-reference/Model12DataPage.tsx)：`ModelDataPage` | [src/v2/screens/12-sale-reference/SaleReferencePage.tsx](../src/v2/screens/12-sale-reference/SaleReferencePage.tsx) |
| 13 | [/v2/financing](../src/app/v2/financing/page.tsx) | [src/app/v2/financing/page.tsx](../src/app/v2/financing/page.tsx) | [src/app/v2/financing/page.tsx](../src/app/v2/financing/page.tsx) |
| 14 | [/v2/assessment](../src/app/v2/assessment/page.tsx) | [src/v2/screens/14-assessment/AssessmentDataPage.tsx](../src/v2/screens/14-assessment/AssessmentDataPage.tsx)：`AssessmentDataPage` | [src/v2/screens/14-assessment/AssessmentPage.tsx](../src/v2/screens/14-assessment/AssessmentPage.tsx) |
| 15 | [/v2/finance-conditions](../src/app/v2/finance-conditions/page.tsx) | [src/v2/screens/15-finance-conditions/FinanceDataPage.tsx](../src/v2/screens/15-finance-conditions/FinanceDataPage.tsx)：`FinanceDataPage` | [src/v2/common/finance/FinanceConditionsDesign.tsx](../src/v2/common/finance/FinanceConditionsDesign.tsx) |
| 16 | [/v2/maintenance](../src/app/v2/maintenance/page.tsx) | [src/v2/common/maintenance/MaintenanceDataPage.tsx](../src/v2/common/maintenance/MaintenanceDataPage.tsx)：`MaintenanceDataPage` | [src/v2/screens/16-maintenance/MaintenancePage.tsx](../src/v2/screens/16-maintenance/MaintenancePage.tsx) |
| 17 | [/v2/timeline](../src/app/v2/timeline/page.tsx) | [src/v2/screens/17-timeline/TimelinePage.tsx](../src/v2/screens/17-timeline/TimelinePage.tsx)：`TimelinePage` | [src/v2/screens/17-timeline/TimelinePage.tsx](../src/v2/screens/17-timeline/TimelinePage.tsx) |
| 18 | [/v2/annual](../src/app/v2/annual/page.tsx) | [src/v2/screens/18-annual/Annual18Page.tsx](../src/v2/screens/18-annual/Annual18Page.tsx)：`Annual18Page` | [src/v2/screens/18-annual/Annual18Preview.tsx](../src/v2/screens/18-annual/Annual18Preview.tsx) |
| 19 | [/v2/monthly](../src/app/v2/monthly/page.tsx) | [src/v2/screens/19-monthly/Monthly19Page.tsx](../src/v2/screens/19-monthly/Monthly19Page.tsx)：`Monthly19Page` | [src/v2/common/route-entries/DetailPages.tsx](../src/v2/common/route-entries/DetailPages.tsx) |
| 20 | [/v2/bs](../src/app/v2/bs/page.tsx) | [src/v2/screens/20-bs/Bs20Page.tsx](../src/v2/screens/20-bs/Bs20Page.tsx)：`Bs20Page` | [src/app/v2/bs/page.tsx](../src/app/v2/bs/page.tsx) |
| 21 | [/v2/pl](../src/app/v2/pl/page.tsx) | [src/v2/common/financial/PropertyFinancialDataPages.tsx](../src/v2/common/financial/PropertyFinancialDataPages.tsx)：`PropertyStatementDataPage` | [src/app/v2/pl/page.tsx](../src/app/v2/pl/page.tsx) |
| 22 | [/v2/cf](../src/app/v2/cf/page.tsx) | [src/v2/common/financial/PropertyFinancialDataPages.tsx](../src/v2/common/financial/PropertyFinancialDataPages.tsx)：`PropertyStatementDataPage` | [src/app/v2/cf/page.tsx](../src/app/v2/cf/page.tsx) |
| 25 | [/v2/nisa](../src/app/v2/nisa/page.tsx) | [src/v2/common/financial/PropertyFinancialDataPages.tsx](../src/v2/common/financial/PropertyFinancialDataPages.tsx)：`NisaComparisonDataPage` | [src/v2/common/route-entries/DetailPages.tsx](../src/v2/common/route-entries/DetailPages.tsx) |
| 23 | [/v2/income-details](../src/app/v2/income-details/page.tsx) | [src/v2/screens/23-income-details/Income23Page.tsx](../src/v2/screens/23-income-details/Income23Page.tsx)：`Income23Page` | [src/v2/common/route-entries/CalculationPages.tsx](../src/v2/common/route-entries/CalculationPages.tsx) |
| 24 | [/v2/scenario-settings](../src/app/v2/scenario-settings/page.tsx) | [src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx](../src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx)：`ForecastDataPage` | [src/v2/screens/24-scenario-settings/Scenario24Preview.tsx](../src/v2/screens/24-scenario-settings/Scenario24Preview.tsx) |
| 26 | [/v2/operating-basis](../src/app/v2/operating-basis/page.tsx) | [src/v2/screens/26-operating-basis/OperatingBasis26DataPage.tsx](../src/v2/screens/26-operating-basis/OperatingBasis26DataPage.tsx)：`OperatingBasis26DataPage` | [src/v2/common/route-entries/CalculationPages.tsx](../src/v2/common/route-entries/CalculationPages.tsx) |
| 27 | [/v2/tax-effects](../src/app/v2/tax-effects/page.tsx) | [src/v2/screens/27-tax-effects/TaxEffects27Page.tsx](../src/v2/screens/27-tax-effects/TaxEffects27Page.tsx)：`TaxEffects27Page` | [src/v2/screens/27-tax-effects/TaxEffects27Page.tsx](../src/v2/screens/27-tax-effects/TaxEffects27Page.tsx) |
| 28 | [/v2/sale-basis](../src/app/v2/sale-basis/page.tsx) | [src/v2/screens/28-sale-basis/SaleBasis28Page.tsx](../src/v2/screens/28-sale-basis/SaleBasis28Page.tsx)：`SaleBasis28Page` | [src/v2/screens/28-sale-basis/SaleBasis28Page.tsx](../src/v2/screens/28-sale-basis/SaleBasis28Page.tsx) |
| 29 | [/v2/depreciation](../src/app/v2/depreciation/page.tsx) | [src/v2/screens/29-depreciation/Depreciation29DataPage.tsx](../src/v2/screens/29-depreciation/Depreciation29DataPage.tsx)：`Depreciation29DataPage` | [src/v2/common/preview/CostDesignPages.tsx](../src/v2/common/preview/CostDesignPages.tsx) |
| 30 | [/v2/renewal-costs](../src/app/v2/renewal-costs/page.tsx) | [src/v2/common/forms/PropertyDataPage.tsx](../src/v2/common/forms/PropertyDataPage.tsx)：`PropertyDataPage` | [src/v2/common/preview/CostDesignPages.tsx](../src/v2/common/preview/CostDesignPages.tsx) |
| 31 | [/v2/companies](../src/app/v2/companies/page.tsx) | [src/v2/screens/31-companies/Companies31DataPage.tsx](../src/v2/screens/31-companies/Companies31DataPage.tsx)：`Companies31DataPage` | [src/v2/common/route-entries/SettingsPages.tsx](../src/v2/common/route-entries/SettingsPages.tsx) |
| 32 | [/v2/companies/edit](../src/app/v2/companies/edit/page.tsx) | [src/v2/screens/32-company-conditions/Company32DataPage.tsx](../src/v2/screens/32-company-conditions/Company32DataPage.tsx)：`Company32DataPage` | [src/v2/common/preview/CostDesignPages.tsx](../src/v2/common/preview/CostDesignPages.tsx) |
| 33 | [/v2/settings](../src/app/v2/settings/page.tsx) | [src/v2/common/forms/SharedDataPages.tsx](../src/v2/common/forms/SharedDataPages.tsx)：`CommonDataPage` | [src/v2/screens/33-common-settings/CommonSettingsPage.tsx](../src/v2/screens/33-common-settings/CommonSettingsPage.tsx) |
| 34 | [/v2/settings/maintenance-master](../src/app/v2/settings/maintenance-master/page.tsx) | [src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx](../src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx)：`MaintenanceMaster34DataPage` | [src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx](../src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx) |
| 35 | [/v2/compare/cashflow](../src/app/v2/compare/cashflow/page.tsx) | [src/v2/screens/35-cashflow-comparison/CompareCashflow35DataPage.tsx](../src/v2/screens/35-cashflow-comparison/CompareCashflow35DataPage.tsx)：`CompareCashflow35DataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 36 | [/v2/compare/financing](../src/app/v2/compare/financing/page.tsx) | [src/v2/screens/36-financing-comparison/CompareFinancing36DataPage.tsx](../src/v2/screens/36-financing-comparison/CompareFinancing36DataPage.tsx)：`CompareFinancing36DataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 37 | [/v2/compare/settings](../src/app/v2/compare/settings/page.tsx) | [src/v2/common/comparison/PropertySearchDataPage.tsx](../src/v2/common/comparison/PropertySearchDataPage.tsx)：`PropertySearchDataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 39 | [/v2/property-actions](../src/app/v2/property-actions/page.tsx) | [src/v2/screens/39-property-actions/PropertyActions39Page.tsx](../src/v2/screens/39-property-actions/PropertyActions39Page.tsx)：`PropertyActions39DataPage` | [src/v2/screens/39-property-actions/PropertyActions39Page.tsx](../src/v2/screens/39-property-actions/PropertyActions39Page.tsx) |
| 40 | [/v2/purchase-plan/plans](../src/app/v2/purchase-plan/plans/page.tsx) | [src/v2/screens/40-plan-management/PlanManagement40Page.tsx](../src/v2/screens/40-plan-management/PlanManagement40Page.tsx)：`PlanManagement40DataPage` | [src/v2/screens/40-plan-management/PlanManagement40Page.tsx](../src/v2/screens/40-plan-management/PlanManagement40Page.tsx) |
| 41 | [/v2/purchase-plan/property](../src/app/v2/purchase-plan/property/page.tsx) | [src/v2/screens/41-plan-property/PlanProperty41Page.tsx](../src/v2/screens/41-plan-property/PlanProperty41Page.tsx)：`PlanProperty41DataPage` | [src/v2/screens/41-plan-property/PlanProperty41Page.tsx](../src/v2/screens/41-plan-property/PlanProperty41Page.tsx) |
| 42 | [/v2/purchase-plan/transfers](../src/app/v2/purchase-plan/transfers/page.tsx) | [src/v2/screens/42-prepayment/Prepayment42DataPage.tsx](../src/v2/screens/42-prepayment/Prepayment42DataPage.tsx)：`Prepayment42DataPage` | [src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx](../src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx) |
| 43 | [/v2/purchase-plan/repayment-comparison](../src/app/v2/purchase-plan/repayment-comparison/page.tsx) | [src/v2/common/purchase-plan/PlanResultsDataPages.tsx](../src/v2/common/purchase-plan/PlanResultsDataPages.tsx)：`RepaymentComparisonDataPage` | [src/v2/common/purchase-plan/PlanDetailPages.tsx](../src/v2/common/purchase-plan/PlanDetailPages.tsx) |
| 44 | [/v2/purchase-plan/statements](../src/app/v2/purchase-plan/statements/page.tsx) | [src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx](../src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx)：`PlanStatementsDataPage` | [src/v2/common/financial/StatementPages.tsx](../src/v2/common/financial/StatementPages.tsx) |
| 45 | [/v2/purchase-plan/contributions](../src/app/v2/purchase-plan/contributions/page.tsx) | [src/v2/screens/45-contributions/Contributions45Page.tsx](../src/v2/screens/45-contributions/Contributions45Page.tsx)：`Contributions45Page` | [src/v2/screens/45-contributions/Contributions45Page.tsx](../src/v2/screens/45-contributions/Contributions45Page.tsx) |
| 46 | [/v2/purchase-plan/history](../src/app/v2/purchase-plan/history/page.tsx) | [src/v2/screens/46-history/History46DataPage.tsx](../src/v2/screens/46-history/History46DataPage.tsx)：`History46DataPage` | [src/v2/common/purchase-plan/PlanDetailPages.tsx](../src/v2/common/purchase-plan/PlanDetailPages.tsx) |
| 47 | [/v2/export](../src/app/v2/export/page.tsx) | [src/v2/screens/47-export/Export47Page.tsx](../src/v2/screens/47-export/Export47Page.tsx)：`Export47Page` | [src/v2/screens/47-export/Export47Page.tsx](../src/v2/screens/47-export/Export47Page.tsx) |
| 48 | [/v2/help](../src/app/v2/help/page.tsx) | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) |
| 49 | [/v2/document-preview](../src/app/v2/document-preview/page.tsx) | [src/v2/common/data/PropertyListDataPage.tsx](../src/v2/common/data/PropertyListDataPage.tsx)：`SavedResultsPage` | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) |
| 50 | [/v2/sale-reference/confirm](../src/app/v2/sale-reference/confirm/page.tsx) | [src/v2/screens/12-sale-reference/Model12DataPage.tsx](../src/v2/screens/12-sale-reference/Model12DataPage.tsx)：`ModelDataPage` | [src/app/v2/sale-reference/confirm/page.tsx](../src/app/v2/sale-reference/confirm/page.tsx) |
| 51 | [/v2/sale-applied](../src/app/v2/sale-applied/page.tsx) | [src/v2/common/data/PropertyListDataPage.tsx](../src/v2/common/data/PropertyListDataPage.tsx)：`SavedResultsPage` | [src/app/v2/sale-applied/page.tsx](../src/app/v2/sale-applied/page.tsx) |
| 48 | [/v2/purchase-conditions](../src/app/v2/purchase-conditions/page.tsx) | [PurchaseConditions48Page](../src/v2/screens/48-purchase-conditions/PurchaseConditions48Page.tsx) | 利用者依頼による新規画面（SVGなし） |

## 共通フォルダの用途

| フォルダ | 用途 |
| --- | --- |
| common/ui | ボタン・カード・表・入力等のUI |
| common/navigation | 上下タブ、物件切替／新規登録ダイアログ、戻るリンク |
| common/data | 保存コンテキスト、通常表示の切替、複数画面の仮表示 |
| common/layout・styles | v2全体の枠と共通CSS |
| common/forms | 複数の設定画面で共用する入力とデータ編集 |
| common/finance・financial | 15の融資UI、21/22/25等の財務表示 |
| common/maintenance | 16/34等で共用するメンテ入力・サンプル |
| common/comparison | 03/35～38等の比較・検索 |
| common/purchase-plan | 39～46等の購入計画の共通部分 |
| common/preview | 複数画面にまたがる比較用UI・費用入力 |
| common/route-entries | 複数画面の再exportと既存のまとめモジュール |

今後は新しい画面専用ファイルを該当するscreens配下へ置き、複数画面が同じ実装を使用するときにcommonへ移します。

## 画面04の専用部品

入口は引き続きPurchasePlan04Page.tsx。画面専用の配置・保存状態・計算待機は[PurchasePlanScreen](../src/v2/screens/04-purchase-plan/PurchasePlanScreen.tsx)、独立候補一覧と年月カレンダーは[PurchasePlanInputs](../src/v2/screens/04-purchase-plan/PurchasePlanInputs.tsx)、選択年の３＋２カードと年額明細は[PlanMoneySummary](../src/v2/screens/04-purchase-plan/PlanMoneySummary.tsx)、グラフ・拠出内訳は[PurchasePlanResults](../src/v2/screens/04-purchase-plan/PurchasePlanResults.tsx)に配置。共通計算と保存コンテキストの所在は変更していない。検証：scripts/check-v2-04-results.mjs、scripts/check-v2-04-alignment.mjs、scripts/check-v2-04-editing.mjs、scripts/check-v2-file-layout.mjs。

## 画面14の専用部品（2026-12-21）

通常画面の入口は[AssessmentDataPage](../src/v2/screens/14-assessment/AssessmentDataPage.tsx)。保存値の編集・章と資金入力の切替・実取込を担当する。[AssessmentFields](../src/v2/screens/14-assessment/AssessmentFields.tsx)に状態要約付きの章・複数行入力・共通資金計算サマリーのダイアログを置き、[assessment.css](../src/v2/screens/14-assessment/assessment.css)で通常画面専用の余白・開閉・警告・狭幅配置を定義する。共通Inputs.tsxの任意表示ラベル・桁区切りを使用する。比較用AssessmentPage.tsxは通常データ接続の検証先に代用しない。検証：scripts/check-v2-14-alignment.mjs、check-v2-model-assessment.mjs、check-v2-14-completion.mjs。

## 画面15の専用部品（2026-12-21）

通常画面の入口は[FinanceDataPage](../src/v2/screens/15-finance-conditions/FinanceDataPage.tsx)、画面専用の余白・保存状態・狭幅配置は[finance.css](../src/v2/screens/15-finance-conditions/finance.css)。SharedDataPagesからの再exportを維持。共通計算はloanPeriod・withSharedFinance・operatingCosts・calculateV2PropertyResultsを参照し、保存はDataContextを使用する。検証：scripts/check-v2-15-alignment.mjs、check-v2-15-completion.mjs。

## 画面16の専用部品（2026-12-21）

通常画面の入口は[MaintenanceDataPage](../src/v2/common/maintenance/MaintenanceDataPage.tsx)。[MaintenanceSavedSummary](../src/v2/screens/16-maintenance/MaintenanceSavedSummary.tsx)で設備枠・共通計算結果を表示し、[MaintenanceLegacyEditor](../src/v2/screens/16-maintenance/MaintenanceLegacyEditor.tsx)で旧予定の開閉・年月検証・複数行メモと部分更新を行う。保証の共通PropertyWarrantyEnrollmentには画面16専用のmaintenance指定を渡し、48・旧画面へ入力無効化を広げない。検証：scripts/check-v2-16-alignment.mjs、check-v2-16-data.mjs、check-v2-16-completion.mjs。
