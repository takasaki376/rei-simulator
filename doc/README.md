# 開発再開時の入口

2026-12-26：画面24のN01〜N06・決定済みF01/F02を通常画面へ反映。3＋2カード・再読込全幅・480ラベルCSSの適用範囲修正・標準選択（V2表示用計算、保存は楽観／悲観のみ）・売却条件の説明と未登録／0区別・家賃／金利の要約と適用結果ダイアログ・共通費用要約・比較表5指標の実額表示を整備。通常1440/480・比較実額・予測切替・期間追加削除を検証。指定タスクをfinishへ移動。対象SVG46件のui/finish移動は未実施（sparse checkout）。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-24-scenario-settings_new.md)。検証入口：scripts/check-v2-24-alignment.mjs、check-v2-24-completion.mjs。

2026-12-26 追加指定：他AIが対応した画面23のSVG6件をui直下からui/finishへ保管移動。既存の画面23 SVG2件はそのまま保持し、参照・台帳・検証を同期。除外・未確認判定を維持し、新たな目視一致を認定しない。保存場所だけの整理であり、アプリ・画面・計算・保存・出力仕様の改訂とビルドは不要。[保管移動台帳](../docs/svg-finish-moves-23-storage-2026-12-26.json)。

2026-12-26：画面23のN01〜N04を通常画面へ反映。3＋2カード・左右余白24px・3指標補足の整合（満額家賃と空室リスク分離維持）・金額区分見出しと基本11行＋説明＋予測増減5行の区切り（参考・一時収支行は保持）・月額平均説明のコピー下配置を整備。通常1440/480・全明細保持・従来TSV一致・保存非変更を検証。指定タスクをfinishへ移動。対象SVG6件は同日の追加指定でui/finishへ保管移動済み。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-23-income-details_new.md)。検証入口：scripts/check-v2-23-alignment.mjs、check-v2-23-completion.mjs。


2026-12-26 追加指定：他AIが対応した画面22のSVG12件をui直下からui/finishへ保管移動。既存原本を上書きせず、参照・台帳・検証を同期。除外・未確認の判定は維持し、新たな実装／目視一致の認定はしない。保存場所の整理であり、アプリ・計算・保存・出力仕様の変更とビルドは不要。[保管移動台帳](../docs/svg-finish-moves-22-storage-2026-12-26.json)。

2026-12-26：画面22のN01〜N05・決定済みF01/F02を通常画面へ反映。3＋2カード・万円小数1桁・年状態・税の表示条件（初期OFF・徴収方法ラジオ）・開閉5表と住民税分離を整備。通常1440/480・共通CF値・従来TSV・保存非変更・算定不可を検証。指定タスクをfinishへ移動。対象SVGは同日の追加指定でui/finishへ保管移動済み（下記台帳参照）。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-22-cf_new.md)。検証入口：scripts/check-v2-22-alignment.mjs、check-v2-22-completion.mjs。

2026-12-24 追加指定：ui直下に残っていた画面21の3 SVGをui/finishへ保管移動し、参照・台帳・検証を同期。旧版2件の除外と算定不可1件の同一条件未一致は維持し、実装済み・検証済みへ変更しない。保存場所だけの整理であり、アプリ・画面・計算・保存・出力仕様の改訂とビルドは不要。[保管移動台帳](../docs/svg-finish-moves-21-storage-2026-12-24.json)。

2026-12-24：画面21のN01〜N05・決定済みF01/F02を通常画面へ反映。3＋2カード・万円小数1桁・年状態・開閉3表と売却別表を整備。通常1440/480・共通値・従来TSV・保存非変更・算定不可を検証。確認済み9 SVGと指定タスクをfinishへ移動し、除外旧2件・算定不可同一条件未一致1件は保持。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-21-pl_new.md)／[移動台帳](../docs/svg-finish-moves-21-2026-12-24.json)。検証入口：scripts/check-v2-21-alignment.mjs、check-v2-21-completion.mjs。

2026-12-24 追加指定：ui直下に残っていた画面20の7 SVGをui/finishへ保管移動。同名旧原本を保持し、必要な場合は受領日付き名称へ変更。関連参照・台帳・検証を同期した。除外／同一条件未一致の判定は維持し、実装済み・検証済みへ変更しない。アプリ・画面・計算・保存仕様の変更はないため、仕様改訂やビルドは不要。[保管移動台帳](../docs/svg-finish-moves-20-storage-2026-12-24.json)。

2026-12-24：画面20のN01〜N04・決定済みF01を通常画面へ反映。3＋2カード、万円小数1桁、年帯、メンテ表、狭幅状態プルダウンを整備。通常1440/480・実データとコピー・算定不可・保存非変更を検証。確認済み7 SVGと今回タスクをfinishへ移動、除外／同一条件未一致7件は保持。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-20-bs_new.md)／[移動台帳](../docs/svg-finish-moves-20-2026-12-24.json)。

2026-12-23：利用者指定により、ui直下に残っていた画面18の11件・画面19の12件、計23 SVGをui/finishへ保管移動。同名旧原本は保持し、受領日付き名称で衝突を回避した。関連リンク・台帳・検証参照を同期。除外／同一状態未再現の判定を実装済み・検証済みへ変更するものではない。アプリ・画面・計算・保存仕様の変更はないため、それらの仕様改訂やビルドは不要。[移動台帳](../docs/svg-finish-moves-18-19-storage-2026-12-23.json)。

2026-12-22：画面19のN01〜N05・決定済みF01を通常画面へ反映。共通3＋2カード・5操作の配置・説明とリンク・42候補と財務明細・3区分の初期横位置を整備。標準と画面間選択は既存共通実装を使用し、V1・保存型・共通計算を維持。通常1440/480・実額・操作・保存非変更を検証。反映確認済み26 SVGと指定タスクをfinishへ移動、除外／同一状態未再現12件は保持。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-19-monthly_new.md)／[移動台帳](../docs/svg-finish-moves-19-2026-12-22.json)。検証入口：scripts/check-v2-19-alignment.mjs、check-v2-19-completion.mjs、check-current-docs.mjs。

2026-12-22：画面13の34 SVGは本人が過去にui/finishへ移動済みと確認。照合台帳・関連参照を実在パスへ同期し、全34件の存在と記録済みハッシュ一致を確認した。今回のSVG移動、アプリ・画面・計算・保存仕様の変更はない。監査の集計元は参照同期台帳 docs/svg-finish-moves-13-user-relocated-2026-12-22.json。検証入口：scripts/check-svg-recheck-records.mjs 13、check-current-docs.mjs、check-screen-list.mjs。

2026-12-22：画面18のN01〜N05・決定済みF01〜F03を通常画面へ反映。3＋2カード・単位・狭幅操作・詳細を整備し、V2専用標準計算と物件別の画面間選択引継ぎを追加。V1の2予測と保存型を維持。反映確認済み22 SVGと今回タスクをfinishへ移動し、本人の追加指示で旧版2 SVGも保管移動。除外／同一状態未再現11件は保持。完全ピクセル一致ではない。 [実施記録](../tasks/finish/v2-svg-align-18-annual_new.md)／[移動台帳](../docs/svg-finish-moves-18-2026-12-22.json)。検証入口：scripts/check-v2-18-alignment.mjs、check-v2-18-completion.mjs、check-current-docs.mjs。

2026-12-22：利用者指定により、ui直下に残っていた画面17のSVG16件もui/finishへ移動。既存の同名原本は保持し、受領日付き名称で衝突を回避した。文書・台帳・検証スクリプトの参照先を同期。保存場所の整理であり、除外10件・同一状態未再現6件を新たに実装済み・検証済みとするものではない。アプリ・計算・保存仕様の変更はない。検証入口：scripts/check-v2-17-completion.mjs、check-current-docs.mjs、check-screen-list.mjs。

2026-12-22：Figma依頼文は履歴の doc/old/ を参照し、画面13の移動済みSVGは ui/finish/ を参照するよう、文書リンクと受領・比較台帳のパスを修正。履歴文書内の相対リンクも移動後の階層へ補正した。アプリ・計算・保存・画面仕様の変更はない。検証：node scripts/check-current-docs.mjs、node scripts/check-screen-list.mjs。

2026-12-21：画面17のN01〜N06・決定済みF01〜F03を通常画面へ反映。3＋2カード・万円表示・実データ売却比較・開閉・入力近傍エラー・出力メニューを整備。480px横スクロールと計算・保存仕様を維持。通常1440/480と実額・閲覧時保存非変更を検証し、反映確認済みSVG24件と指定タスクをfinishへ移動。除外10件・同一状態未再現6件は保持。完全ピクセル一致の認定ではない。 [完了記録](../tasks/finish/v2-svg-align-17-timeline_new.md)／[移動台帳](../docs/svg-finish-moves-17-2026-12-21.json)。検証入口：scripts/check-v2-17-alignment.mjs、check-v2-17-completion.mjs。

2026-12-21：画面16のN01〜N05・決定済みF01〜F03を通常画面へ反映。台数設備枠、会社保証参照と加入入力の無効化、旧値参照、故障／旧予定の開閉と入力、結果2カードを整備。自動保存・開始残高0円・共通計算・保存型を維持。対象SVG28件と今回タスクをfinishへ移動し、除外の旧2件は保持。通常1440/480の13状態と操作・保存互換、16/48/旧画面の連携を検証。完全ピクセル一致ではない。[完了記録](../tasks/finish/v2-svg-align-16-maintenance_new.md)／[移動台帳](../docs/svg-finish-moves-16-2026-12-21.json)。検証入口：scripts/check-v2-16-alignment.mjs、check-v2-16-completion.mjs。

2026-12-21：画面15のN01〜N09を通常画面へ反映。上部選択・保存カード、左右２列と狭幅縦積み、共有一覧、物件参考結果、会社料金、保存状態を整備。返済期間は共通算出値を表示し1〜40年で編集、方式切替・物件別費用編集は決定により追加しない。旧41〜50年は保存値を保持。現行28 SVGと指定タスクをfinishへ移動し、除外の旧2 SVGは保持。[完了記録](../tasks/finish/v2-svg-align-15-finance-conditions_new.md)／[移動台帳](../docs/svg-finish-moves-15-2026-12-21.json)。検証入口：scripts/check-v2-15-alignment.mjs、check-v2-15-completion.mjs。

2026-12-21：画面14のN01〜N05・決定済みF01〜F03を通常画面へ反映。状態要約・複数行入力・修繕／資金の統合・対象範囲クリアと実取込・設備分類・共通計算サマリーの結果ダイアログを実装し、自動保存と両幅の基本情報だけの初期展開を採用。採点式・保存型・CF・Excel/PDF処理は変更なし。対象SVG24件（同名原本20件保持）と今回タスクをfinishへ移動した。[完了記録](../tasks/finish/v2-svg-align-14-assessment_new.md)／[移動台帳](../docs/svg-finish-moves-14-2026-12-21.json)。通常1440/480の操作・保存検証、対象SVGの章別・状態別照合を実施。完全ピクセル一致の認定ではない。検証入口：scripts/check-v2-14-alignment.mjs、check-v2-14-completion.mjs。


2026-12-21 導線証跡更新：`scripts/audit-v2-navigation.mjs`で現行44経路の比較用画面（1440px、明示的な`?preview=design`）を再取得し、`doc/v2-navigation-evidence.json`と`doc/v2-navigation-links.csv`を同期。719件の内部アンカー／転送、存在しない遷移先0件。旧13は本文なし・HTTP 307で15へ転送、PL/CFの融資リンクと16の戻りリンク削除も検証。onClick遷移は推測で加えず到達性集計の対象外とし、旧JSON／CSVをdoc/oldへ履歴保存。実装・計算・保存仕様の追加変更はない。全リンクのクリック・SVG目視一致・全通常画面の再検証とは区別する。

2026-12-21：画面13を廃止し15へ統一。旧URLは307転送、財務画面は15へ、メンテ画面の重複リンクは削除。13専用カードは移植しない。計算・保存型の変更なし。[完了記録](../tasks/finish/v2-svg-align-13-financing_new.md)。

2026-12-20 タスク依頼運用：利用者はtasksのファイルを1件ずつCodexへ指定する。指定タスクの実装・仕様更新・検証完了後、反映済み対象SVGをui/finishへ、今回依頼されたタスクMarkdownをtasks/finishへ移動し、相対リンク・一覧・台帳・スクリプト参照を同期して停止する。未依頼タスクや共用資料を一括完了にしない。未完了側のMarkdown94件へ手順を明記し、既存の移動手順31件も同期。文書運用だけの変更で、画面・計算・保存・出力の変更はない。検証入口：scripts/update-task-completion-instructions.mjs。

2026-12-20 SVG整理：利用者がtasks/finish内を完了済みと指定したため、画面02の75件・04の58件をui/finishへ移動した。同名旧原本は保持。[移動状況](../docs/svg-finish-status.md)と[移動台帳](../docs/svg-finish-moves-2026-12-20.json)を優先し、以下の過去の「移動なし」は当時の記録として読む。新たな全状態目視一致の認定ではない。

更新：2026-12-20。画面04のプラン選択・保存状態・物件入力・選択年の３区分・グラフと狭幅配置を反映。実装・検証範囲と標準予測等の制約は[現行画面仕様](current-screen-specification.md)の画面04節と[タスク実施記録](../tasks/finish/v2-svg-align-04-purchase-plan.md#2026-12-20-実施記録)を参照。現在の実装を把握してから変更するための文書です。画面01の月額カード・狭幅メニュー・５列月額表に加え、画面02の開閉・換算・候補一覧・年月選択・エラー／保存状態を通常モードへ部分反映済み。所在階保存・規模方式等は残課題に記録。計算式・保存型は変更していません。

## 新規セッションで読む順番

SVGを正解として実装へ反映する対応候補は[tasksの画面別一覧](../tasks/v2-svg-alignment-index.md)。利用者がレビュー・修正し、ファイルのパスを指定して実装を依頼する。その依頼では未完了かつ対応不要がチェックOFFのD・B・Rすべてを実装対象とし、B・Rを調査記録だけとして除外しない。未確認Rは記載部位の確認から着手する。「対応不要」のチェックONは除外指定。「対応完了：ID」のチェックONは現行ソースと根拠を確認した完了であり、再実装しない。文書を作った段階では実装開始・仕様変更の承認ではない。対応不要チェックと追記を優先し、編集済みタスクを生成スクリプトで上書きしない。

画面番号・URL・finish内の主原本・最新受領SVG・機能概要・実装入口は[画面一覧](../docs/screen-list.md)から探せる。画面48の番号重複と専用表示未接続も記載している。

1. [作業ルール](../AGENTS.md)。仕様更新・共有範囲・共通計算・対象画面の制約。
2. [現在の画面仕様・最新SVGとの差分](current-screen-specification.md)。共通タブ、原本から追加したUI、通常／比較モード。
3. [計算仕様](calculation-specification.md)。起算日、CF/PL/BS、３区分、税・売却・購入計画。
4. [データ構造・論理テーブル](data-specification.md)と[保存項目辞書](data-dictionary.md)。保存キー・単位・共有・旧互換。
5. [残課題](v2-input-connection-priorities.md)。未実装を実装済み仕様に混ぜない。
6. 対象画面を[実装ファイル対応表](v2-file-organization.md)から探し、ソースと関連テストを確認する。

## 正本・履歴の区別

- 実画面とのレイアウト照合によるfinish移動判定は[今回の比較結果](ui-finish-layout-review.md)。ファイル単位の未確認状態は[判定JSON](ui-finish-layout-review.json)で追跡する。主状態の部分一致やハッシュ一致だけでは移動しない。
- 上記は分野別の現行仕様。詳細・既存機能・変更経緯は[現行要件・仕様](../docs/requirements-and-specification.md)。矛盾時は実装を確認し、変更範囲の両文書を直す。古い依頼文を優先して実装を戻さない。
- 最新の追加受領分は[675件の一覧](latest-ui-receipt.md)と[台帳](latest-ui-receipt.json)。[現行画面仕様](current-screen-specification.md)に01の部分反映範囲を記載。以前の58件比較の未反映判定を最新版へ流用しない。
- SVGは[原本台帳](../docs/v2-design-sources.json)で特定する。ただし、利用者指定のタブ・物件操作・購入時条件・３区分等はSVGとの差だけを理由に削除しない。
- [項目比較JSON](v2-field-comparison.json)の`dataFields[].tracking`は表示・更新・保持・計算の進捗。`rows`は過去のUI比較であり、古い「なし」を現在の欠落と断定しない。
- [保存型スナップショット](data-schema.json)はTypeScript型から生成した参照資料。型とバリデータが実装の正本。SQLスキーマではない。
- `old/`は依頼・比較の履歴であり、そのまま現在の要件にしない。[移動一覧](old/README.md)を参照。Figmaへの反映完了とReact実装完了は別。

## 残しているFigma依頼文

11/29以降の現行UIを反映する依頼は[画面別の一括プロンプト](old/figma-post-2026-11-29-ui-prompt.md)と[対象・根拠](old/figma-post-2026-11-29-ui-scope.md)。利用者が依頼し修正版SVGを受領済み。全画面のReact反映完了とは別に管理する。購入条件、保証分離、収支区分、路線駅、詳細ナビを画面ごとに依頼する。

「依頼文作成済み」は依頼済みではありません。次は依頼・仕様の確認が残るため維持します。

| 文書 | 扱い |
|---|---|
| [30 更新料等](figma-30-screen-prompt.md) | 原本照合後に判断。02との重複入力を復活させない |
| [旧48 ヘルプ](figma-48-screen-prompt.md) | **旧デザイン番号48**。新設の購入条件48とは別。URLは`/v2/help` |
| [49 書類プレビュー](figma-49-screen-prompt.md) | 保存仕様の確認待ち |
| [N01 表面利回り独立試算](figma-n01-gross-yield-tool-prompt.md) | 配置・URL未定 |
| [N02 ローン・売却比較](figma-n02-loan-sale-comparison-prompt.md) | 配置・URL未定 |

## 更新・検証

- 2026-12-06のSVG再照合は[進捗と再開方法](../tasks/v2-svg-recheck-progress.md)を参照。通常1440の全体比較と、その他SVGの通常版との差を分けて記録する。撮影成功・OCR・ピクセル差分だけを目視照合完了や実装反映済みと扱わない。02・04・13〜30・32・33・40〜47の画面別タスクに具体差分を追記中で、全画面完了ではない。アプリ実装・計算・保存の変更はない。
- 再開後は[SVGごとの追加確認一覧](../tasks/v2-svg-recheck-pending.md)を使う。13〜24では同時入力条件・保存競合・表の表示位置を修正して再取得し、確認できた固有差を既存タスクへ反映。未再現の条件を正常画像で確認済みにしない。利用者の対応不要チェックは維持する。

- 挙動変更時は画面／計算／データ仕様と`docs/requirements-and-specification.md`を同じ作業で更新する。保存項目変更時は比較JSONの進捗も更新する。
- `node scripts/write-current-data-docs.mjs`：現行保存型の辞書・スナップショット生成。
- `node scripts/write-v2-file-organization.mjs`：画面と実装先の対応表生成。
- `node scripts/check-current-docs.mjs`：現行文書のリンク、保存型、アーカイブの存在を検証。
- `node scripts/check-svg-recheck-records.mjs 18`：画面18の移動済み・残存35 SVGの記録・画像・リンクを検証する。棚卸し済みMarkdownはtasks/oldも参照する。視覚的一致の判定とは別。2026-12-22の18指定は成功。全画面実行で停止した画面13 coverage（記録34／集計0）は、本人が過去に移動した34件のパスと参照同期台帳を補正して解消した。
- 過去用の`write-v2-audit-reports.mjs`、`write-v2-screen-priorities.mjs`等の比較文書出力先は`old/`へ変更した。現在の画面仕様を古い依頼テンプレートで再生成しない。
- 今回は文書・型・参照整合性を検証する。過去の単体テストやブラウザ確認を今回実行した結果として転記しない。
