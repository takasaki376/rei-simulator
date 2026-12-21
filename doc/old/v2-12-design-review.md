# 画面12：SVG・通常React・旧画面の照合

確認日：2026-11-28。

**後続対応済み**：修正版22 SVGを受領し、Model12LayoutとModel12DataPageで通常画面へ反映済み。以下は修正前の原因調査記録です。2026-11-28の後続対応で既存モデルの推論・結果表示も接続済み。売却条件への反映操作は今回対象外。

## 表示が異なる原因

- 指定原本：[参考売却価格の詳細](<../../ui/finish/【1440】12 参考売却価格の詳細.svg>)。
- 原本を参照した比較用React：[SaleReferencePage.tsx](../../src/v2/screens/12-sale-reference/SaleReferencePage.tsx)。タイトルは「参考価格を確認してから、売却条件へ」。
- 通常の/v2/sale-referenceは[DataPages.tsx](../../src/v2/common/data/DataPages.tsx)により[ForecastDataPage.tsxのModelDataPage](../../src/v2/common/forms/ForecastDataPage.tsx)へ置換される。保存入力接続を優先した簡易画面で、タイトルも「地域モデルの条件」。参照帯・左右２列・価格カード・根拠欄を復元していない。
- 旧モデルの入力・推論：[MansionExitReference.tsx](../../src/MansionExitReference.tsx)、設定型：[mansionExitSettings.ts](../../src/mansionExitSettings.ts)。通常v2は現在入力保存までで、推論・反映未接続。

## 入力項目の差分

| 対象 | 旧画面 | SVG・比較用React | 通常React | 対応先 |
|---|---|---|---|---|
| ページタイトルと２列構成 | 旧結果内のモデル欄 | 原本に専用構成あり | 簡易フォームへ置換 | Reactで原本を復元。Figmaの欠落扱いにしない |
| 物件区分・ケース・市場モード | あり | あり | 保存接続済み | 維持。区分に面積帯を直接選ぶ新機能を加えない |
| 市場年率 | 手入力モードで数値入力 | 切替時に欄あり | 保存接続済み | 維持 |
| ケース加減算 | 楽観・標準・悲観の３欄を開閉 | 比較用Reactは１欄に簡略化 | ３欄は保存接続済み | Figmaで３欄の展開状態へ修正 |
| 基準年・価格弾力性 | 需給感度で２欄 | あり | 保存接続済み | 既存欄維持。基準年の試算開始年参照・未登録と０を明示 |
| 購入時築年・保有期間・適用帯 | 参照表示あり | 参照帯に一部のみ | 参照情報が簡略 | Figmaで読取専用の補足を整理 |
| モデル推論・参考価格・明示反映 | 共通モデルを使用 | デモ表示枠あり | 未接続 | 後工程の実装課題。サンプル違いを入力欠落としない |

依頼文：[figma-12-screen-prompt.md](figma-12-screen-prompt.md)。今回アプリの表示・保存・推論は変更せず、原因と必要なデザイン差分を整理した。
