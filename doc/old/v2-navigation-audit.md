# v2 全画面の遷移元・リンク監査

最新の通常画面は[2026-11-28の導線再確認](../v2-navigation-current.md)を参照。02→29・30などの復元と、条件付き表示・未接続機能を区別しています。

確認日：2026-11-27。この表は保存データ接続前に取得した43デザイン画面の遷移ログ（履歴）です。通常モードの現在の遷移を保証するものではありません。比較用デザインは?preview=designで確認します。取得時はブラウザで各URLを開き、可視リンクとそのラベルを収集しました。`router.push`・`location.assign`によるボタン遷移はソースと操作テストを補足しています。

## 結果

- 新画面：43URL。すべてHTTP 200、見出し表示を確認。
- 重複整理後の遷移：569件。ヘッダー・サイドバーの共通リンクも含む。
- 存在しない内部リンク先：0件。
- /v2から通常操作で到達できない画面：1件（/v2/document-preview）。

[全遷移CSV](v2-navigation-links-2026-11-26.csv)／[生の調査JSON](v2-navigation-evidence-2026-11-26.json)。CSVには全リンクの遷移元・遷移先・ラベル・種別・queryを残しています。

## 要対応・要確認

| 対象 | 状態 | 原因・確認内容 |
|---|---|---|
| /v2/financing（原本13 融資・運用の詳細設定） | 比較用画面 | 現在の遷移元は下記の全画面一覧を参照。 |
| 原本13の会社編集・設備編集等 | 遷移未接続 | 「管理会社編集画面はデザイン準備中です」等の通知のまま。/v2/companies/editと/v2/maintenanceは存在するので、「画面なし」ではなく接続残り。 |
| 物件評価・長期資金計画 | 入力UI反映済み | 修正版14の23状態を反映。実データ・採点・資金推移・保存は未接続。 |
| 各画面の保存・再計算・登録・複製・削除 | プレビュー動作 | 多くは通知またはフォーム内の状態変更のみ。これらを「リンク先URLがない」とは数えない。実データ機能は今回のデザイン対象外。 |
| 参考価格確認ダイアログ | 背景操作の補足 | 本文はinert。共通ヘッダーのヘルプは本文外のためDOM上操作可能。ダイアログ中の全背景操作を止める場合はヘッダーも対象にする必要がある。 |

存在しないURLへのリンクはありませんが、旧④表面利回り連動試算・⑤ローン返済売却マトリクスなどの「画面そのものがない機能」は項目比較の未対応です。404なしと旧機能の充足は別の判定です。

通常操作の遷移元を確認できない画面：/v2/document-preview。修正版14は書類状態の入力へ変更され、書類プレビューへのリンクを含みません。現時点ではURLを直接指定して確認します。

## 全43画面の遷移元

「本文・ボタン」はその画面固有の入口です。「共通」はヘッダーやサイドバーの入口です。全件の組合せはCSVを参照してください。確認ダイアログのinert本文内リンクは遷移元に含めていません。

| 原本・画面 | URL | 本文・ボタンからの遷移元 | 共通入口の遷移元 | HTTP |
|---|---|---|---|---:|
| 01 物件の結果 | [/v2](http://localhost:5174/v2) | /v2<br>/v2/conditions<br>/v2/compare<br>/v2/purchase-plan<br>/v2/sale-reference<br>/v2/assessment<br>/v2/finance-conditions<br>/v2/maintenance<br>/v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/nisa<br>/v2/income-details<br>/v2/scenario-settings<br>/v2/operating-basis<br>/v2/tax-effects<br>/v2/sale-basis<br>/v2/depreciation<br>/v2/renewal-costs<br>/v2/settings<br>/v2/purchase-plan/property<br>/v2/export<br>/v2/help<br>/v2/sale-applied | ヘッダー 43画面 / サイドバー 40画面 | 200 |
| ui/02-物件の条件を入力-通常・区分マンション-1440 | [/v2/conditions](http://localhost:5174/v2/conditions) | /v2<br>/v2/conditions<br>/v2/compare<br>/v2/financing<br>/v2/assessment<br>/v2/finance-conditions<br>/v2/maintenance<br>/v2/scenario-settings<br>/v2/depreciation<br>/v2/renewal-costs<br>/v2/compare/cashflow<br>/v2/compare/financing<br>/v2/help<br>/v2/sale-applied | なし | 200 |
| ui/03-全選択-1440 | [/v2/compare](http://localhost:5174/v2/compare) | /v2/compare/cashflow<br>/v2/compare/financing<br>/v2/compare/settings<br>/v2/property-actions<br>/v2/help | サイドバー 40画面 | 200 |
| ui/04-通常・１件目展開-1440 | [/v2/purchase-plan](http://localhost:5174/v2/purchase-plan) | /v2/compare<br>/v2/compare/cashflow<br>/v2/purchase-plan/plans<br>/v2/purchase-plan/property<br>/v2/purchase-plan/transfers<br>/v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/statements<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history | サイドバー 40画面 | 200 |
| ui/12-手入力・加減算を閉じる-1440 | [/v2/sale-reference](http://localhost:5174/v2/sale-reference) | /v2<br>/v2/sale-basis<br>/v2/help<br>/v2/sale-applied<br>/v2/sale-reference/confirm | なし | 200 |
| ui/13-会社設定あり・自動設定-1440 | [/v2/financing](http://localhost:5174/v2/financing) | /v2/maintenance<br>/v2/bs<br>/v2/pl<br>/v2/cf | なし | 200 |
| ui/14-物件評価・書類-通常-1440 | [/v2/assessment](http://localhost:5174/v2/assessment) | /v2<br>/v2/conditions<br>/v2/compare<br>/v2/assessment<br>/v2/finance-conditions<br>/v2/maintenance<br>/v2/compare/financing<br>/v2/document-preview<br>/v2/sale-applied | なし | 200 |
| ui/15-会社設定あり・自動設定-1440 | [/v2/finance-conditions](http://localhost:5174/v2/finance-conditions) | /v2/conditions<br>/v2/financing<br>/v2/finance-conditions<br>/v2/maintenance<br>/v2/scenario-settings<br>/v2/compare/financing<br>/v2/help | なし | 200 |
| ui/16-旧メンテ予定-予定なし-1440 | [/v2/maintenance](http://localhost:5174/v2/maintenance) | /v2/conditions<br>/v2/financing<br>/v2/finance-conditions<br>/v2/maintenance<br>/v2/settings/maintenance-master<br>/v2/help | なし | 200 |
| ui/17-楽観・年単位・通常-1440 | [/v2/timeline](http://localhost:5174/v2/timeline) | /v2<br>/v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/nisa<br>/v2/sale-applied | なし | 200 |
| ui/18-通常・既存列-1440 | [/v2/annual](http://localhost:5174/v2/annual) | /v2<br>/v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/nisa<br>/v2/sale-applied | なし | 200 |
| ui/19-通常・収入と返済-1440 | [/v2/monthly](http://localhost:5174/v2/monthly) | /v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/nisa | なし | 200 |
| 20 BS 貸借対照表 | [/v2/bs](http://localhost:5174/v2/bs) | /v2<br>/v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/nisa<br>/v2/sale-applied | なし | 200 |
| 21 PL 損益計算書 | [/v2/pl](http://localhost:5174/v2/pl) | /v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/nisa | なし | 200 |
| 22 CF キャッシュフロー計算書 | [/v2/cf](http://localhost:5174/v2/cf) | /v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/nisa | なし | 200 |
| 25 NISAとの比較 | [/v2/nisa](http://localhost:5174/v2/nisa) | /v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/nisa<br>/v2<br>/v2/sale-applied | なし | 200 |
| ui/23-全期間の月別内訳コピー-1440 | [/v2/income-details](http://localhost:5174/v2/income-details) | /v2<br>/v2/monthly<br>/v2/sale-applied | なし | 200 |
| ui/24-自動保存・通常-1440 | [/v2/scenario-settings](http://localhost:5174/v2/scenario-settings) | /v2<br>/v2/finance-conditions<br>/v2/nisa<br>/v2/sale-applied | なし | 200 |
| 26 毎月CF・運営費用の根拠 | [/v2/operating-basis](http://localhost:5174/v2/operating-basis) | /v2<br>/v2/monthly<br>/v2/tax-effects<br>/v2/help<br>/v2/sale-applied | なし | 200 |
| ui/27-通常・２年比較-1440 | [/v2/tax-effects](http://localhost:5174/v2/tax-effects) | /v2<br>/v2/annual<br>/v2/help<br>/v2/sale-applied | なし | 200 |
| ui/28-通常・内訳折りたたみ-1440 | [/v2/sale-basis](http://localhost:5174/v2/sale-basis) | /v2<br>/v2/sale-reference<br>/v2/sale-applied | なし | 200 |
| ui/29-土地建物-通常入力-1440 | [/v2/depreciation](http://localhost:5174/v2/depreciation) | /v2/conditions<br>/v2/tax-effects | なし | 200 |
| ui/30-共通費用参照・固定更新料・18か月-1440 | [/v2/renewal-costs](http://localhost:5174/v2/renewal-costs) | /v2/conditions | なし | 200 |
| 31 管理会社一覧 | [/v2/companies](http://localhost:5174/v2/companies) | /v2/finance-conditions<br>/v2/companies/edit | サイドバー 40画面 | 200 |
| ui/32-会社費用全項目・割合方式-1440 | [/v2/companies/edit](http://localhost:5174/v2/companies/edit) | /v2/finance-conditions<br>/v2/renewal-costs<br>/v2/companies<br>/v2/help | なし | 200 |
| ui/33-費用改定の共有範囲と保存前確認-1440 | [/v2/settings](http://localhost:5174/v2/settings) | /v2/nisa<br>/v2/scenario-settings<br>/v2/tax-effects<br>/v2/help | サイドバー 40画面 | 200 |
| ui/34 共通メンテ対象マスター · 1440 | [/v2/settings/maintenance-master](http://localhost:5174/v2/settings/maintenance-master) | /v2/maintenance<br>/v2/settings | なし | 200 |
| 35 物件比較 収支・売却 | [/v2/compare/cashflow](http://localhost:5174/v2/compare/cashflow) | /v2/compare/cashflow<br>/v2/compare/financing<br>/v2/compare | なし | 200 |
| 36 物件比較 融資・評価 | [/v2/compare/financing](http://localhost:5174/v2/compare/financing) | /v2/compare/cashflow<br>/v2/compare/financing<br>/v2/compare | なし | 200 |
| 37 物件検索・表示列設定 | [/v2/compare/settings](http://localhost:5174/v2/compare/settings) | /v2/compare<br>/v2/compare/cashflow<br>/v2/compare/financing | なし | 200 |
| 39 物件の複製・削除 | [/v2/property-actions](http://localhost:5174/v2/property-actions) | /v2/compare | なし | 200 |
| 40 購入プランの管理 | [/v2/purchase-plan/plans](http://localhost:5174/v2/purchase-plan/plans) | /v2/purchase-plan<br>/v2/purchase-plan/history | なし | 200 |
| 41 購入計画の物件条件 | [/v2/purchase-plan/property](http://localhost:5174/v2/purchase-plan/property) | /v2/purchase-plan<br>/v2/property-actions<br>/v2/help | なし | 200 |
| ui/42-原資の異なる複数設定-1440 | [/v2/purchase-plan/transfers](http://localhost:5174/v2/purchase-plan/transfers) | /v2/purchase-plan<br>/v2/purchase-plan/history | なし | 200 |
| 43 繰上返済あり・なし比較 | [/v2/purchase-plan/repayment-comparison](http://localhost:5174/v2/purchase-plan/repayment-comparison) | /v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history<br>/v2/purchase-plan | なし | 200 |
| 44 購入計画の年次・財務明細 | [/v2/purchase-plan/statements](http://localhost:5174/v2/purchase-plan/statements) | /v2/purchase-plan<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history | なし | 200 |
| ui/45-2040年末・費目別内訳-1440 | [/v2/purchase-plan/contributions](http://localhost:5174/v2/purchase-plan/contributions) | /v2/purchase-plan<br>/v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history | なし | 200 |
| 46 購入計画の変更履歴 | [/v2/purchase-plan/history](http://localhost:5174/v2/purchase-plan/history) | /v2/purchase-plan<br>/v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history | なし | 200 |
| 47 Excelコピー・PDF出力 | [/v2/export](http://localhost:5174/v2/export) | /v2<br>/v2/purchase-plan<br>/v2/timeline<br>/v2/annual<br>/v2/monthly<br>/v2/bs<br>/v2/pl<br>/v2/cf<br>/v2/nisa<br>/v2/compare/cashflow<br>/v2/purchase-plan/repayment-comparison<br>/v2/purchase-plan/statements<br>/v2/purchase-plan/contributions<br>/v2/purchase-plan/history<br>/v2/sale-applied | なし | 200 |
| 48 使い方・ヘルプ | [/v2/help](http://localhost:5174/v2/help) | なし | ヘッダー 43画面 | 200 |
| 49 確認書類のプレビュー | [/v2/document-preview](http://localhost:5174/v2/document-preview) | なし | なし | 200 |
| 50 参考価格の反映確認 | [/v2/sale-reference/confirm](http://localhost:5174/v2/sale-reference/confirm) | /v2/sale-basis<br>/v2<br>/v2/sale-reference | なし | 200 |
| 51 参考価格の反映後 | [/v2/sale-applied](http://localhost:5174/v2/sale-applied) | /v2/sale-reference/confirm | なし | 200 |

## 関係の整理

| 主な起点 | 遷移先 |
|---|---|
| 結果 /v2 | 条件・評価・税効果・月次根拠・タイムライン・売却根拠・出力・参考価格 |
| 条件入力 | 融資条件 → メンテ計画。土地建物・償却、更新料の詳細へ。 |
| 参考価格 | 反映確認 → 反映後の結果。キャンセル/Escape → 参考価格。取り消し → 元の結果。 |
| タイムライン・年次・月次 | 共通タブでBS/PL/CF/NISAを含め相互遷移。 |
| 物件比較 | 収支売却・融資評価・検索列・物件操作・購入計画。 |
| 購入計画 | プラン管理・物件条件・充当・返済有無比較・財務・拠出・履歴。 |
| 管理会社 | 会社一覧 → 共通条件編集。 |
| 共通設定 | メンテ対象マスター。 |
| ヘッダーのヘルプ | FAQから関連する根拠・設定へ。 |
| 出力画面 | from queryが有効なら元画面へ戻る。未指定・不正値は/v2。 |

## 確認方法と再実行

1. `npm run build`で現行ページを生成。
2. `node scripts/check-v2.mjs`で43URL×1440/960/480px、遷移とプレビュー操作を確認。
3. `node scripts/audit-v2-navigation.mjs`で全43画面からリンクを再収集。
4. `node scripts/audit-v2-fields.mjs`で項目JSON/CSVを再生成。
5. `node scripts/write-v2-audit-reports.mjs`で比較表・遷移表を再生成。

リンク監査は現在の初期状態と明示したボタン遷移を対象にしています。検索・任意入力によって新たなURLを生成する機能、保存API、クリップボード、実PDF作成、外部サイトの到達性は検証対象外です。/v2の画面から比較用の旧 / へのリンクは既存画面への意図した遷移として区別しています。
