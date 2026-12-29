# 追加受領SVGの一覧

確認：2026-12-05。11/29以降のUI反映依頼に対する追加受領分を含む、現在のui直下の一覧。**受領と画面反映完了は別**。以前の[58件比較](latest-ui-comparison.md)は過去の受領時点の記録として維持し、現在のSVGに対する未反映判定へ流用しない。

SVG 675件、番号・共通状態の分類 34群。以前の比較記録とハッシュ一致は58件。その他は新規または内容変更。全ファイルのハッシュ・幅・高さは[受領台帳](latest-ui-receipt.json)。主状態のリンクは通常1440を優先し、なければ別の1440状態を示す。全状態の実装一致を保証しない。

| 画面番号 | URLパス | SVG件数 | 参照する主状態 |
|---|---|---|---|
| 01 | /v2 | 9 | [01-通常-1440.svg](<../ui/finish/01-通常-1440.svg>) |
| 02 | /v2/conditions | 75 | [02-通常-1440.svg](<../ui/finish/02-通常-1440.svg>) |
| 04 | /v2/purchase-plan | 58 | [04-通常-1440.svg](<../ui/finish/04-通常-1440.svg>) |
| 13 | /v2/financing | 34 | [13-通常-1440.svg](<../ui/finish/13-通常-1440.svg>) |
| 14 | /v2/assessment | 24 | [14-通常-1440.svg](<../ui/finish/14-通常-1440.svg>) |
| 15 | /v2/finance-conditions | 30 | [15-通常-1440.svg](<../ui/finish/15-通常-1440.svg>) |
| 16 | /v2/maintenance | 30 | [16-通常-1440.svg](<../ui/finish/16-通常-1440.svg>) |
| 17 | /v2/timeline | 40 | [17-通常-1440.svg](<../ui/finish/17-通常-1440.svg>) |
| 18 | /v2/annual | 35 | [18-通常-1440.svg](<../ui/finish/18-通常-1440.svg>) |
| 19 | /v2/monthly | 38 | [19-通常-1440.svg](<../ui/finish/19-通常-1440.svg>) |
| 20 | /v2/bs | 14 | [20-通常-1440.svg](<../ui/finish/20-通常-1440.svg>) |
| 21 | /v2/pl | 12 | [21-通常-1440.svg](<../ui/finish/21-通常-1440.svg>) |
| 22 | /v2/cf | 12 | [22-通常-1440.svg](<../ui/finish/22-通常-1440.svg>) |
| 23 | /v2/income-details | 6 | [23-通常-1440.svg](<../ui/finish/23-通常-1440.svg>) |
| 24 | /v2/scenario-settings | 46 | [24-通常-1440.svg](<../ui/finish/24-通常-1440.svg>) |
| 25 | /v2/nisa | 6 | [25-通常-1440.svg](<../ui/finish/25-通常-1440.svg>) |
| 26 | /v2/operating-basis | 6 | [26-通常-1440.svg](<../ui/finish/26-通常-1440.svg>) |
| 27 | /v2/tax-effects | 2 | [27-参照先-1440.svg](<../ui/finish/27-参照先-1440.svg>) |
| 28 | /v2/sale-basis | 36 | [28-通常-1440.svg](<../ui/finish/28-通常-1440.svg>) |
| 29 | /v2/depreciation | 27 | [29-通常-1440.svg](<../ui/finish/29-通常-1440.svg>) |
| 30 | /v2/renewal-costs | 2 | [30-1440.svg](<../ui/finish/30-1440.svg>) |
| 32 | /v2/companies/edit | 13 | [32-通常-1440.svg](<../ui/finish/32-通常-1440.svg>) |
| 33 | /v2/settings | 16 | [33-通常-1440.svg](<../ui/finish/33-通常-1440.svg>) |
| 40 | /v2/purchase-plan/plans | 4 | [40-1440.svg](<../ui/finish/40-1440.svg>) |
| 41 | /v2/purchase-plan/property | 1 | [41-参照先-1440.svg](<../ui/finish/41-参照先-1440.svg>) |
| 42 | /v2/purchase-plan/transfers | 4 | [42-通常-1440.svg](<../ui/finish/42-通常-1440.svg>) |
| 43 | /v2/purchase-plan/repayment-comparison | 4 | [43-通常-1440.svg](<../ui/finish/43-通常-1440.svg>) |
| 44 | /v2/purchase-plan/statements | 11 | [44-通常-1440.svg](<../ui/finish/44-通常-1440.svg>) |
| 45 | /v2/purchase-plan/contributions | 38 | [45-通常-1440.svg](<../ui/finish/45-通常-1440.svg>) |
| 46 | /v2/purchase-plan/history | 1 | [46-参照先-1440.svg](<../ui/finish/46-参照先-1440.svg>) |
| 47 | /v2/export | 1 | [47-参照先-1440.svg](<../ui/finish/47-参照先-1440.svg>) |
| 48（新設） | /v2/purchase-conditions | 32 | [購入時の条件（新設）-通常-1440.svg](<../ui/finish/購入時の条件（新設）-通常-1440.svg>) |
| 51 | /v2/sale-applied | 2 | [51-1440.svg](<../ui/51-1440.svg>) |
| 共通 | 独立URLなし | 6 | [dialog-0-1440.svg](<../ui/dialog-0-1440.svg>) |

## 今回の確認範囲

01通常1440/480を画像化し、指定された緑の月額カードを比較・反映した。購入条件通常、16通常、33通常は全体画像も確認し、購入条件新設・加入日／会社参照・設定タブの受領を確認した。02・32・44等の通常状態も画像化したが全675状態の本文・入力・展開の一致検証ではない。01のカード以外の画面は今回実装変更していない。

01の新版にはNET利回り・３段階の本文カード・費目表もあるが、今回の実装対象は緑の月額カードだけ。サンプルの主金額8,000円と段階表示13,000→8,000→3,000はデザイン例として扱い、計算値の選択をサンプルから逆算して変更しない。

今回のUI反映は部分対応のため01のSVGをfinishへ移動しない。全体反映の完了確認後に移動・主原本台帳の更新を行う。
