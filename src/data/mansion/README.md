# マンション売却価格・推論モデル

- モデル版：`2026Q2-v2-be43b032`、データ期間：2005Q3〜2026Q2。
- `app-model.json` は提供された同名JSONを変更せずにコピーした推論用データ。20分析区分、288本の地域×物件区分×徒歩区分の曲線を含む。
- `provenance.json` はデータ版・出典・元データSHA-256・app-model自体のSHA-256を保持する。
- 配信対象は指数・面積補正係数・近傍件数・検証倍率・物理需給比のみ。取引明細・学習用results.json・Python再学習コード・Excel本体は配信しない。
- 地域名・物件区分・徒歩区分はJSONのキーをそのまま使う。千葉5市合算は市川・浦安・松戸・流山・船橋の明細を合算して独立に再学習した値で、個別市への自動フォールバックではない。
- 出典：国土交通省[不動産情報ライブラリ](https://www.reinfolib.mlit.go.jp/realEstatePrices/)の公開CSV。[保存版](https://github.com/micoficial/soubacho/releases/tag/data-latest)を入力とした学習結果。
- 物理需給比は提供モデルに同梱された `one_room_market_database.xlsx` の29㎡以下民営借家推計に由来する。弾力性は利用者入力で未校正。地域・年がない場合は保留し、2070年を超えて外挿しない。
- 時系列検証のP10/P90は実績÷予測の参考倍率であり、長期の確率予測・保証ではない。

## 検証とモデル更新

通常の検証はmansionフォルダ不要。

```text
npm run test:node
node scripts/check-mansion-model.mjs
node scripts/reference/test-mansion-simulate.mjs src/data/mansion/app-model.json
npm run build
node scripts/check-mansion-exit.mjs
```

参照実装と元の受入テストは `scripts/reference/` に保持する。学習処理は移植していない。Excel保存済み計算結果は `scripts/fixtures/mansion-excel.json` に入力値・ブックハッシュ・データ版とともに保持する。初回取込ではExcelの全288曲線の指数・近傍件数・面積係数・検証倍率をJSONと照合した。

原本を再度照合する場合だけ、Excelを用意してPowerShellから実行する。ブックは読み取り専用で、Excelに保存済みの式の計算値を抽出する。Excelの再計算・書き換えは行わない。

```powershell
./scripts/extract-mansion-excel-fixture.ps1 -Workbook 'path/to/model.xlsx'
```

新しい版へ差し替える場合はJSON・provenance・mansionOptions.ts・Excel照合用fixture・現行仕様書を同時に更新する。版・ハッシュ・全曲線の対応を確認し、同一入力で円単位の結果を検証する。学習明細をsrcやpublicへ追加しない。

整数年の推論は提供simulate.mjsと同じ。アプリの月単位売却に対応するため、端数年は正の築年指数を対数補間し、近傍件数は隣接整数築年の小さい方を採用する。元の整数年Excelと異なるこの拡張を画面・仕様書に明記する。
