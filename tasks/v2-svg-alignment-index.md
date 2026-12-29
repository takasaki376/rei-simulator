# SVGレイアウト反映タスク一覧

## 1件ずつの依頼と完了後の移動（2026-12-20）

- 利用者はtasks配下のファイルを1件ずつCodexへ依頼する。今回指定された1件の対象範囲を実装・仕様更新・検証し、他の未依頼タスクへ続けて着手しない。参照資料を読むことや当該タスクに必要な共通処理・参照先の更新は含める。
- 対応完了後は、そのタスクでプログラム反映済みと確認した対象SVGをui直下からui/finishへ移動する。すでに移動済みなら再移動しない。同名ファイルを上書きせず、新旧を識別できる名前で保持し、移動先・対象状態・検証結果を記録する。未反映・未確認のSVGを完了済みとして移動しない。対応不要の除外指定と反映完了は区別する。
- 実装・仕様書・必要な検証が完了したら、今回依頼された対応中のタスクMarkdown自体をtasks/finishへ移動する。SVGがないタスクでもタスク文書は移動する。未完了・保留なら対応中の場所に残し、理由を記録する。他の未依頼タスクや共用の一覧・進捗・比較資料を、参照しただけでまとめて完了移動しない。
- SVGとタスク文書の移動に合わせて、移動した文書内の相対リンク、他文書からの参照、一覧・JSON台帳、検証・生成スクリプトのパスを更新する。既存主原本の選定や過去の未確認記録を、移動だけを理由に書き換えない。
- 完了報告には変更点・更新した仕様書・実行した検証・未確認事項と、移動したSVGおよびタスク文書の移動先を示す。指定された1件を完了して停止する。

## 実装依頼時の対象とチェック（2026-12-06更新）

利用者が画面別タスクを指定して実装を依頼した場合、未完了かつ対応不要がチェックOFFのD・B・R項目はすべて実装対象。Bは通常版、RはSVG固有状態の差分であり、調査記録という理由で対象外にしない。「対応不要」のチェックONは除外指定。「対応完了：ID」のチェックONは根拠を確認した完了であり、再実装しない。未確認Rは記載された条件・部位の確認から実施し、一致箇所は変更しない。チェック状態と利用者の維持指定は保持する。finish配下の完了済みタスクは今回の文章見直し対象外。

## 他タスクで完了した項目の同期

2026-12-20：tasks直下の画面別タスク32件を確認し、画面01の共通V2Shell実装で解消済みの27画面のD01と、画面17・18のB01（計29項目）を「[x] 対応完了：ID」に更新。対応不要の除外指定とは区別する。画面13はstandaloneでメニュー非表示のため完了へ更新していない。３区分の３＋２カード化等は現行実装で未完了のため維持。ソース・既存実施記録の照合であり、全SVGの再目視・ブラウザ再実行・アプリ変更は行っていない。

検証：共通シェル・CSS・接続先とタスク記録を照合し、node scripts/check-current-docs.mjsで現行文書の参照を検証する。状態別Rの過去の「差分を記録」「追加検証」を今回の完了へ変更しない。

今回の検証：tmp/check-svg-completion-review.mjsは成功（27画面D01＋17・18のB01、根拠リンク、共通シェル・CSS・経路、未完了状態の維持）。node scripts/check-current-docs.mjsは既存リンク切れにより失敗。主な検出先はdoc/README.md・現行要件から旧位置のfigma-post-2026-11-29-ui文書、残課題から移動前の画面02タスク、doc/old内の相対参照。今回追加した完了根拠リンクは個別検証済み。ブラウザ再検証・ビルドは文書の進捗同期のみのため実行していない。

## カード名・項目名による詳細化

- SVG節の「差を記録してから修正」「異なる箇所だけ反映」の指示は廃止した。各節には変更するD番号・カード名・現行配置・変更後配置を記載する。
- D・B・Rで明示した変更が実装対象。未照合Rも記載部位の確認から進めるが、未記載の新機能や仕様を担当者の推測で追加しない。
- 全34ファイルに「カード・項目別の具体的な差分」を追加した。
- D番号ごとに「現行画面」「SVGのレイアウト」「対応内容・除外理由」を箇条書きで記載した。既存のSVG別S番号・リンク・チェック・追記は維持している。
- 画面01はD01のハンバーガーメニューを反映対象、D02の売却３カードを現行維持として記載。対応不要にチェックされた項目を一般的なSVG合わせで上書きしない。
- 未照合の状態は未照合と明記する。詳細化は全675状態を新たに目視確認した記録ではない。
- `detail-v2-svg-alignment-tasks.mjs`は今回の追記用。既に詳細化したファイルに再適用すると停止する。利用者編集済みの文書を再生成しない。

作成：2026-12-05。画面ごと１ファイル。利用者レビュー用の対応候補で、実装は未実施。各ファイルの「対応不要」は除外指定。新規セッションには対象ファイルのパスを指定する。ファイル編集後の再生成は上書き禁止。

| 画面       | タスク                                                                      | URLパス                                           | SVG数 |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------- | ----- |
| 01         | [物件の結果](finish/v2-svg-align-01-v2.md)                                  | /v2                                               | 9     |
| 02         | [物件の条件を入力](finish/v2-svg-align-02-conditions.md)                    | /v2/conditions                                    | 75    |
| 04         | [複数物件の購入計画](finish/v2-svg-align-04-purchase-plan.md)               | /v2/purchase-plan                                 | 58    |
| 13         | [融資・運用の詳細設定](finish/v2-svg-align-13-financing_new.md)             | /v2/financing → 15（廃止対応完了・SVGは履歴保持） | 34    |
| 14         | [物件評価・長期資金計画](finish/v2-svg-align-14-assessment_new.md)          | /v2/assessment                                    | 24    |
| 15         | [管理委託先共通の融資・運用条件](finish/v2-svg-align-15-finance-conditions_new.md) | /v2/finance-conditions                            | 30    |
| 16         | [メンテ計画](finish/v2-svg-align-16-maintenance_new.md)                            | /v2/maintenance                                   | 30    |
| 17         | [運用と売却のタイミング](finish/v2-svg-align-17-timeline_new.md)                   | /v2/timeline                                      | 40    |
| 18         | [年次の資産・収支一覧](finish/v2-svg-align-18-annual_new.md)                       | /v2/annual                                        | 35    |
| 19         | [月次の資産・収支一覧](finish/v2-svg-align-19-monthly_new.md)                      | /v2/monthly                                       | 38    |
| 20         | [BS 貸借対照表](finish/v2-svg-align-20-bs_new.md)                                  | /v2/bs                                            | 14    |
| 21         | [PL 損益計算書](finish/v2-svg-align-21-pl_new.md)                                  | /v2/pl                                            | 12    |
| 22         | [CF キャッシュフロー計算書](finish/v2-svg-align-22-cf_new.md)                      | /v2/cf                                            | 12    |
| 23         | [家賃収入と支出の明細](finish/v2-svg-align-23-income-details_new.md)               | /v2/income-details                                | 6     |
| 24         | [計算前提・シナリオ設定](finish/v2-svg-align-24-scenario-settings_new.md)          | /v2/scenario-settings                             | 46    |
| 25         | [NISAとの比較](finish/v2-svg-align-25-nisa_new.md)                                 | /v2/nisa                                          | 6     |
| 26         | [毎月CF・運営費用の根拠](finish/v2-svg-align-26-operating-basis_new.md)            | /v2/operating-basis                               | 6     |
| 27         | [税金の還付・軽減の根拠](finish/v2-svg-align-27-tax-effects_new.md)                | /v2/tax-effects                                   | 2     |
| 28         | [売却手取り・総損益の根拠](finish/v2-svg-align-28-sale-basis_new.md)               | /v2/sale-basis                                    | 36    |
| 29         | [土地・建物評価・減価償却](finish/v2-svg-align-29-depreciation_new.md)             | /v2/depreciation                                  | 27    |
| 30         | [更新料・更新関連費用](finish/v2-svg-align-30-renewal-costs_new.md)         | /v2/renewal-costs → 02（廃止対応完了・SVGは履歴保持） | 2     |
| 32         | [管理会社の費用・保証条件](finish/v2-svg-align-32-edit_new.md)                     | /v2/companies/edit                                | 13    |
| 33         | [共通設定](finish/v2-svg-align-33-settings_new.md)                                 | /v2/settings                                      | 16    |
| 40         | [購入プランを管理](finish/v2-svg-align-40-plans_new.md)                            | /v2/purchase-plan/plans                           | 4     |
| 41         | [購入計画の物件条件](finish/v2-svg-align-41-property_new.md)                       | /v2/purchase-plan/property                        | 1     |
| 42         | [繰上返済・物件間の資金充当](finish/v2-svg-align-42-transfers_new.md)              | /v2/purchase-plan/transfers                       | 4     |
| 43         | [繰上返済あり・なし比較](finish/v2-svg-align-43-repayment-comparison_new.md)       | /v2/purchase-plan/repayment-comparison            | 4     |
| 44         | [購入計画の年次・財務明細](finish/v2-svg-align-44-statements_new.md)               | /v2/purchase-plan/statements                      | 11    |
| 45         | [オーナー拠出内訳](finish/v2-svg-align-45-contributions_new.md)                    | /v2/purchase-plan/contributions                   | 38    |
| 46         | [購入計画の変更履歴](finish/v2-svg-align-46-history_new.md)                        | /v2/purchase-plan/history                         | 1     |
| 47         | [Excelコピー・PDF出力](finish/v2-svg-align-47-export_new.md)                       | /v2/export                                        | 1     |
| 48（新設） | [購入時の条件](finish/v2-svg-align-48-purchase-conditions_new.md)                  | /v2/purchase-conditions                           | 32    |
| 51         | [参考価格の反映後](finish/v2-svg-align-51-sale-applied_new.md)                     | /v2/sale-applied                                  | 2     |
| 共通       | [物件切替・削除ダイアログ](v2-svg-align-common-property-dialog_new.md)      | /v2（物件切替アイコンから開く。独立URLなし）      | 6     |

計33経路＋共通ダイアログの34ファイル、675 SVGを漏れなく各ファイル内の個別見出しへ収録した。主状態以外には未確認の状態もあり、各タスクで再確認する。全SVGが未実装だという意味ではない。既に一致した項目は対応不要として記録できる。

## セッションへの依頼例

「tasks/finish/v2-svg-align-01-v2.mdを読み、対応不要チェックを除いて実装してください。計算・保存の仕様は維持してください。」実際のファイル名は上表のリンクを使う。
