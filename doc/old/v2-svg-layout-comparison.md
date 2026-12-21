# 通常v2画面とSVGのレイアウト比較

確認日：2026-11-27。全43画面の通常モードを1440×900pxで撮影し、対応するSVGの上部と比較した。全状態・全ページ高さの完全一致を保証する比較ではない。実データとサンプル数値の違いは差分に含めない。

見出し前へ挿入されていた共通の物件選択・再読込欄は39画面で撤去した。選択・再読込は末尾の閉じた操作欄へ移し、自動保存・エラー表示は維持する。04と24にあるSVG固有の再読込欄は残す。25は上部だけでなく本文の初期配置も復元した。本文の簡略表示や未接続画面は下表に残す。

02と14は利用者指定の状態SVG（02-その他構造の法定耐用年数-1440.svg、14-維持費9項目・全設備なし-1440.svg）を前回の上部復元基準としている。下表の原本列はマニフェストの通常状態であり、この状態差を一律に不具合とは扱わない。

[修正前の測定結果](../../tmp/v2-reload-audit/before/audit.json) / [修正後の測定結果](../../tmp/v2-reload-audit/after/audit.json)。各画像は左がSVG、右がReactとなる比較画像も保存した。

|画面|通常URL|参照SVG|修正前の見出し前共通欄|今回の対応・残差分|画像|
|---|---|---|---|---|---|
|01|/v2|[【1440】01 物件の結果.svg](<../../ui/finish/【1440】01 物件の結果.svg>)|なし|前回復元済み。今回の共通欄撤去対象外。|[修正後](../../tmp/v2-reload-audit/after/01-actual.png) / [原本](../../tmp/v2-reload-audit/after/01-svg.png)|
|02|/v2/conditions|[02-物件の条件を入力-通常・区分マンション-1440.svg](../../ui/finish/02-物件の条件を入力-通常・区分マンション-1440.svg)|なし|指定された「その他構造の法定耐用年数」状態を上部の基準とする。入力の保留課題は継続。|[修正後](../../tmp/v2-reload-audit/after/02-actual.png) / [原本](../../tmp/v2-reload-audit/after/02-svg.png)|
|03|/v2/compare|[【1440】03 物件の比較.svg](<../../ui/finish/【1440】03 物件の比較.svg>)|あり→撤去|専用比較表・コンパクトな検索欄と通常画面の簡略一覧に差分。|[修正後](../../tmp/v2-reload-audit/after/03-actual.png) / [原本](../../tmp/v2-reload-audit/after/03-svg.png)|
|04|/v2/purchase-plan|[04-通常・１件目展開-1440.svg](../../ui/finish/04-通常・１件目展開-1440.svg)|なし|専用のプラン選択・再読込欄はSVG内にあるため維持。|[修正後](../../tmp/v2-reload-audit/after/04-actual.png) / [原本](../../tmp/v2-reload-audit/after/04-svg.png)|
|12|/v2/sale-reference|[【1440】12 参考売却価格の詳細.svg](<../../ui/finish/【1440】12 参考売却価格の詳細.svg>)|あり→撤去|モデル入力の簡略配置。参考情報帯・価格結果の横列が未復元。|[修正後](../../tmp/v2-reload-audit/after/05-actual.png) / [原本](../../tmp/v2-reload-audit/after/05-svg.png)|
|13|/v2/financing|[13-会社設定あり・自動設定-1440.svg](../../ui/finish/13-会社設定あり・自動設定-1440.svg)|あり→撤去|専用の見出し・設定参照欄・２列配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/06-actual.png) / [原本](../../tmp/v2-reload-audit/after/06-svg.png)|
|14|/v2/assessment|[14-物件評価・書類-通常-1440.svg](../../ui/finish/14-物件評価・書類-通常-1440.svg)|なし|指定された「維持費9項目・全設備なし」状態を上部の基準とする。評価結果の接続は別課題。|[修正後](../../tmp/v2-reload-audit/after/07-actual.png) / [原本](../../tmp/v2-reload-audit/after/07-svg.png)|
|15|/v2/finance-conditions|[15-会社設定あり・自動設定-1440.svg](../../ui/finish/15-会社設定あり・自動設定-1440.svg)|あり→撤去|共通欄の撤去と、SVG固有の設定選択・保存操作の復元は別。後者と２列配置が残る。|[修正後](../../tmp/v2-reload-audit/after/08-actual.png) / [原本](../../tmp/v2-reload-audit/after/08-svg.png)|
|16|/v2/maintenance|[16-旧メンテ予定-予定なし-1440.svg](../../ui/finish/16-旧メンテ予定-予定なし-1440.svg)|あり→撤去|指定SVGに合わせ見出し・補足・結果ボタン・物件３タブ・条件３ステップ・注意欄を復元。条件/融資/結果へ戻れる。本文の台数参照・保証・結果側列等の配置復元は残る。|[修正後](../../tmp/v2-reload-audit/after/09-actual.png) / [原本](../../tmp/v2-reload-audit/after/09-svg.png)|
|17|/v2/timeline|[17-楽観・年単位・通常-1440.svg](../../ui/finish/17-楽観・年単位・通常-1440.svg)|あり→撤去|専用配置あり。未接続の結果表示は別課題。|[修正後](../../tmp/v2-reload-audit/after/10-actual.png) / [原本](../../tmp/v2-reload-audit/after/10-svg.png)|
|18|/v2/annual|[【1440】18 年次の資産・収支一覧.svg](<../../ui/finish/【1440】18 年次の資産・収支一覧.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/11-actual.png) / [原本](../../tmp/v2-reload-audit/after/11-svg.png)|
|19|/v2/monthly|[【1440】19 月次の資産・収支一覧.svg](<../../ui/finish/【1440】19 月次の資産・収支一覧.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/12-actual.png) / [原本](../../tmp/v2-reload-audit/after/12-svg.png)|
|20|/v2/bs|[【1440】20 BS 貸借対照表.svg](<../../ui/finish/【1440】20 BS 貸借対照表.svg>)|あり→撤去|実計算は接続済み。SVGの状態帯・左右のBS・結果カードと配置差分。|[修正後](../../tmp/v2-reload-audit/after/13-actual.png) / [原本](../../tmp/v2-reload-audit/after/13-svg.png)|
|21|/v2/pl|[【1440】21 PL 損益計算書.svg](<../../ui/finish/【1440】21 PL 損益計算書.svg>)|あり→撤去|実計算は接続済み。SVGの状態帯・結果カード・表の順序と配置差分。|[修正後](../../tmp/v2-reload-audit/after/14-actual.png) / [原本](../../tmp/v2-reload-audit/after/14-svg.png)|
|22|/v2/cf|[【1440】22 CF キャッシュフロー計算書.svg](<../../ui/finish/【1440】22 CF キャッシュフロー計算書.svg>)|あり→撤去|実計算は接続済み。SVGの状態帯・結果カード・表の順序と配置差分。|[修正後](../../tmp/v2-reload-audit/after/15-actual.png) / [原本](../../tmp/v2-reload-audit/after/15-svg.png)|
|25|/v2/nisa|[【1440】25 NISAとの比較.svg](<../../ui/finish/【1440】25 NISAとの比較.svg>)|あり→撤去|今回復元：戻るリンク→見出し→３サマリー→比較条件→比較表。既存の年次グラフは閉じた詳細へ。|[修正後](../../tmp/v2-reload-audit/after/16-actual.png) / [原本](../../tmp/v2-reload-audit/after/16-svg.png)|
|23|/v2/income-details|[【1440】23 家賃収入と支出の明細.svg](<../../ui/finish/【1440】23 家賃収入と支出の明細.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/17-actual.png) / [原本](../../tmp/v2-reload-audit/after/17-svg.png)|
|24|/v2/scenario-settings|[24-自動保存・通常-1440.svg](../../ui/finish/24-自動保存・通常-1440.svg)|あり→撤去|見出し後の専用再読込欄はSVG内にあるため維持。標準等の保留は継続。|[修正後](../../tmp/v2-reload-audit/after/18-actual.png) / [原本](../../tmp/v2-reload-audit/after/18-svg.png)|
|26|/v2/operating-basis|[【1440】26 毎月CF・運営費用の根拠.svg](<../../ui/finish/【1440】26 毎月CF・運営費用の根拠.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/19-actual.png) / [原本](../../tmp/v2-reload-audit/after/19-svg.png)|
|27|/v2/tax-effects|[27-通常・２年比較-1440.svg](../../ui/finish/27-通常・２年比較-1440.svg)|あり→撤去|専用配置あり。実計算の詳細接続が残る。|[修正後](../../tmp/v2-reload-audit/after/20-actual.png) / [原本](../../tmp/v2-reload-audit/after/20-svg.png)|
|28|/v2/sale-basis|[【1440】28 売却手取り・総損益の根拠.svg](<../../ui/finish/【1440】28 売却手取り・総損益の根拠.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/21-actual.png) / [原本](../../tmp/v2-reload-audit/after/21-svg.png)|
|29|/v2/depreciation|[29-土地建物-通常入力-1440.svg](../../ui/finish/29-土地建物-通常入力-1440.svg)|あり→撤去|保存入力は接続済み。自動計算モード・結果欄・ヘッダーの専用配置が残る。|[修正後](../../tmp/v2-reload-audit/after/22-actual.png) / [原本](../../tmp/v2-reload-audit/after/22-svg.png)|
|30|/v2/renewal-costs|[30-共通費用参照・固定更新料・18か月-1440.svg](../../ui/finish/30-共通費用参照・固定更新料・18か月-1440.svg)|あり→撤去|更新料入力は接続済み。共通費用参照と専用条件の配置が残る。|[修正後](../../tmp/v2-reload-audit/after/23-actual.png) / [原本](../../tmp/v2-reload-audit/after/23-svg.png)|
|31|/v2/companies|[【1440】31 管理会社一覧.svg](<../../ui/finish/【1440】31 管理会社一覧.svg>)|あり→撤去|簡略会社一覧。専用テーブル・新規会社フォームとの差分。|[修正後](../../tmp/v2-reload-audit/after/24-actual.png) / [原本](../../tmp/v2-reload-audit/after/24-svg.png)|
|32|/v2/companies/edit|[32-会社費用全項目・割合方式-1440.svg](../../ui/finish/32-会社費用全項目・割合方式-1440.svg)|あり→撤去|簡略会社編集。会社名見出し・共有費用パネルとの差分。|[修正後](../../tmp/v2-reload-audit/after/25-actual.png) / [原本](../../tmp/v2-reload-audit/after/25-svg.png)|
|33|/v2/settings|[33-費用改定の共有範囲と保存前確認-1440.svg](../../ui/finish/33-費用改定の共有範囲と保存前確認-1440.svg)|あり→撤去|共有範囲の注意・設定群の配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/26-actual.png) / [原本](../../tmp/v2-reload-audit/after/26-svg.png)|
|34|/v2/settings/maintenance-master|[34 共通メンテ対象マスター · 1440.svg](<../../ui/finish/34 共通メンテ対象マスター · 1440.svg>)|あり→撤去|通常画面は縦の開閉カード、SVGは対象一覧テーブル。|[修正後](../../tmp/v2-reload-audit/after/27-actual.png) / [原本](../../tmp/v2-reload-audit/after/27-svg.png)|
|35|/v2/compare/cashflow|[【1440】35 物件比較 収支・売却.svg](<../../ui/finish/【1440】35 物件比較 収支・売却.svg>)|あり→撤去|専用の収支・売却比較列が未復元。|[修正後](../../tmp/v2-reload-audit/after/28-actual.png) / [原本](../../tmp/v2-reload-audit/after/28-svg.png)|
|36|/v2/compare/financing|[【1440】36 物件比較 融資・評価.svg](<../../ui/finish/【1440】36 物件比較 融資・評価.svg>)|あり→撤去|専用の融資・評価比較列が未復元。|[修正後](../../tmp/v2-reload-audit/after/29-actual.png) / [原本](../../tmp/v2-reload-audit/after/29-svg.png)|
|37|/v2/compare/settings|[【1440】37 物件検索・表示列設定.svg](<../../ui/finish/【1440】37 物件検索・表示列設定.svg>)|あり→撤去|検索・列設定は接続済み。分類配置・余分なリンク列・プレビュー一覧に差分。|[修正後](../../tmp/v2-reload-audit/after/30-actual.png) / [原本](../../tmp/v2-reload-audit/after/30-svg.png)|
|39|/v2/property-actions|[【1440】39 物件の複製・削除.svg](<../../ui/finish/【1440】39 物件の複製・削除.svg>)|あり→撤去|簡略一覧操作。複製・削除の２パネル配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/31-actual.png) / [原本](../../tmp/v2-reload-audit/after/31-svg.png)|
|40|/v2/purchase-plan/plans|[【1440】40 購入プランの管理.svg](<../../ui/finish/【1440】40 購入プランの管理.svg>)|あり→撤去|購入計画の共通入力を表示。専用管理テーブル・新規計画の配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/32-actual.png) / [原本](../../tmp/v2-reload-audit/after/32-svg.png)|
|41|/v2/purchase-plan/property|[【1440】41 購入計画の物件条件.svg](<../../ui/finish/【1440】41 購入計画の物件条件.svg>)|あり→撤去|共通購入計画画面を表示。専用物件条件の見出し・入力配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/33-actual.png) / [原本](../../tmp/v2-reload-audit/after/33-svg.png)|
|42|/v2/purchase-plan/transfers|[42-原資の異なる複数設定-1440.svg](../../ui/finish/42-原資の異なる複数設定-1440.svg)|あり→撤去|繰上返済入力は接続済み。専用の原資・振替カード配置が未復元。|[修正後](../../tmp/v2-reload-audit/after/34-actual.png) / [原本](../../tmp/v2-reload-audit/after/34-svg.png)|
|43|/v2/purchase-plan/repayment-comparison|[【1440】43 繰上返済あり・なし比較.svg](<../../ui/finish/【1440】43 繰上返済あり・なし比較.svg>)|あり→撤去|実計算は接続済み。追加の計画入力・他のグラフ等がありSVGの専用配置との差分。|[修正後](../../tmp/v2-reload-audit/after/35-actual.png) / [原本](../../tmp/v2-reload-audit/after/35-svg.png)|
|44|/v2/purchase-plan/statements|[【1440】44 購入計画の年次・財務明細.svg](<../../ui/finish/【1440】44 購入計画の年次・財務明細.svg>)|あり→撤去|実計算は接続済み。状態帯・サマリー・年次開閉明細との差分。|[修正後](../../tmp/v2-reload-audit/after/36-actual.png) / [原本](../../tmp/v2-reload-audit/after/36-svg.png)|
|45|/v2/purchase-plan/contributions|[45-2040年末・費目別内訳-1440.svg](../../ui/finish/45-2040年末・費目別内訳-1440.svg)|あり→撤去|専用配置あり。表示年・実データとサンプルの差はレイアウト不具合と扱わない。|[修正後](../../tmp/v2-reload-audit/after/37-actual.png) / [原本](../../tmp/v2-reload-audit/after/37-svg.png)|
|46|/v2/purchase-plan/history|[【1440】46 購入計画の変更履歴.svg](<../../ui/finish/【1440】46 購入計画の変更履歴.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/38-actual.png) / [原本](../../tmp/v2-reload-audit/after/38-svg.png)|
|47|/v2/export|[【1440】47 Excelコピー・PDF出力.svg](<../../ui/finish/【1440】47 Excelコピー・PDF出力.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/39-actual.png) / [原本](../../tmp/v2-reload-audit/after/39-svg.png)|
|48|/v2/help|[【1440】48 使い方・ヘルプ.svg](<../../ui/finish/【1440】48 使い方・ヘルプ.svg>)|あり→撤去|専用の説明画面あり。今回の見出し前の共通欄を撤去。|[修正後](../../tmp/v2-reload-audit/after/40-actual.png) / [原本](../../tmp/v2-reload-audit/after/40-svg.png)|
|49|/v2/document-preview|[【1440】49 確認書類のプレビュー.svg](<../../ui/finish/【1440】49 確認書類のプレビュー.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/41-actual.png) / [原本](../../tmp/v2-reload-audit/after/41-svg.png)|
|50|/v2/sale-reference/confirm|[【1440】50 参考価格の反映確認.svg](<../../ui/finish/【1440】50 参考価格の反映確認.svg>)|あり→撤去|通常画面はモデル入力。参考価格反映の確認画面が未接続。|[修正後](../../tmp/v2-reload-audit/after/42-actual.png) / [原本](../../tmp/v2-reload-audit/after/42-svg.png)|
|51|/v2/sale-applied|[【1440】51 参考価格の反映後.svg](<../../ui/finish/【1440】51 参考価格の反映後.svg>)|あり→撤去|通常画面は保存データの簡略・待機表示。SVGの専用明細・結果レイアウトは未接続。|[修正後](../../tmp/v2-reload-audit/after/43-actual.png) / [原本](../../tmp/v2-reload-audit/after/43-svg.png)|

## 検証

全43画面で見出し前の共通欄がないこととブラウザエラーなしを確認。表示中の再読込ボタンは04・24の２画面。画面25の３サマリーと比較条件の順序、実計算の表示、BS/PL/CFの切替・コピー・狭幅を既存ブラウザ検証で確認した。入力・自動保存・再読込の回帰検証、ビルド、単体テスト386件が成功。本文差分のある画面を対応完了へ変更したものではない。

### 画面16の追加修正
指定原本 `16-旧メンテ予定-予定なし-1440.svg` の上部タブ・条件ステップ・見出し説明・結果ボタン・注意欄を通常画面へ復元。末尾にも条件・融資・結果への導線を追加。1440/960/480pxと条件画面への実遷移、保存データ非変更を検証。本文の細部と結果側列は未復元。画像：[1440px](../../tmp/v2-16-header/1440.png)。

### 画面28の修正版反映（2026-11-28）
16状態・２幅の修正版を専用レイアウトへ取り込み。従来の簡略待機表示を専用配置へ変更。計算済み詳細のデータ接続は未完了。原本はdocs/v2-design-sources.jsonの最新28を参照。[1440px表示](../../tmp/v2-28-check/normal-1440.png) / [480px表示](../../tmp/v2-28-check/normal-480.png)。

### 画面47の復元と旧機能接続（2026-11-28）
通常画面の簡略待機カードを原本の２カラム出力画面へ戻した。旧PDF/コピーを接続し、新機能の差分は[v2-export47-comparison.md](v2-export47-comparison.md)へ分離。[1440px](../../tmp/v2-47-check/1440.png) / [480px](../../tmp/v2-47-check/480.png)。
