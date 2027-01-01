# 画面一覧

更新：2027-01-01。現行のv2全44経路と旧画面の入口を記載。番号はデザイン上の番号で、連番ではない。05〜11・38等を欠番だけで未実装と判断しない。

## 読み方・SVGの優先順位

- **最新SVG（finish）**は[原本台帳](v2-design-sources.json)で現在の主原本として登録された`ui/finish/`内のファイル。更新日時やファイル名の辞書順で主状態を選ばない。通常状態と入力エラー等の別状態を区別する。`ui/finish/`は対応完了分を所有者がローカルへ移動した保管先で、Git管理外のためGitHubには登録されていない（過去コミットには残る）。リンクは原本の相対パスとして保持し、照合時はGoogle Driveのフォルダ「ui」配下の「finish」（2026-12-29確認時点でfinish直下1,255件・約1.7GB）からローカルの`ui/finish/`へ戻す。詳細は[完了SVGの外部保管](svg-external-storage.md)。
- `ui/`直下はGit管理下の63件（2026-12-29受領の購入計画関連SVG53件、画面51の2件、物件切替ダイアログ6件、参考PDF2件）。対応が終わったSVGは`ui/finish/`へ移動済みで、移動の判定は[SVG移動状況](svg-finish-status.md)を参照。以前の追加受領分（675件）は移動済みのため直下には残っていない。
- 2026-12-29受領の53件は、物件単体と購入計画でシミュレーション部分のUIを揃えるためFigmaへ依頼して出てきたファイルで、設計書・実装へは未反映。画面別・状態別の内訳は[購入計画の画面別・参照SVG一覧](../tasks/purchase-plan-screen-svg-index.md)、単体との対応は[画面対比表](../tasks/single-vs-purchase-plan-screen-comparison.md)を参照。現行画面04・43・44・45・46の受領欄に件数を併記し、ファイル名は[機械可読版](screen-list.json)のplanReceipt20261229に収録した。
- 分割計画（未実装）：2027-01-01に番号を振りなおした。単体01（結果）→52購入計画の結果（結果表示のみ、URL `/v2/purchase-plan` を維持）、単体02（条件入力）→既存41購入計画の物件条件・42繰上返済・物件間の資金充当（現行04の入力部を移行、新規の条件入力画面は作らない）、画面04のグラフ・明細→53運用と売却のタイミング・54家賃収入と支出の明細、画面44→55年次一覧・56月次一覧・57BS・58PL・59CF。旧04・44は廃止方向（旧 `/v2/purchase-plan/statements` は55へ転送する案）。本一覧は現行画面のみを記載し、分割後の画面は実施時に追加し、04・44を廃止として残す。
- 新設48購入条件のSVG32件は2026-12-29に`ui/finish/`へ移動済み（Git管理外）。原本台帳には未登録のため主原本欄ではなく受領欄を参照する。旧48ヘルプとはURLで識別する。
- URL欄のリンクはNext.jsのソース入口。ブラウザでは表示されたパスを現在の開発サーバーのURLへ付ける。通常モードと`?preview=design`／`state`による比較用表示は別。主SVGがあることは、同じ配置・機能での実装完了を意味しない。

## 画面番号・パス・SVG・機能

| 番号 | 画面名／URLパス | 最新SVG（finish内の主原本） | さらに新しい受領SVG | 機能の概要 | データの範囲・注意 |
|---|---|---|---|---|---|
| 01 | **物件の結果**<br>[/v2](<../src/app/v2/page.tsx>) | [【1440】01 物件の結果.svg](<../ui/finish/【1440】01 物件の結果.svg>) | [1440px](<../ui/finish/01-通常-1440.svg>) ／ [480px](<../ui/finish/01-通常-480.svg>) | 月額収支・利回り・税参考・売却損益・統合グラフを表示。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 02 | **物件の条件を入力**<br>[/v2/conditions](<../src/app/v2/conditions/page.tsx>) | [02-物件の条件を入力-通常・区分マンション-1440.svg](<../ui/finish/02-物件の条件を入力-通常・区分マンション-1440.svg>)<br>[480px](<../ui/finish/02-物件の条件を入力-通常・区分マンション-480.svg>) | [1440px](<../ui/finish/02-通常-1440.svg>) ／ [480px](<../ui/finish/02-通常-480.svg>) | 価格・家賃・月額費用・建築情報・地域・駅・更新料等を表示し自動保存。 | 物件。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 03 | **物件の比較**<br>[/v2/compare](<../src/app/v2/compare/page.tsx>) | [03-全選択-1440.svg](<../ui/finish/03-全選択-1440.svg>)<br>[480px](<../ui/finish/03-全選択-480.svg>) | 今回の追加なし | 複数物件の一覧比較、条件検索、一括選択、表内スクロール。 | 全物件／比較選択。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 04 | **購入計画の結果**<br>[/v2/purchase-plan](<../src/app/v2/purchase-plan/page.tsx>) | [04-通常・１件目展開-1440.svg](<../ui/finish/04-通常・１件目展開-1440.svg>)<br>[480px](<../ui/finish/04-通常・１件目展開-480.svg>) | [1440px](<../ui/finish/04-通常-1440.svg>) ／ [480px](<../ui/finish/04-通常-480.svg>)<br>2026-12-29受領34件（分割後52:20・53:6・54:8）[索引](../tasks/purchase-plan-screen-svg-index.md) | 購入・売却・初期自己負担・資金充当を設定し、合算CFを確認。 | 購入計画。現行は購入・売却条件の設定と合算結果を含む。分割計画（結果52、入力は既存41・42、グラフ53、明細54。04廃止方向）は未実装。 |
| 12 | **参考売却価格の詳細**<br>[/v2/sale-reference](<../src/app/v2/sale-reference/page.tsx>) | [12-手入力・加減算を閉じる-1440.svg](<../ui/finish/12-手入力・加減算を閉じる-1440.svg>)<br>[480px](<../ui/finish/12-手入力・加減算を閉じる-480.svg>) | 今回の追加なし | 地域モデルの条件・推論結果・参考上下限と根拠を表示。割合への反映操作。 | 物件／地域モデル。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 13 | **廃止：融資・運用の詳細設定**<br>[/v2/financing](<../src/app/v2/financing/page.tsx>) | [13-会社設定あり・自動設定-1440.svg](<../ui/finish/13-会社設定あり・自動設定-1440.svg>)<br>[480px](<../ui/finish/13-会社設定あり・自動設定-480.svg>) | [1440px](<../ui/finish/13-通常-1440.svg>) ／ [480px](<../ui/finish/13-通常-480.svg>) | 旧URLは画面15へリダイレクト。専用画面・メンテ計画カードは廃止。 | 画面15を参照。専用画面は廃止。SVGは履歴保持で、新版の反映完了とは扱わない。 |
| 14 | **物件評価・長期資金計画**<br>[/v2/assessment](<../src/app/v2/assessment/page.tsx>) | [14-物件評価・書類-通常-1440.svg](<../ui/finish/14-物件評価・書類-通常-1440.svg>) | [1440px](<../ui/finish/14-通常-1440.svg>) ／ [480px](<../ui/finish/14-通常-480.svg>) | 評価、確認状態、書類、設備・入居条件、長期資金計画を表示・編集。 | 物件／共通評価基準。実ファイル保管は未実装。 |
| 15 | **管理委託先共通の融資・運用条件**<br>[/v2/finance-conditions](<../src/app/v2/finance-conditions/page.tsx>) | [15-会社設定あり・自動設定-1440.svg](<../ui/finish/15-会社設定あり・自動設定-1440.svg>)<br>[480px](<../ui/finish/15-会社設定あり・自動設定-480.svg>) | [1440px](<../ui/finish/15-通常-1440.svg>) ／ [480px](<../ui/finish/15-通常-480.svg>) | 頭金・金利・返済年数・空室率・借入組込・会社を設定。 | 管理委託先共通。会社共通値を物件へコピーしない。方式選択等の保留あり。 |
| 16 | **メンテ計画**<br>[/v2/maintenance](<../src/app/v2/maintenance/page.tsx>) | [16-旧メンテ予定-予定なし-1440.svg](<../ui/finish/16-旧メンテ予定-予定なし-1440.svg>) | [1440px](<../ui/finish/16-通常-1440.svg>) ／ [480px](<../ui/finish/16-通常-480.svg>) | 対象台数、故障予定、旧メンテ予定と物件の保証加入を設定。 | 物件／共通メンテ対象。保証内容は会社32、加入と加入日は物件。 |
| 17 | **運用と売却のタイミング**<br>[/v2/timeline](<../src/app/v2/timeline/page.tsx>) | [17-楽観・年単位・通常-1440.svg](<../ui/finish/17-楽観・年単位・通常-1440.svg>)<br>[480px](<../ui/finish/17-楽観・年単位・通常-480.svg>) | [1440px](<../ui/finish/17-通常-1440.svg>) ／ [480px](<../ui/finish/17-通常-480.svg>) | 年・月のCFと累計、各年末売却時の損益をグラフで比較。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 18 | **年次の資産・収支一覧**<br>[/v2/annual](<../src/app/v2/annual/page.tsx>) | [18-通常・既存列-1440.svg](<../ui/finish/18-通常・既存列-1440.svg>)<br>[480px](<../ui/finish/18-通常・既存列-480.svg>) | [1440px](<../ui/finish/18-通常-1440.svg>) ／ [480px](<../ui/finish/18-通常-480.svg>) | 年ごとの資産・負債・収支・税等を一覧表示し、明細へ遷移。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 19 | **月次の資産・収支一覧**<br>[/v2/monthly](<../src/app/v2/monthly/page.tsx>) | [19-通常・収入と返済-1440.svg](<../ui/finish/19-通常・収入と返済-1440.svg>)<br>[480px](<../ui/finish/19-通常・収入と返済-480.svg>) | [1440px](<../ui/finish/19-通常-1440.svg>) ／ [480px](<../ui/finish/19-通常-480.svg>) | 月ごとの収入・支出・積立・残債等を表示。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 20 | **BS 貸借対照表**<br>[/v2/bs](<../src/app/v2/bs/page.tsx>) | [【1440】20 BS 貸借対照表.svg](<../ui/finish/【1440】20 BS 貸借対照表.svg>) | [1440px](<../ui/finish/20-通常-1440.svg>) ／ [480px](<../ui/finish/20-通常-480.svg>) | 指定年末の資産・負債・純資産と内部積立を表示・コピー。 | 物件／選択年。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 21 | **PL 損益計算書**<br>[/v2/pl](<../src/app/v2/pl/page.tsx>) | [【1440】21 PL 損益計算書.svg](<../ui/finish/【1440】21 PL 損益計算書.svg>) | [1440px](<../ui/finish/21-通常-1440.svg>) ／ [480px](<../ui/finish/21-通常-480.svg>) | 指定年の賃貸PLを4列・開閉3表で表示・コピー。売却取引と譲渡税は別表。 | 物件／選択年。通常1440/480で開閉3表と売却別表・年状態を検証。除外旧版・算定不可SVGは未一致。 |
| 22 | **CF キャッシュフロー計算書**<br>[/v2/cf](<../src/app/v2/cf/page.tsx>) | [【1440】22 CF キャッシュフロー計算書.svg](<../ui/finish/【1440】22 CF キャッシュフロー計算書.svg>) | [1440px](<../ui/finish/22-通常-1440.svg>) ／ [480px](<../ui/finish/22-通常-480.svg>) | 実支払月基準の通常収支と購入・売却等の一時収支を表示・コピー。 | 物件／選択年。通常モードの明細配置はSVG展開配置と完全一致ではない。 |
| 23 | **家賃収入と支出の明細**<br>[/v2/income-details](<../src/app/v2/income-details/page.tsx>) | [23-全期間の月別内訳コピー-1440.svg](<../ui/finish/23-全期間の月別内訳コピー-1440.svg>)<br>[480px](<../ui/finish/23-全期間の月別内訳コピー-480.svg>) | [1440px](<../ui/finish/23-通常-1440.svg>) ／ [480px](<../ui/finish/23-通常-480.svg>) | 月額平均・年額・月別支払、費目別３区分と全期間コピー。 | 物件／選択年・予測。月額平均は年額÷12。端数年は契約月額とは異なる。 |
| 24 | **計算前提・シナリオ設定**<br>[/v2/scenario-settings](<../src/app/v2/scenario-settings/page.tsx>) | [24-自動保存・通常-1440.svg](<../ui/finish/24-自動保存・通常-1440.svg>)<br>[480px](<../ui/finish/24-自動保存・通常-480.svg>) | [1440px](<../ui/finish/24-通常-1440.svg>) ／ [480px](<../ui/finish/24-通常-480.svg>) | 試算期間、個別売却条件、家賃・金利の予測変動を表示・更新。 | 物件／予測別。標準はUIのみ。保存・計算は未接続。 |
| 25 | **NISAとの比較**<br>[/v2/nisa](<../src/app/v2/nisa/page.tsx>) | [【1440】25 NISAとの比較.svg](<../ui/finish/【1440】25 NISAとの比較.svg>) | [1440px](<../ui/finish/25-通常-1440.svg>) ／ [480px](<../ui/finish/25-通常-480.svg>) | 不動産投資とNISA積立の比較結果を表示。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 26 | **毎月CF・運営費用の根拠**<br>[/v2/operating-basis](<../src/app/v2/operating-basis/page.tsx>) | [【1440】26 毎月CF・運営費用の根拠.svg](<../ui/finish/【1440】26 毎月CF・運営費用の根拠.svg>) | [1440px](<../ui/finish/26-通常-1440.svg>) ／ [480px](<../ui/finish/26-通常-480.svg>) | 通常月の収入・費用・返済・積立と計算根拠を表示。 | 物件／選択予測。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 27 | **税金の還付・軽減の根拠**<br>[/v2/tax-effects](<../src/app/v2/tax-effects/page.tsx>) | [27-通常・２年比較-1440.svg](<../ui/finish/27-通常・２年比較-1440.svg>)<br>[480px](<../ui/finish/27-通常・２年比較-480.svg>) | 今回の追加なし | 取得年と翌年の税効果、減価償却、損益通算等の根拠を表示。 | 物件／全体税務設定参照。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 28 | **売却手取り・総損益の根拠**<br>[/v2/sale-basis](<../src/app/v2/sale-basis/page.tsx>) | [28-通常・内訳折りたたみ-1440.svg](<../ui/finish/28-通常・内訳折りたたみ-1440.svg>)<br>[480px](<../ui/finish/28-通常・内訳折りたたみ-480.svg>) | [1440px](<../ui/finish/28-通常-1440.svg>) ／ [480px](<../ui/finish/28-通常-480.svg>) | 売却価格・諸費用・残債・譲渡税と累計損益を表示。 | 物件／売却条件。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 29 | **土地・建物評価・減価償却**<br>[/v2/depreciation](<../src/app/v2/depreciation/page.tsx>) | [29-土地建物-通常入力-1440.svg](<../ui/finish/29-土地建物-通常入力-1440.svg>)<br>[480px](<../ui/finish/29-土地建物-通常入力-480.svg>) | [1440px](<../ui/finish/29-通常-1440.svg>) ／ [480px](<../ui/finish/29-通常-480.svg>) | 土地持分、建物割合、消費税、取得日、償却方式等を表示・更新。 | 物件。敷地面積等はfactsへ保存。確定購入日を優先。 |
| 30 | **廃止：更新料・更新関連費用**<br>[/v2/renewal-costs](<../src/app/v2/renewal-costs/page.tsx>) | [30-共通費用参照・固定更新料・18か月-1440.svg](<../ui/finish/30-共通費用参照・固定更新料・18か月-1440.svg>) | [1440px](<../ui/finish/30-1440.svg>) ／ [480px](<../ui/finish/30-480.svg>) | 旧URLは画面02へ転送。更新料等の入力は画面02へ統一。 | 画面02を参照。専用画面は廃止。旧URLは画面02への転送入口だけを維持。 |
| 31 | **管理会社一覧**<br>[/v2/companies](<../src/app/v2/companies/page.tsx>) | [【1440】31 管理会社一覧.svg](<../ui/finish/【1440】31 管理会社一覧.svg>) | 今回の追加なし | 管理委託先の一覧・登録・編集入口。 | 管理委託先。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 32 | **管理会社の費用・保証条件**<br>[/v2/companies/edit](<../src/app/v2/companies/edit/page.tsx>) | [32-会社費用全項目・割合方式-1440.svg](<../ui/finish/32-会社費用全項目・割合方式-1440.svg>)<br>[480px](<../ui/finish/32-会社費用全項目・割合方式-480.svg>) | [1440px](<../ui/finish/32-通常-1440.svg>) ／ [480px](<../ui/finish/32-通常-480.svg>) | 共通料金・更新料受取割合・保証提供有無・保証料・補償内容を編集。 | 管理委託先共通。物件の加入／加入日とは分離。 |
| 33 | **共通設定**<br>[/v2/settings](<../src/app/v2/settings/page.tsx>) | [33-費用改定の共有範囲と保存前確認-1440.svg](<../ui/finish/33-費用改定の共有範囲と保存前確認-1440.svg>)<br>[480px](<../ui/finish/33-費用改定の共有範囲と保存前確認-480.svg>) | [1440px](<../ui/finish/33-通常-1440.svg>) ／ [480px](<../ui/finish/33-通常-480.svg>) | 税務入力、費用改定、路線・駅候補など全体設定を表示・更新。 | 全物件共通／個人税務。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 34 | **共通メンテ対象マスター**<br>[/v2/settings/maintenance-master](<../src/app/v2/settings/maintenance-master/page.tsx>) | [34 共通メンテ対象マスター · 1440.svg](<../ui/finish/34 共通メンテ対象マスター · 1440.svg>) | 今回の追加なし | メンテ対象、交換費用・周期等の共通マスターを管理。 | 全物件共通。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 35 | **物件比較 収支・売却**<br>[/v2/compare/cashflow](<../src/app/v2/compare/cashflow/page.tsx>) | [【1440】35 物件比較 収支・売却.svg](<../ui/finish/【1440】35 物件比較 収支・売却.svg>) | 今回の追加なし | 物件ごとの収支・売却結果を横並びに比較。 | 比較対象物件。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 36 | **物件比較 融資・評価**<br>[/v2/compare/financing](<../src/app/v2/compare/financing/page.tsx>) | [【1440】36 物件比較 融資・評価.svg](<../ui/finish/【1440】36 物件比較 融資・評価.svg>) | 今回の追加なし | 融資条件と修繕・管理等の評価を比較。 | 比較対象物件／会社参照。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 37 | **物件検索・表示列設定**<br>[/v2/compare/settings](<../src/app/v2/compare/settings/page.tsx>) | [【1440】37 物件検索・表示列設定.svg](<../ui/finish/【1440】37 物件検索・表示列設定.svg>) | 今回の追加なし | 物件比較の検索条件と表示列を設定。物件一覧の重複表示はしない。 | 比較表示設定。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 39 | **物件の複製・削除**<br>[/v2/property-actions](<../src/app/v2/property-actions/page.tsx>) | [【1440】39 物件の複製・削除.svg](<../ui/finish/【1440】39 物件の複製・削除.svg>) | 今回の追加なし | 物件を複製・削除。購入計画使用中と最後の１件を削除保護。 | 物件／購入計画参照。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 40 | **購入プランを管理**<br>[/v2/purchase-plan/plans](<../src/app/v2/purchase-plan/plans/page.tsx>) | [【1440】40 購入プランの管理.svg](<../ui/finish/【1440】40 購入プランの管理.svg>) | [1440px](<../ui/finish/40-1440.svg>) ／ [480px](<../ui/finish/40-480.svg>) | 購入計画の切替・新規作成・名称等を管理。 | 購入計画一覧。更新日時の記録は未実装。 |
| 41 | **購入計画の物件条件**<br>[/v2/purchase-plan/property](<../src/app/v2/purchase-plan/property/page.tsx>) | [【1440】41 購入計画の物件条件.svg](<../ui/finish/【1440】41 購入計画の物件条件.svg>) | 今回の追加なし | 計画内の物件条件・購入売却時期等を表示・編集。 | 購入計画の物件。接続状況・既知の差分は現行仕様と残課題を参照。 |
| 42 | **繰上返済・物件間の資金充当**<br>[/v2/purchase-plan/transfers](<../src/app/v2/purchase-plan/transfers/page.tsx>) | [42-原資の異なる複数設定-1440.svg](<../ui/finish/42-原資の異なる複数設定-1440.svg>)<br>[480px](<../ui/finish/42-原資の異なる複数設定-480.svg>) | [1440px](<../ui/finish/42-通常-1440.svg>) ／ [480px](<../ui/finish/42-通常-480.svg>) | 返済先・原資・資金元を設定し、充当額と実行時期を表示。 | 購入計画。現行は返済額軽減型。最新SVGの短縮型表記と相違。 |
| 43 | **繰上返済あり・なし比較**<br>[/v2/purchase-plan/repayment-comparison](<../src/app/v2/purchase-plan/repayment-comparison/page.tsx>) | [【1440】43 繰上返済あり・なし比較.svg](<../ui/finish/【1440】43 繰上返済あり・なし比較.svg>) | [1440px](<../ui/finish/43-通常-1440.svg>) ／ [480px](<../ui/finish/43-通常-480.svg>)<br>2026-12-29受領2件（分割後43:2）[索引](../tasks/purchase-plan-screen-svg-index.md) | 同じ購入計画の繰上返済あり／なしのCF等を比較。 | 購入計画。2026-12-29受領SVGは未反映（索引参照）。 |
| 44 | **購入計画の年次・財務明細**<br>[/v2/purchase-plan/statements](<../src/app/v2/purchase-plan/statements/page.tsx>) | [【1440】44 購入計画の年次・財務明細.svg](<../ui/finish/【1440】44 購入計画の年次・財務明細.svg>) | [1440px](<../ui/finish/44-通常-1440.svg>) ／ [480px](<../ui/finish/44-通常-480.svg>)<br>2026-12-29受領13件（分割後55:2・56:3・57:4・58:2・59:2）[索引](../tasks/purchase-plan-screen-svg-index.md) | 合算／物件別の年次BS・PL・CFを表示し全期間コピー。 | 購入計画／選択年。上部CF比較等と表示年・区分操作は利用者指定で維持。単体18〜22に合わせた分割（55〜59、44廃止方向、旧URLは55へ転送する案）は計画で未実装。 |
| 45 | **オーナー拠出内訳**<br>[/v2/purchase-plan/contributions](<../src/app/v2/purchase-plan/contributions/page.tsx>) | [45-2040年末・費目別内訳-1440.svg](<../ui/finish/45-2040年末・費目別内訳-1440.svg>)<br>[480px](<../ui/finish/45-2040年末・費目別内訳-480.svg>) | [1440px](<../ui/finish/45-通常-1440.svg>) ／ [480px](<../ui/finish/45-通常-480.svg>)<br>2026-12-29受領2件（分割後45:2）[索引](../tasks/purchase-plan-screen-svg-index.md) | 指定年までの累計拠出を費目・原資・購入時明細と円グラフで確認。 | 購入計画／選択年。2026-12-29受領SVGは未反映（索引参照）。 |
| 46 | **購入計画の変更履歴**<br>[/v2/purchase-plan/history](<../src/app/v2/purchase-plan/history/page.tsx>) | [【1440】46 購入計画の変更履歴.svg](<../ui/finish/【1440】46 購入計画の変更履歴.svg>) | 2026-12-29受領1件（分割後46:1）[索引](../tasks/purchase-plan-screen-svg-index.md) | 履歴画面の空状態を表示。履歴記録機能は未実装。 | 購入計画。過去履歴を架空作成しない。2026-12-29受領SVG（共通タブ）は未反映で、履歴保存の実装を意味しない。 |
| 47 | **Excelコピー・PDF出力**<br>[/v2/export](<../src/app/v2/export/page.tsx>) | [【1440】47 Excelコピー・PDF出力.svg](<../ui/finish/【1440】47 Excelコピー・PDF出力.svg>) | 今回の追加なし | この画面の対象・予測・収録指定で既存Excel／PDF出力を実行。 | 出力対象・収録条件。未対応の新規収録章は有効扱いにしない。 |
| 48 | **使い方・ヘルプ**<br>[/v2/help](<../src/app/v2/help/page.tsx>) | [【1440】48 使い方・ヘルプ.svg](<../ui/finish/【1440】48 使い方・ヘルプ.svg>) | 今回の追加なし | 操作説明を表示。新設の購入条件画面とは別。 | ヘルプ。番号48は購入条件と重複。URLで識別。 |
| 48（新設） | **購入時の条件**<br>[/v2/purchase-conditions](<../src/app/v2/purchase-conditions/page.tsx>) | 台帳未登録（finish移動済みの受領SVGを参照） | [1440px](<../ui/finish/購入時の条件（新設）-通常-1440.svg>) ／ [480px](<../ui/finish/購入時の条件（新設）-通常-480.svg>) | 確定購入日・金利・初期自己負担合計・保証加入日、管理費／修繕積立金の将来計画を入力。 | 物件／購入後の確定条件。新設SVG32件は2026-12-29にui/finishへ移動済み（Git管理外、移動台帳docs/svg-finish-moves-45-48-2026-12-29.json）。原本台帳には未登録のため受領欄の通常SVGを参照。旧48ヘルプとは別。購入確定日を計算起算日に使用。 |
| 49 | **確認書類のプレビュー**<br>[/v2/document-preview](<../src/app/v2/document-preview/page.tsx>) | [【1440】49 確認書類のプレビュー.svg](<../ui/finish/【1440】49 確認書類のプレビュー.svg>) | 今回の追加なし | 書類プレビューのデザイン。通常モードは汎用保存情報表示。 | 物件／未接続書類。実ファイル保存・専用プレビュー未接続。 |
| 50 | **参考価格の反映確認**<br>[/v2/sale-reference/confirm](<../src/app/v2/sale-reference/confirm/page.tsx>) | [【1440】50 参考価格の反映確認.svg](<../ui/finish/【1440】50 参考価格の反映確認.svg>) | 今回の追加なし | 参考売却価格反映の確認デザイン。通常モードは12と同じモデル画面へ接続。 | 物件／地域モデル。専用確認デザインと通常ルートの実装を混同しない。 |
| 51 | **廃止：参考価格の反映後**<br>[/v2/sale-applied](<../src/app/v2/sale-applied/page.tsx>) | [【1440】51 参考価格の反映後.svg](<../ui/finish/【1440】51 参考価格の反映後.svg>) | [1440px](<../ui/51-1440.svg>) ／ [480px](<../ui/51-480.svg>) | 旧URLは画面01へ転送。反映後の状態は画面01で表示し、専用画面は廃止。 | 画面01を参照。専用画面は廃止。旧URLは画面01への転送入口だけを維持。 |

## 実装を編集するときの入口

[DataPages](../src/v2/common/data/DataPages.tsx)が通常モードの接続を選ぶ。App Routerのpageがnull／再exportでも未実装とは限らない。以下は[画面とファイル対応表](../doc/v2-file-organization.md)と照合した実装入口。通常表示を直す際に比較用レイアウトだけを変更しない。

| 番号 | パス | 通常表示の主実装 | 比較用表示 |
|---|---|---|---|
| 01 | `/v2` | [src/v2/screens/01-property-results/SimulationResults01Layout.tsx](../src/v2/screens/01-property-results/SimulationResults01Layout.tsx)：`SimulationResults01Layout` | [src/v2/common/preview/ResultsPage.tsx](../src/v2/common/preview/ResultsPage.tsx) |
| 02 | `/v2/conditions` | [src/v2/common/forms/PropertyDataPage.tsx](../src/v2/common/forms/PropertyDataPage.tsx)：`PropertyDataPage` | [src/v2/screens/02-property-conditions/ConditionsPage.tsx](../src/v2/screens/02-property-conditions/ConditionsPage.tsx) |
| 03 | `/v2/compare` | [src/v2/common/comparison/PropertySearchDataPage.tsx](../src/v2/common/comparison/PropertySearchDataPage.tsx)：`PropertySearchDataPage` | [src/v2/screens/03-property-comparison/ComparePage.tsx](../src/v2/screens/03-property-comparison/ComparePage.tsx) |
| 04 | `/v2/purchase-plan` | [src/v2/screens/04-purchase-plan/PurchasePlan04Page.tsx](../src/v2/screens/04-purchase-plan/PurchasePlan04Page.tsx)：`PurchasePlan04Page` | [src/v2/screens/04-purchase-plan/PurchasePlanPage.tsx](../src/v2/screens/04-purchase-plan/PurchasePlanPage.tsx) |
| 12 | `/v2/sale-reference` | [src/v2/screens/12-sale-reference/Model12DataPage.tsx](../src/v2/screens/12-sale-reference/Model12DataPage.tsx)：`Model12DataPage` | [src/v2/screens/12-sale-reference/SaleReferencePage.tsx](../src/v2/screens/12-sale-reference/SaleReferencePage.tsx) |
| 13 | `/v2/financing` | [src/app/v2/financing/page.tsx](../src/app/v2/financing/page.tsx) | [src/app/v2/financing/page.tsx](../src/app/v2/financing/page.tsx) |
| 14 | `/v2/assessment` | [src/v2/screens/14-assessment/AssessmentDataPage.tsx](../src/v2/screens/14-assessment/AssessmentDataPage.tsx)：`AssessmentDataPage` | [src/v2/screens/14-assessment/AssessmentPage.tsx](../src/v2/screens/14-assessment/AssessmentPage.tsx) |
| 15 | `/v2/finance-conditions` | [src/v2/screens/15-finance-conditions/FinanceDataPage.tsx](../src/v2/screens/15-finance-conditions/FinanceDataPage.tsx)：`FinanceDataPage` | [src/v2/common/finance/FinanceConditionsDesign.tsx](../src/v2/common/finance/FinanceConditionsDesign.tsx) |
| 16 | `/v2/maintenance` | [src/v2/common/maintenance/MaintenanceDataPage.tsx](../src/v2/common/maintenance/MaintenanceDataPage.tsx)：`MaintenanceDataPage` | [src/v2/screens/16-maintenance/MaintenancePage.tsx](../src/v2/screens/16-maintenance/MaintenancePage.tsx) |
| 17 | `/v2/timeline` | [src/v2/screens/17-timeline/TimelinePage.tsx](../src/v2/screens/17-timeline/TimelinePage.tsx)：`TimelinePage` | [src/v2/screens/17-timeline/TimelinePage.tsx](../src/v2/screens/17-timeline/TimelinePage.tsx) |
| 18 | `/v2/annual` | [src/v2/screens/18-annual/Annual18Page.tsx](../src/v2/screens/18-annual/Annual18Page.tsx)：`Annual18Page` | [src/v2/screens/18-annual/Annual18Preview.tsx](../src/v2/screens/18-annual/Annual18Preview.tsx) |
| 19 | `/v2/monthly` | [src/v2/screens/19-monthly/Monthly19Page.tsx](../src/v2/screens/19-monthly/Monthly19Page.tsx)：`Monthly19Page` | [src/v2/common/route-entries/DetailPages.tsx](../src/v2/common/route-entries/DetailPages.tsx) |
| 20 | `/v2/bs` | [src/v2/screens/20-bs/Bs20Page.tsx](../src/v2/screens/20-bs/Bs20Page.tsx)：`Bs20Page` | [src/app/v2/bs/page.tsx](../src/app/v2/bs/page.tsx) |
| 21 | `/v2/pl` | [src/v2/screens/21-pl/Pl21Page.tsx](../src/v2/screens/21-pl/Pl21Page.tsx)：`Pl21Page` | [src/app/v2/pl/page.tsx](../src/app/v2/pl/page.tsx) |
| 22 | `/v2/cf` | [src/v2/screens/22-cf/Cf22Page.tsx](../src/v2/screens/22-cf/Cf22Page.tsx)：`Cf22Page` | [src/app/v2/cf/page.tsx](../src/app/v2/cf/page.tsx) |
| 23 | `/v2/income-details` | [src/v2/screens/23-income-details/Income23Page.tsx](../src/v2/screens/23-income-details/Income23Page.tsx)：`Income23Page` | [src/v2/common/route-entries/CalculationPages.tsx](../src/v2/common/route-entries/CalculationPages.tsx) |
| 24 | `/v2/scenario-settings` | [src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx](../src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx)：`Forecast24DataPage` | [src/v2/screens/24-scenario-settings/Scenario24Preview.tsx](../src/v2/screens/24-scenario-settings/Scenario24Preview.tsx) |
| 25 | `/v2/nisa` | [src/v2/common/financial/PropertyFinancialDataPages.tsx](../src/v2/common/financial/PropertyFinancialDataPages.tsx)：`NisaComparisonDataPage` | [src/v2/common/route-entries/DetailPages.tsx](../src/v2/common/route-entries/DetailPages.tsx) |
| 26 | `/v2/operating-basis` | [src/v2/screens/26-operating-basis/OperatingBasis26DataPage.tsx](../src/v2/screens/26-operating-basis/OperatingBasis26DataPage.tsx)：`OperatingBasis26DataPage` | [src/v2/common/route-entries/CalculationPages.tsx](../src/v2/common/route-entries/CalculationPages.tsx) |
| 27 | `/v2/tax-effects` | [src/v2/screens/27-tax-effects/TaxEffects27Page.tsx](../src/v2/screens/27-tax-effects/TaxEffects27Page.tsx)：`TaxEffects27Page` | [src/v2/screens/27-tax-effects/TaxEffects27Page.tsx](../src/v2/screens/27-tax-effects/TaxEffects27Page.tsx) |
| 28 | `/v2/sale-basis` | [src/v2/screens/28-sale-basis/SaleBasis28Page.tsx](../src/v2/screens/28-sale-basis/SaleBasis28Page.tsx)：`SaleBasis28Page` | [src/v2/screens/28-sale-basis/SaleBasis28Page.tsx](../src/v2/screens/28-sale-basis/SaleBasis28Page.tsx) |
| 29 | `/v2/depreciation` | [src/v2/screens/29-depreciation/Depreciation29DataPage.tsx](../src/v2/screens/29-depreciation/Depreciation29DataPage.tsx)：`Depreciation29DataPage` | [src/v2/common/preview/CostDesignPages.tsx](../src/v2/common/preview/CostDesignPages.tsx) |
| 30 | `/v2/renewal-costs` | [src/app/v2/renewal-costs/page.tsx](../src/app/v2/renewal-costs/page.tsx) | [src/app/v2/renewal-costs/page.tsx](../src/app/v2/renewal-costs/page.tsx) |
| 31 | `/v2/companies` | [src/v2/screens/31-companies/Companies31DataPage.tsx](../src/v2/screens/31-companies/Companies31DataPage.tsx)：`Companies31DataPage` | [src/v2/common/route-entries/SettingsPages.tsx](../src/v2/common/route-entries/SettingsPages.tsx) |
| 32 | `/v2/companies/edit` | [src/v2/screens/32-company-conditions/Company32DataPage.tsx](../src/v2/screens/32-company-conditions/Company32DataPage.tsx)：`Company32DataPage` | [src/v2/common/preview/CostDesignPages.tsx](../src/v2/common/preview/CostDesignPages.tsx) |
| 33 | `/v2/settings` | [src/v2/screens/33-common-settings/CommonSettingsDataPage.tsx](../src/v2/screens/33-common-settings/CommonSettingsDataPage.tsx)：`CommonDataPage` | [src/v2/screens/33-common-settings/CommonSettingsPage.tsx](../src/v2/screens/33-common-settings/CommonSettingsPage.tsx) |
| 34 | `/v2/settings/maintenance-master` | [src/v2/screens/34-maintenance-master/MaintenanceMaster34DataPage.tsx](../src/v2/screens/34-maintenance-master/MaintenanceMaster34DataPage.tsx)：`MaintenanceMaster34DataPage` | [src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx](../src/v2/screens/34-maintenance-master/MaintenanceMasterPage.tsx) |
| 35 | `/v2/compare/cashflow` | [src/v2/screens/35-cashflow-comparison/CompareCashflow35DataPage.tsx](../src/v2/screens/35-cashflow-comparison/CompareCashflow35DataPage.tsx)：`CompareCashflow35DataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 36 | `/v2/compare/financing` | [src/v2/screens/36-financing-comparison/CompareFinancing36DataPage.tsx](../src/v2/screens/36-financing-comparison/CompareFinancing36DataPage.tsx)：`CompareFinancing36DataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 37 | `/v2/compare/settings` | [src/v2/common/comparison/PropertySearchDataPage.tsx](../src/v2/common/comparison/PropertySearchDataPage.tsx)：`PropertySearchDataPage` | [src/v2/common/comparison/CompareDetailPages.tsx](../src/v2/common/comparison/CompareDetailPages.tsx) |
| 39 | `/v2/property-actions` | [src/v2/screens/39-property-actions/PropertyActions39Page.tsx](../src/v2/screens/39-property-actions/PropertyActions39Page.tsx)：`PropertyActions39DataPage` | [src/v2/screens/39-property-actions/PropertyActions39Page.tsx](../src/v2/screens/39-property-actions/PropertyActions39Page.tsx) |
| 40 | `/v2/purchase-plan/plans` | [src/v2/screens/40-plan-management/PlanManagement40Page.tsx](../src/v2/screens/40-plan-management/PlanManagement40Page.tsx)：`PlanManagement40DataPage` | [src/v2/screens/40-plan-management/PlanManagement40Page.tsx](../src/v2/screens/40-plan-management/PlanManagement40Page.tsx) |
| 41 | `/v2/purchase-plan/property` | [src/v2/screens/41-plan-property/PlanProperty41Page.tsx](../src/v2/screens/41-plan-property/PlanProperty41Page.tsx)：`PlanProperty41DataPage` | [src/v2/screens/41-plan-property/PlanProperty41Page.tsx](../src/v2/screens/41-plan-property/PlanProperty41Page.tsx) |
| 42 | `/v2/purchase-plan/transfers` | [src/v2/screens/42-prepayment/Prepayment42DataPage.tsx](../src/v2/screens/42-prepayment/Prepayment42DataPage.tsx)：`Prepayment42DataPage` | [src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx](../src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx) |
| 43 | `/v2/purchase-plan/repayment-comparison` | [src/v2/screens/43-repayment-comparison/RepaymentComparison43DataPage.tsx](../src/v2/screens/43-repayment-comparison/RepaymentComparison43DataPage.tsx)：`RepaymentComparison43DataPage` | [src/v2/common/purchase-plan/PlanDetailPages.tsx](../src/v2/common/purchase-plan/PlanDetailPages.tsx) |
| 44 | `/v2/purchase-plan/statements` | [src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx](../src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx)：`PlanStatements44DataPage` | [src/v2/common/financial/StatementPages.tsx](../src/v2/common/financial/StatementPages.tsx) |
| 45 | `/v2/purchase-plan/contributions` | [src/v2/screens/45-contributions/Contributions45Page.tsx](../src/v2/screens/45-contributions/Contributions45Page.tsx)：`Contributions45Page` | [src/v2/screens/45-contributions/Contributions45Page.tsx](../src/v2/screens/45-contributions/Contributions45Page.tsx) |
| 46 | `/v2/purchase-plan/history` | [src/v2/screens/46-history/History46DataPage.tsx](../src/v2/screens/46-history/History46DataPage.tsx)：`History46DataPage` | [src/v2/common/purchase-plan/PlanDetailPages.tsx](../src/v2/common/purchase-plan/PlanDetailPages.tsx) |
| 47 | `/v2/export` | [src/v2/screens/47-export/Export47Page.tsx](../src/v2/screens/47-export/Export47Page.tsx)：`Export47Page` | [src/v2/screens/47-export/Export47Page.tsx](../src/v2/screens/47-export/Export47Page.tsx) |
| 48 | `/v2/help` | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) |
| 48（新設） | `/v2/purchase-conditions` | [PurchaseConditions48Page](../src/v2/screens/48-purchase-conditions/PurchaseConditions48Page.tsx) | 新設SVG32件は2026-12-29にui/finishへ移動済み（Git管理外） |
| 49 | `/v2/document-preview` | [src/v2/common/data/PropertyListDataPage.tsx](../src/v2/common/data/PropertyListDataPage.tsx)：`SavedResultsPage` | [src/v2/common/route-entries/CompletionPages.tsx](../src/v2/common/route-entries/CompletionPages.tsx) |
| 50 | `/v2/sale-reference/confirm` | [src/v2/screens/12-sale-reference/Model12DataPage.tsx](../src/v2/screens/12-sale-reference/Model12DataPage.tsx)：`Model12DataPage` | [src/app/v2/sale-reference/confirm/page.tsx](../src/app/v2/sale-reference/confirm/page.tsx) |
| 51 | `/v2/sale-applied` | [src/app/v2/sale-applied/page.tsx](../src/app/v2/sale-applied/page.tsx) | [src/app/v2/sale-applied/page.tsx](../src/app/v2/sale-applied/page.tsx) |

## 状態別SVG・共通操作

主原本以外の展開・エラー・幅違いは台帳のvariants、旧版はpreviousVersionsで追う。台帳に登録された状態ファイルの一覧を[機械可読版](screen-list.json)のvariantsに収録した。以下の数は主原本以外を含む台帳登録数で、全状態の実装完了件数ではない。2026-12-29受領の購入計画関連SVGは台帳未登録で、件数を右列に、ファイル名を機械可読版のplanReceipt20261229と[索引](../tasks/purchase-plan-screen-svg-index.md)に収録した（共通注記1件は索引の全画面共通の参照資料）。

| 番号 | 状態SVG登録数 | 新しく受領した追加状態 | 2026-12-29受領（購入計画UI統一） |
|---|---|---|---|
| 02 | 58 | — | — |
| 03 | 17 | — | — |
| 04 | 51 | — | 34件 |
| 12 | 21 | — | — |
| 13 | 31 | — | — |
| 14 | 22 | — | — |
| 15 | 28 | — | — |
| 16 | 8 | — | — |
| 17 | 35 | — | — |
| 18 | 30 | — | — |
| 19 | 33 | — | — |
| 20 | 5 | — | — |
| 21 | 5 | — | — |
| 22 | 5 | — | — |
| 23 | 1 | — | — |
| 24 | 47 | — | — |
| 27 | 27 | — | — |
| 28 | 31 | — | — |
| 29 | 21 | — | — |
| 30 | 2 | — | — |
| 32 | 4 | — | — |
| 33 | 13 | — | — |
| 42 | 15 | — | — |
| 43 | 0 | — | 2件 |
| 44 | 5 | — | 13件 |
| 45 | 35 | — | 2件 |
| 46 | 0 | — | 1件 |

物件切替・削除ダイアログは独立URL／画面番号を持たない。上段タブ脇のアイコンから開く。SVGはui直下に残る受領分：[dialog-0-1440.svg](<../ui/dialog-0-1440.svg>) ／ [dialog-1-1440.svg](<../ui/dialog-1-1440.svg>) ／ [dialog-2-1440.svg](<../ui/dialog-2-1440.svg>) ／ [dialog-3-480.svg](<../ui/dialog-3-480.svg>) ／ [dialog-4-480.svg](<../ui/dialog-4-480.svg>) ／ [dialog-5-480.svg](<../ui/dialog-5-480.svg>)。

## 旧画面と共通改修の注意

| 番号 | URLパス | SVG | 機能の概要・入口 |
|---|---|---|---|
| 旧画面（番号なし） | [/](../src/app/page.tsx) | v2のSVGは適用しない | 従来の物件入力・試算・比較・購入計画等。[Simulator](../src/Simulator.tsx)を起点に確認。v2と同じ保存・共通計算を使うため、独立した数値再計算を加えない |

- 上段・下段タブ、物件操作、ヘッダは共通実装を先に確認する。結果の[ResultTabs](../src/v2/common/navigation/ResultTabs.tsx)、入力の[Steps](../src/v2/common/ui/components.tsx)、計画の[PurchasePlanTabs](../src/v2/common/navigation/PurchasePlanTabs.tsx)、[PropertyActions](../src/v2/common/navigation/PropertyActions.tsx)。共有リンクの変更は既存利用画面へ反映し、未指定画面への新設とは分ける。
- [現行画面仕様](../doc/current-screen-specification.md)、[計算仕様](../doc/calculation-specification.md)、[データ仕様](../doc/data-specification.md)、[残課題](../doc/v2-input-connection-priorities.md)を確認する。タブ・物件操作は最新Figmaにもあり、購入条件・収支３区分等は後続React仕様。SVGとの差だけを理由に削除しない。
- この一覧の再生成：`node scripts/write-screen-list.mjs`。主原本・経路・機能変更時に本スクリプトの説明と台帳／画面対応表を更新して再生成する。`node scripts/check-screen-list.mjs`で経路網羅・リンク・台帳との対応を検証する。
- 今回の追加受領と01の月額カード部分反映の検証範囲は[現行画面仕様](../doc/current-screen-specification.md)を参照。画面一覧は全状態の実装完了を保証しない。
