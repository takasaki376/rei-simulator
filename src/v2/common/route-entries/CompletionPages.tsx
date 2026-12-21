"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Button,
  Card,
  Field,
  LineChart,
  Note,
  Rows,
  Select,
} from "../ui/components";
import { Check, Footer, PageIntro } from "../ui/PreviewParts";

export {Export47Page as ExportPage} from "../../screens/47-export/Export47Page";

const questions = [
  [
    "毎月の手残りはどこを見る？",
    "結果画面の「毎月使えるお金」です。内部積立を確保した後の金額を表示します。",
    "毎月CFの計算根拠",
    "/v2/operating-basis",
  ],
  [
    "減価償却の税効果は、そのまま還付される？",
    "いいえ。税負担の軽減と、前払いした税額から戻る還付は別です。0円の理由も表示します。",
    "税効果の詳細",
    "/v2/tax-effects",
  ],
  [
    "修繕積立金とメンテ積立は同じ？",
    "管理組合への支払と、オーナーが手元で確保するお金です。二重に経費・支出へ含めません。",
    "メンテ計画",
    "/v2/maintenance",
  ],
  [
    "参考売却価格は自動で反映される？",
    "見ただけでは変わりません。「想定売却価格へ反映」を選び、影響を確認します。",
    "地域モデルの参考価格",
    "/v2/sale-reference",
  ],
  [
    "初期自己負担を変えると頭金も変わる？",
    "購入計画の初期自己負担は現金拠出だけの設定です。頭金・借入元本は変わりません。",
    "購入計画の物件条件",
    "/v2/purchase-plan/property",
  ],
];
export function HelpPage() {
  return (
    <>
      <PageIntro
        title="使い方・ヘルプ"
        description="まず要点を見て、必要な根拠と設定へ進みます。専門的な説明は関連項目の近くからも開けます。"
        backLabel="元の画面へ戻る"
      />
      <Card title="購入判断までの流れ">
        <div className="v2-grid v2-help-steps">
          {[
            ["物件を登録", "価格・家賃・建築年月などを入力", "/v2/conditions"],
            [
              "条件を整える",
              "融資・管理会社・メンテを設定",
              "/v2/finance-conditions",
            ],
            ["要点を確認", "月々の手残り・税効果・売却を確認", "/v2"],
            ["比較して計画へ", "物件と購入・売却時期を比べる", "/v2/compare"],
          ].map(([title, description, href], i) => (
            <Link key={title} href={href}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </Card>
      <Card title="よくある質問">
        <div className="v2-faq">
          {questions.map(([question, answer, label, href]) => (
            <section key={question}>
              <h3>{question}</h3>
              <p className="v2-muted">{answer}</p>
              <Button href={href}>{label}</Button>
            </section>
          ))}
        </div>
      </Card>
      <Card title="設定の影響範囲を確認する">
        <p className="v2-positive">
          <b>
            全物件共通 / 同じ管理会社を利用する物件 / この物件だけ /
            この物件の予測だけ / この購入計画だけ
          </b>
        </p>
        <p className="v2-muted">
          保存する場所の近くに所属を表示します。複数物件に関係する変更は、対象物件と再計算される内容を先に確認します。
        </p>
        <div className="v2-actions">
          <Button href="/v2/settings">共通設定</Button>
          <Button href="/v2/companies/edit">管理会社の条件</Button>
        </div>
      </Card>
      <Note>
        <b>v2 デザインプレビュー</b>
        <p>
          全43画面はサンプルデータです。計算・実データ保存・書類アップロード・Excelコピー・PDF生成には接続していません。
        </p>
        <Link href="/">比較用の現在の画面を開く →</Link>
      </Note>
      <Footer />
    </>
  );
}

export function DocumentPreviewPage() {
  return (
    <>
      <PageIntro
        title="確認書類のプレビュー"
        description="重要事項調査報告書の内容と、入力済みの費用を照合して確認状況を保存します。"
        back="/v2/assessment"
        backLabel="元の画面へ戻る"
      />
      <div className="v2-grid v2-document-layout">
        <Card title="書類情報">
          <b>重要事項調査報告書_サンプル.pdf</b>
          <p className="v2-warning">内容見本 / 実際の添付資料ではありません</p>
          <Select label="確認状況" options={["確認済み", "未確認", "未入手"]} />
          <Field label="確認日" value="2026 / 11 / 22" unit="年月日" />
          <Field label="メモ" value="管理費・修繕積立金を照合" />
          <Button primary>確認状況を保存</Button>
          <hr />
          <h3>書類を追加・差し替え</h3>
          <p>
            <Button>資料を選択</Button>
          </p>
          <p className="v2-muted">PDFなどの書類を追加する操作の表示例です。</p>
          <Button href="/v2/assessment">物件評価・書類へ戻る</Button>
        </Card>
        <Card title="重要事項調査報告書（サンプル）">
          <article
            className="v2-paper v2-source-paper"
            aria-label="架空の重要事項調査報告書"
          >
            <h2>管理に係る重要事項調査報告書</h2>
            <p className="v2-warning">
              <b>サンプル資料 / UI表示の検討用</b>
            </p>
            <hr />
            {[
              [
                "1 建物の概要",
                <>
                  物件名：中野レジデンス
                  <br />
                  構造：鉄筋コンクリート造・地上8階建
                  <br />
                  総戸数：48戸 / 建築年月：2008年3月
                </>,
              ],
              [
                "2 月額の費用",
                <>
                  管理費：6,000円 / 月<br />
                  修繕積立金：7,500円 / 月<br />
                  合計：13,500円 / 月
                </>,
              ],
              [
                "3 管理会社",
                <>
                  青葉プロパティ
                  <br />
                  管理委託条件は物件の契約・会社条件で別途確認。
                </>,
              ],
              [
                "4 確認しておく資料",
                <>
                  長期修繕計画・総会議事録は本資料と別に確認。
                  <br />
                  未確認の状態は「物件評価・書類」へ記録。
                </>,
              ],
            ].map(([title, body], i) => (
              <section key={i}>
                <h3>{title}</h3>
                <p className="v2-muted">{body}</p>
                <hr />
              </section>
            ))}
            <small>
              この内容は架空のサンプルです。実在の管理組合・不動産取引の資料ではありません。
            </small>
            <p className="v2-muted">1 / 1</p>
          </article>
        </Card>
      </div>
      <Footer />
    </>
  );
}
