# 保存項目辞書

生成日：2026-12-05。現行TypeScript型から抽出した274保存パス。配列は`[]`、辞書は`*`、予測キーは`{forecast}`。実レコード件数ではない。任意は親が未登録の場合も含む。

[データ構造・共有・互換規則](data-specification.md)／[機械可読版](data-schema.json)。保存単位の補足：price／down／closing／acquisitionTax／saleCostsは万円、rent／costs／purchaseTerms.initialCash／prepayment.amountは円。型は入力範囲を保証しないため各バリデータも読む。

再生成：`node scripts/write-current-data-docs.mjs`。接続進捗は別資料v2-field-comparison.jsonで管理し、この辞書の存在を接続完了の証拠にしない。

## 路線・駅マスター

全物件共通。路線IDと駅ID・順序を保持。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.railwayCatalog[].id | string | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/railwayCatalog.ts:1](../src/railwayCatalog.ts:1) |
| portfolio.railwayCatalog[].name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/railwayCatalog.ts:1](../src/railwayCatalog.ts:1) |
| portfolio.railwayCatalog[].stations[].id | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/railwayCatalog.ts:1](../src/railwayCatalog.ts:1) |
| portfolio.railwayCatalog[].stations[].name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/railwayCatalog.ts:1](../src/railwayCatalog.ts:1) |

## 物件の基本情報・費用

物件IDごと。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.properties[].facts.purchaseTerms.date | string | 可 | 不可 | 年月日（YYYY-MM-DD） | [src/purchaseTerms.ts:3](../src/purchaseTerms.ts:3) |
| portfolio.properties[].facts.purchaseTerms.rate | number \| undefined | 可 | 不可 | ％／年 | [src/purchaseTerms.ts:3](../src/purchaseTerms.ts:3) |
| portfolio.properties[].facts.purchaseTerms.initialCash | number \| undefined | 可 | 不可 | 円保存（画面は万円） | [src/purchaseTerms.ts:3](../src/purchaseTerms.ts:3) |
| portfolio.properties[].facts.mansionRegion | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:33](../src/calculator.ts:33) |
| portfolio.properties[].facts.mansionPurchaseAge | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:34](../src/calculator.ts:34) |
| portfolio.properties[].facts.renewalTerms.mode | "months" \| "fixed" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/renewalIncome.ts:3](../src/renewalIncome.ts:3) |
| portfolio.properties[].facts.renewalTerms.amount | number | 可 | 不可 | mode=monthsなら月数、fixedなら円 | [src/renewalIncome.ts:3](../src/renewalIncome.ts:3) |
| portfolio.properties[].facts.renewalTerms.intervalMonths | number | 可 | 不可 | 月数 | [src/renewalIncome.ts:3](../src/renewalIncome.ts:3) |
| portfolio.properties[].facts.name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/calculator.ts:38](../src/calculator.ts:38) |
| portfolio.properties[].facts.propertyType | "condominium" \| "apartmentBuilding" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:39](../src/calculator.ts:39) |
| portfolio.properties[].facts.unitCount | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:40](../src/calculator.ts:40) |
| portfolio.properties[].facts.groundFloors | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:41](../src/calculator.ts:41) |
| portfolio.properties[].facts.grossFloorArea | number \| undefined | 可 | 不可 | ㎡ | [src/calculator.ts:42](../src/calculator.ts:42) |
| portfolio.properties[].facts.managementFeePlan.enabled | boolean | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/managementFeePlan.ts:2](../src/managementFeePlan.ts:2) |
| portfolio.properties[].facts.managementFeePlan.periods[].id | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/managementFeePlan.ts:1](../src/managementFeePlan.ts:1) |
| portfolio.properties[].facts.managementFeePlan.periods[].startMonth | string | 可 | 不可 | 年月（YYYY-MM、終了nullは終了未定） | [src/managementFeePlan.ts:1](../src/managementFeePlan.ts:1) |
| portfolio.properties[].facts.managementFeePlan.periods[].endMonth | string \| null | 可 | 可 | 年月（YYYY-MM、終了nullは終了未定） | [src/managementFeePlan.ts:1](../src/managementFeePlan.ts:1) |
| portfolio.properties[].facts.managementFeePlan.periods[].monthlyAmount | number | 可 | 不可 | 円／月 | [src/managementFeePlan.ts:1](../src/managementFeePlan.ts:1) |
| portfolio.properties[].facts.managementIncreaseRiskEnabled | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:49](../src/calculator.ts:49) |
| portfolio.properties[].facts.reserveIncreaseRiskEnabled | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:50](../src/calculator.ts:50) |
| portfolio.properties[].facts.url | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/calculator.ts:51](../src/calculator.ts:51) |
| portfolio.properties[].facts.buildingAge | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:52](../src/calculator.ts:52) |
| portfolio.properties[].facts.constructionYear | number \| undefined | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/calculator.ts:53](../src/calculator.ts:53) |
| portfolio.properties[].facts.constructionMonth | number \| undefined | 可 | 不可 | 月（１～12） | [src/calculator.ts:54](../src/calculator.ts:54) |
| portfolio.properties[].facts.nearestStation | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/calculator.ts:55](../src/calculator.ts:55) |
| portfolio.properties[].facts.railwayLine | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:56](../src/calculator.ts:56) |
| portfolio.properties[].facts.statutoryLife | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:57](../src/calculator.ts:57) |
| portfolio.properties[].facts.structure | "rc" \| "src" \| "wood" \| "mortar" \| "steelHeavy" \| "steelMedium" \| "steelLight" \| "other" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:58](../src/calculator.ts:58) |
| portfolio.properties[].facts.acquisitionYear | number \| undefined | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/calculator.ts:59](../src/calculator.ts:59) |
| portfolio.properties[].facts.acquisitionMonth | number \| undefined | 可 | 不可 | 月（１～12） | [src/calculator.ts:60](../src/calculator.ts:60) |
| portfolio.properties[].facts.acquisitionDay | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:61](../src/calculator.ts:61) |
| portfolio.properties[].facts.depreciationMode | "manual" \| "auto" \| "none" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:62](../src/calculator.ts:62) |
| portfolio.properties[].facts.acquisitionTax | number \| undefined | 可 | 不可 | 万円 | [src/calculator.ts:63](../src/calculator.ts:63) |
| portfolio.properties[].facts.insuranceBilling.amount | number | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/periodCosts.ts:2](../src/periodCosts.ts:2) |
| portfolio.properties[].facts.insuranceBilling.period | "month" \| "year" \| "multiYear" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/periodCosts.ts:3](../src/periodCosts.ts:3) |
| portfolio.properties[].facts.insuranceBilling.years | number | 可 | 不可 | 年数（周期０は初回のみ） | [src/periodCosts.ts:4](../src/periodCosts.ts:4) |
| portfolio.properties[].facts.propertyTaxAnnual | number \| undefined | 可 | 不可 | 円／年 | [src/calculator.ts:65](../src/calculator.ts:65) |
| portfolio.properties[].facts.otherCostDescription | string \| undefined | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/calculator.ts:66](../src/calculator.ts:66) |
| portfolio.properties[].facts.price | number | 不可 | 不可 | 万円 | [src/calculator.ts:67](../src/calculator.ts:67) |
| portfolio.properties[].facts.rent | number | 不可 | 不可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:68](../src/calculator.ts:68) |
| portfolio.properties[].facts.area | number | 不可 | 不可 | ㎡ | [src/calculator.ts:69](../src/calculator.ts:69) |
| portfolio.properties[].facts.siteArea | number \| undefined | 可 | 不可 | ㎡ | [src/calculator.ts:70](../src/calculator.ts:70) |
| portfolio.properties[].facts.landShareNumerator | number \| undefined | 可 | 不可 | 持分の分子／分母（小数可） | [src/calculator.ts:71](../src/calculator.ts:71) |
| portfolio.properties[].facts.landShareDenominator | number \| undefined | 可 | 不可 | 持分の分子／分母（小数可） | [src/calculator.ts:72](../src/calculator.ts:72) |
| portfolio.properties[].facts.buildingConsumptionTax | number \| undefined | 可 | 不可 | 円 | [src/calculator.ts:73](../src/calculator.ts:73) |
| portfolio.properties[].facts.landUnitPrice | number \| undefined | 可 | 不可 | 円／㎡ | [src/calculator.ts:74](../src/calculator.ts:74) |
| portfolio.properties[].facts.layout | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/calculator.ts:75](../src/calculator.ts:75) |
| portfolio.properties[].facts.buildingRatio | number | 不可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:81](../src/calculator.ts:81) |
| portfolio.properties[].facts.buildingAllocationMode | "manual" \| "auto" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:82](../src/calculator.ts:82) |
| portfolio.properties[].facts.reserveContributionPlan.enabled | boolean | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/reserveContributionPlan.ts:2](../src/reserveContributionPlan.ts:2) |
| portfolio.properties[].facts.reserveContributionPlan.periods[].id | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/reserveContributionPlan.ts:1](../src/reserveContributionPlan.ts:1) |
| portfolio.properties[].facts.reserveContributionPlan.periods[].startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/reserveContributionPlan.ts:1](../src/reserveContributionPlan.ts:1) |
| portfolio.properties[].facts.reserveContributionPlan.periods[].endYear | number \| null | 可 | 可 | 西暦年（nullの終了年は終了なし） | [src/reserveContributionPlan.ts:1](../src/reserveContributionPlan.ts:1) |
| portfolio.properties[].facts.reserveContributionPlan.periods[].monthlyAmount | number | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/reserveContributionPlan.ts:1](../src/reserveContributionPlan.ts:1) |
| portfolio.properties[].facts.depreciation | number | 不可 | 不可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:84](../src/calculator.ts:84) |
| portfolio.properties[].facts.closing | number | 不可 | 不可 | 万円 | [src/calculator.ts:85](../src/calculator.ts:85) |
| portfolio.properties[].facts.scale | number | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:86](../src/calculator.ts:86) |
| portfolio.properties[].facts.vacancyRiskEnabled | boolean \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:87](../src/calculator.ts:87) |
| portfolio.properties[].facts.reserveDeductible | boolean | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:88](../src/calculator.ts:88) |
| portfolio.properties[].facts.costs.* | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.management | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.reserve | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.insurance | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.tax | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.other | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.agency | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.accountant | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.repair | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |
| portfolio.properties[].facts.costs.warranty | number \| null | 不可 | 可 | 円（家賃・costsは月額、償却は年額） | [src/calculator.ts:89](../src/calculator.ts:89) |

## 物件評価・長期資金計画の入力

物件IDごと。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.properties[].facts.assessment.lifecycle | "new" \| "existing" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:6](../src/propertyAssessment.ts:6) |
| portfolio.properties[].facts.assessment.checks.*.status | CheckStatus | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:2](../src/propertyAssessment.ts:2) |
| portfolio.properties[].facts.assessment.checks.*.note | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:2](../src/propertyAssessment.ts:2) |
| portfolio.properties[].facts.assessment.documents.* | string | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:8](../src/propertyAssessment.ts:8) |
| portfolio.properties[].facts.assessment.risks.*.status | CheckStatus | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:2](../src/propertyAssessment.ts:2) |
| portfolio.properties[].facts.assessment.risks.*.note | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:2](../src/propertyAssessment.ts:2) |
| portfolio.properties[].facts.assessment.amenities.* | Presence | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:10](../src/propertyAssessment.ts:10) |
| portfolio.properties[].facts.assessment.drivers.*.presence | Presence | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:11](../src/propertyAssessment.ts:11) |
| portfolio.properties[].facts.assessment.drivers.*.budgeted | boolean | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:11](../src/propertyAssessment.ts:11) |
| portfolio.properties[].facts.assessment.funding.basis | "building" \| "property" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.years | number | 可 | 不可 | 年数（周期０は初回のみ） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.balance | number \| undefined | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.annualContribution | number \| undefined | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.increase | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.costInflation | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.complete | boolean | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/propertyAssessment.ts:12](../src/propertyAssessment.ts:12) |
| portfolio.properties[].facts.assessment.funding.works[].id | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/propertyAssessment.ts:4](../src/propertyAssessment.ts:4) |
| portfolio.properties[].facts.assessment.funding.works[].name | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/propertyAssessment.ts:4](../src/propertyAssessment.ts:4) |
| portfolio.properties[].facts.assessment.funding.works[].year | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/propertyAssessment.ts:4](../src/propertyAssessment.ts:4) |
| portfolio.properties[].facts.assessment.funding.works[].month | number | 可 | 不可 | 月（１～12） | [src/propertyAssessment.ts:4](../src/propertyAssessment.ts:4) |
| portfolio.properties[].facts.assessment.funding.works[].amount | number | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/propertyAssessment.ts:4](../src/propertyAssessment.ts:4) |
| portfolio.properties[].facts.assessment.evidence | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/propertyAssessment.ts:13](../src/propertyAssessment.ts:13) |
| portfolio.properties[].facts.assessment.checkedOn | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/propertyAssessment.ts:13](../src/propertyAssessment.ts:13) |
| portfolio.properties[].facts.assessment.notes | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/propertyAssessment.ts:13](../src/propertyAssessment.ts:13) |
| portfolio.properties[].facts.assessment.stationMinutes | number \| undefined | 可 | 不可 | 分（０～240） | [src/propertyAssessment.ts:13](../src/propertyAssessment.ts:13) |

## メンテ台数・保証・旧予定

物件IDごと（対象ID参照）。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.properties[].facts.repairEvents[].id | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/repairPlan.ts:5](../src/repairPlan.ts:5) |
| portfolio.properties[].facts.repairEvents[].name | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/repairPlan.ts:5](../src/repairPlan.ts:5) |
| portfolio.properties[].facts.repairEvents[].year | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/repairPlan.ts:5](../src/repairPlan.ts:5) |
| portfolio.properties[].facts.repairEvents[].month | number | 可 | 不可 | 月（１～12） | [src/repairPlan.ts:5](../src/repairPlan.ts:5) |
| portfolio.properties[].facts.repairEvents[].amount | number | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/repairPlan.ts:5](../src/repairPlan.ts:5) |
| portfolio.properties[].facts.repairEvents[].expense | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairPlan.ts:6](../src/repairPlan.ts:6) |
| portfolio.properties[].facts.repairEvents[].savingStart | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairPlan.ts:6](../src/repairPlan.ts:6) |
| portfolio.properties[].facts.repairEvents[].savingDuration | number \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairPlan.ts:6](../src/repairPlan.ts:6) |
| portfolio.properties[].facts.repairEvents[].second.year | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/repairPlan.ts:7](../src/repairPlan.ts:7) |
| portfolio.properties[].facts.repairEvents[].second.month | number | 可 | 不可 | 月（１～12） | [src/repairPlan.ts:7](../src/repairPlan.ts:7) |
| portfolio.properties[].facts.repairEvents[].second.amount | number \| undefined | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/repairPlan.ts:7](../src/repairPlan.ts:7) |
| portfolio.properties[].facts.repairUnits.* | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/calculator.ts:45](../src/calculator.ts:45) |
| portfolio.properties[].facts.repairWarranty.enabled | boolean | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.startDate | string \| undefined | 可 | 不可 | 年月日（YYYY-MM-DD） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.amount | number | 可 | 不可 | 円（元型・入力ラベルも照合） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.period | "month" \| "year" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.coverage[].targetId | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.coverage[].mode | "full" \| "limited" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairWarranty.coverage[].limit | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.properties[].facts.repairEnrollment.enabled | boolean | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:6](../src/repairWarranty.ts:6) |
| portfolio.properties[].facts.repairEnrollment.startDate | string \| undefined | 可 | 不可 | 年月日（YYYY-MM-DD） | [src/repairWarranty.ts:6](../src/repairWarranty.ts:6) |

## 委託先共通条件

管理委託先IDごと。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.managementCompanies[].equipmentWarranty.amount | number | 可 | 不可 | 円（periodで月額／年額） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.managementCompanies[].equipmentWarranty.period | "month" \| "year" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].targetId | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].mode | "full" \| "limited" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.managementCompanies[].equipmentWarranty.coverage[].limit | number | 可 | 不可 | 円／１台・１故障 | [src/repairWarranty.ts:5](../src/repairWarranty.ts:5) |
| portfolio.managementCompanies[].equipmentWarranty.provided | boolean | 可 | 不可 | boolean（会社の提供有無） | [src/management.ts:2](../src/management.ts:2) |
| portfolio.managementCompanies[].renewalOwnerPercent | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:12](../src/management.ts:12) |
| portfolio.managementCompanies[].finance.financeClosing | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.down | number | 可 | 不可 | 万円 | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.rate | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.years | number | 可 | 不可 | 年数（周期０は初回のみ） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.vacancy | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.bankName | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].finance.yearsMode | "depreciation" \| "manual" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.managementCompanies[].id | string | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:14](../src/management.ts:14) |
| portfolio.managementCompanies[].name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/management.ts:15](../src/management.ts:15) |
| portfolio.managementCompanies[].managementMode | "fixed" \| "percent" | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:16](../src/management.ts:16) |
| portfolio.managementCompanies[].managementRate | number | 不可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:17](../src/management.ts:17) |
| portfolio.managementCompanies[].managementMonthly | number | 不可 | 不可 | 円／月 | [src/management.ts:18](../src/management.ts:18) |
| portfolio.managementCompanies[].brokerage | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:19](../src/management.ts:19) |
| portfolio.managementCompanies[].advertising | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:20](../src/management.ts:20) |
| portfolio.managementCompanies[].photography | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:21](../src/management.ts:21) |
| portfolio.managementCompanies[].renewal | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:22](../src/management.ts:22) |
| portfolio.managementCompanies[].guarantee | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:23](../src/management.ts:23) |
| portfolio.managementCompanies[].cleaning | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:24](../src/management.ts:24) |
| portfolio.managementCompanies[].restoration | number | 不可 | 不可 | 円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照） | [src/management.ts:25](../src/management.ts:25) |
| portfolio.managementCompanies[].accountant | number | 不可 | 不可 | 円／年 | [src/management.ts:26](../src/management.ts:26) |
| portfolio.managementCompanies[].memo | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/management.ts:27](../src/management.ts:27) |

## 委託先未設定時の共通融資

portfolio.finance。会社financeがあれば会社条件優先。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.finance.financeClosing | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.down | number | 不可 | 不可 | 万円 | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.rate | number | 不可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.years | number | 不可 | 不可 | 年数（周期０は初回のみ） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.vacancy | number | 不可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.bankName | string \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |
| portfolio.finance.yearsMode | "depreciation" \| "manual" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/management.ts:4](../src/management.ts:4) |

## 収入・税のプロフィール

全物件共通。保存先：rei-profile-v1。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| profile.birthYear | number \| undefined | 可 | 不可 | 西暦年 | [src/calculator.ts:184](../src/calculator.ts:184) |
| profile.salary | number | 不可 | 不可 | 万円／年 | [src/calculator.ts:185](../src/calculator.ts:185) |
| profile.sideRevenue | number | 不可 | 不可 | 万円／年 | [src/calculator.ts:186](../src/calculator.ts:186) |
| profile.sideCosts | number | 不可 | 不可 | 万円／年 | [src/calculator.ts:187](../src/calculator.ts:187) |
| profile.deductions | number | 不可 | 不可 | 万円／年（旧合計。控除明細の円とは別） | [src/calculator.ts:188](../src/calculator.ts:188) |
| profile.residentDeductions | number | 不可 | 不可 | 万円／年（旧合計。控除明細の円とは別） | [src/calculator.ts:189](../src/calculator.ts:189) |
| profile.withheld | number | 不可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:190](../src/calculator.ts:190) |
| profile.saved | boolean | 不可 | 不可 | boolean（確認済み） | [src/calculator.ts:191](../src/calculator.ts:191) |
| profile.deductionItems.social.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.social.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.mutual.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.mutual.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.life.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.life.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.earthquake.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.earthquake.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.widow.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.widow.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.student.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.student.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.spouse.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.spouse.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.dependent.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.dependent.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.relative.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.relative.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.casualty.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.casualty.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.medical.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.medical.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.donation.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.donation.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.legacy.income | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |
| profile.deductionItems.legacy.resident | number | 可 | 不可 | 円／年（生まれ年は西暦） | [src/calculator.ts:181](../src/calculator.ts:181) |

## 予測別の試算条件

物件ID×予測キー（旧はoptimistic/pessimistic）。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.properties[].forecasts.{forecast}.horizon | number | 不可 | 不可 | 年数（周期０は初回のみ） | [src/calculator.ts:474](../src/calculator.ts:474) |
| portfolio.properties[].forecasts.{forecast}.rentGrowth | number | 不可 | 不可 | ％／家賃改定（２年ごと） | [src/calculator.ts:475](../src/calculator.ts:475) |
| portfolio.properties[].forecasts.{forecast}.rentGrowthMode | "amount" \| "percent" \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:476](../src/calculator.ts:476) |
| portfolio.properties[].forecasts.{forecast}.rentGrowthAmount | number \| undefined | 可 | 不可 | 円／月額家賃の改定幅（新UIの千円から×1000） | [src/calculator.ts:477](../src/calculator.ts:477) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].endYear | number \| null | 可 | 可 | 西暦年（nullの終了年は終了なし） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].mode | "amount" \| "percent" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].value | number | 可 | 不可 | mode=percentなら％、amountなら円（新UI千円から×1000） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].capEnabled | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.rentPeriods[].capPercent | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/rentSchedule.ts:1](../src/rentSchedule.ts:1) |
| portfolio.properties[].forecasts.{forecast}.managementInflation | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:479](../src/calculator.ts:479) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].endYear | number \| null | 可 | 可 | 西暦年（nullの終了年は終了なし） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].managementEveryYears | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].managementRate | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].reserveEveryYears | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.inflationPeriods[].reserveRate | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.properties[].forecasts.{forecast}.reserveInflation | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:481](../src/calculator.ts:481) |
| portfolio.properties[].forecasts.{forecast}.nisaReturn | number \| undefined | 可 | 不可 | ％／年 | [src/calculator.ts:482](../src/calculator.ts:482) |
| portfolio.properties[].forecasts.{forecast}.startYear | number \| undefined | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/calculator.ts:483](../src/calculator.ts:483) |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/calculator.ts:467](../src/calculator.ts:467) |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].endYear | number \| null | 可 | 可 | 西暦年（nullの終了年は終了なし） | [src/calculator.ts:468](../src/calculator.ts:468) |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].intervalMonths | number | 可 | 不可 | 月数 | [src/calculator.ts:469](../src/calculator.ts:469) |
| portfolio.properties[].forecasts.{forecast}.ratePeriods[].step | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:470](../src/calculator.ts:470) |
| portfolio.properties[].forecasts.{forecast}.rateEvery | number \| undefined | 可 | 不可 | 年（期間行のintervalMonthsは月） | [src/calculator.ts:485](../src/calculator.ts:485) |
| portfolio.properties[].forecasts.{forecast}.rateStep | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:486](../src/calculator.ts:486) |
| portfolio.properties[].forecasts.{forecast}.salePriceRatio | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/calculator.ts:487](../src/calculator.ts:487) |
| portfolio.properties[].forecasts.{forecast}.saleCosts | number \| undefined | 可 | 不可 | 万円 | [src/calculator.ts:488](../src/calculator.ts:488) |
| portfolio.properties[].forecasts.{forecast}.saleAfterMonths | number \| undefined | 可 | 不可 | 試算開始からの月数（売却月を含む） | [src/calculator.ts:489](../src/calculator.ts:489) |
| portfolio.properties[].forecasts.{forecast}.targetGrossYield | number \| undefined | 可 | 不可 | ％ | [src/calculator.ts:490](../src/calculator.ts:490) |

## 価格モデルの入力

物件ID×予測キー。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.properties[].forecasts.{forecast}.mansionExit.cohort | "1R・1K" \| "全体" \| "面積帯" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenario | "楽観" \| "標準" \| "悲観" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.marketMode | "手入力" \| "需給感度" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.marketGrowth | number | 可 | 不可 | 率は小数、弾力性は倍率（UIの％との変換が必要） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.baseYear | number \| undefined | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.demandElasticity | number \| undefined | 可 | 不可 | 率は小数、弾力性は倍率（UIの％との変換が必要） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.楽観 | number | 可 | 不可 | 率は小数、弾力性は倍率（UIの％との変換が必要） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.標準 | number | 可 | 不可 | 率は小数、弾力性は倍率（UIの％との変換が必要） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |
| portfolio.properties[].forecasts.{forecast}.mansionExit.scenarioShifts.悲観 | number | 可 | 不可 | 率は小数、弾力性は倍率（UIの％との変換が必要） | [src/mansionExitSettings.ts:3](../src/mansionExitSettings.ts:3) |

## 旧④表面利回り試算の入力

旧の共通試算条件。保存先：rei-projection-v1。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| projection.targetGrossYield | number \| undefined | 可 | 不可 | ％ | [src/calculator.ts:490](../src/calculator.ts:490) |

## 全物件共通費用・NISA

全物件共通。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.inflation.managementInflation | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/portfolio.ts:53](../src/portfolio.ts:53) |
| portfolio.inflation.reserveInflation | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/portfolio.ts:53](../src/portfolio.ts:53) |
| portfolio.inflation.inflationPeriods[].startYear | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.inflation.inflationPeriods[].endYear | number \| null | 可 | 可 | 西暦年（nullの終了年は終了なし） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.inflation.inflationPeriods[].managementEveryYears | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.inflation.inflationPeriods[].managementRate | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.inflation.inflationPeriods[].reserveEveryYears | number | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.inflation.inflationPeriods[].reserveRate | number | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/costInflation.ts:2](../src/costInflation.ts:2) |
| portfolio.nisaReturn | number \| undefined | 可 | 不可 | ％／年 | [src/portfolio.ts:52](../src/portfolio.ts:52) |

## メンテ対象マスター

全物件共通。対象IDを維持。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.repairTargets[].id | string | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |
| portfolio.repairTargets[].name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |
| portfolio.repairTargets[].scope | "apartmentBuilding" \| "all" | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |
| portfolio.repairTargets[].firstAge | number | 不可 | 不可 | 年数（周期０は初回のみ） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |
| portfolio.repairTargets[].interval | number | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |
| portfolio.repairTargets[].unitCost | number | 不可 | 不可 | 円（元型・入力ラベルも照合） | [src/repairWarranty.ts:4](../src/repairWarranty.ts:4) |

## 購入計画の設定

購入計画IDごと。物件ID参照。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.purchasePlans[].id | string | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/purchasePlan.ts:33](../src/purchasePlan.ts:33) |
| portfolio.purchasePlans[].name | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/purchasePlan.ts:33](../src/purchasePlan.ts:33) |
| portfolio.purchasePlans[].plan.forecast | "optimistic" \| "pessimistic" | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/purchasePlan.ts:32](../src/purchasePlan.ts:32) |
| portfolio.purchasePlans[].plan.items[].propertyId | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].year | number | 不可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].month | number | 不可 | 不可 | 月（１～12） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].initialCash | number \| null | 不可 | 可 | 円（新UIが万円なら×10000／÷10000） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].downPayment | number \| null \| undefined | 可 | 可 | 円（新UIが万円なら×10000／÷10000） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].rateAdjustment | number \| undefined | 可 | 不可 | ％／ポイント（変動方式amountは円、元型の契約を参照） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].buildingAtPurchase | "new" \| "registered" \| "sameAge" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].saleDate.year | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.items[].saleDate.month | number | 可 | 不可 | 月（１～12） | [src/purchasePlan.ts:5](../src/purchasePlan.ts:5) |
| portfolio.purchasePlans[].plan.prepayments[].id | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].targetPropertyId | string | 可 | 不可 | ID／文字列／日付（型参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].funding | "property" \| "owner" | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].propertySource | "sale" \| "rent" \| "scheduled" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].sourcePropertyId | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].year | number | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].month | number | 可 | 不可 | 月（１～12） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].amount | number \| null | 可 | 可 | 円またはnull（新UI万円との変換。nullは全額、0は0円） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].repeat | boolean \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].endYear | number \| undefined | 可 | 不可 | 西暦年（nullの終了年は終了なし） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |
| portfolio.purchasePlans[].plan.prepayments[].endMonth | number \| undefined | 可 | 不可 | 月（１～12） | [src/prepaymentTypes.ts:1](../src/prepaymentTypes.ts:1) |

## 選択ID・旧互換・管理値

ルート／物件／計画のIDを保持。保存先：rei-portfolio-v2。

| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |
|---|---|---|---|---|---|
| portfolio.version | 2 | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/portfolio.ts:54](../src/portfolio.ts:54) |
| portfolio.selectedId | string | 不可 | 不可 | ID／文字列／日付（型参照） | [src/portfolio.ts:56](../src/portfolio.ts:56) |
| portfolio.selectedManagementCompanyId | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/portfolio.ts:59](../src/portfolio.ts:59) |
| portfolio.selectedPurchasePlanId | string \| undefined | 可 | 不可 | ID／文字列／日付（型参照） | [src/portfolio.ts:51](../src/portfolio.ts:51) |
| portfolio.properties[].id | string | 不可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/portfolio.ts:39](../src/portfolio.ts:39) |
| portfolio.properties[].managementCompanyId | string \| null \| undefined | 可 | 可 | ID／文字列／日付（型参照） | [src/portfolio.ts:41](../src/portfolio.ts:41) |
| portfolio.properties[].selectedForecast | "optimistic" \| "pessimistic" \| undefined | 可 | 不可 | 元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照） | [src/portfolio.ts:44](../src/portfolio.ts:44) |

