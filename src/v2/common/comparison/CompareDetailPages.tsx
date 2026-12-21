"use client";
import {ComparisonDetailFrame} from "./ComparisonDetailFrame";
import { useState } from "react";
import { Button, Card, Field, Note, Select, TextLink } from "../ui/components";
import {
  Check,
  CompareNav,
  DataCard,
  Footer,
  PageIntro,
  sampleNames,
} from "../ui/PreviewParts";

const identity = sampleNames.map((n, i) => (
  <b key={n}>
    {n}
    <br />
    {i === 2 ? "北辰アセット" : "青葉プロパティ"}
  </b>
));
export function CompareCashflowPage() {
  return (
    <ComparisonDetailFrame active="cashflow" description="同じ10年後売却の条件で、手残りと出口の利益を比較します。" preview>
      <DataCard noteInsideScroll
        title="収支と売却条件"
        headers={[
          "物件名・委託先",
          "積立後CF / 月",
          "初期自己負担",
          "売却年月",
          "想定売却価格",
          "売却手取り",
          "総損益",
        ]}
        rows={[
          [
            identity[0],
            "+8,000円",
            "440万円",
            "2036/12",
            "2,350万円",
            "580万円",
            "+236万円",
          ],
          [
            identity[1],
            "−4,000円",
            "540万円",
            "2036/12",
            "2,850万円",
            "672万円",
            "+84万円",
          ],
          [
            identity[2],
            "+54,000円",
            "1,160万円",
            "2036/12",
            "6,200万円",
            "1,780万円",
            "+1,268万円",
          ],
        ]}
        note="見出しと物件名列を固定。総損益＝売却手取り＋積立後累計CF−初期自己負担。運用中の税効果は含めていません。"
      />
      <Note warning>
        <b>三軒茶屋ハイツは毎月4,000円の持ち出し</b>
        <p>
          売却時に利益があっても、運用中の現金支出は必要です。初期自己負担と合わせ、拠出可能額を確認してください。
        </p>
      </Note>
      <DataCard noteInsideScroll
        title="累計CFとの照合"
        headers={[
          "物件名",
          "10年累計CF",
          "売却手取り",
          "初期自己負担",
          "総損益",
        ]}
        rows={[
          [sampleNames[0], "+96万円", "580万円", "−440万円", "+236万円"],
          [sampleNames[1], "−48万円", "672万円", "−540万円", "+84万円"],
          [sampleNames[2], "+648万円", "1,780万円", "−1,160万円", "+1,268万円"],
        ]}
      />
      <div className="v2-actions">
        <Button primary href="/v2/purchase-plan">
          選択した3件を購入計画へ追加
        </Button>
        <Button href="/v2/export">出力・コピー</Button>
      </div>
      <p className="v2-comparison-footer">3件のサンプル物件 / 委託先名順・同じ委託先内は登録順。</p>
    </ComparisonDetailFrame>
  );
}

export function CompareFinancingPage() {
  return (
    <ComparisonDetailFrame active="financing" description="融資の違いと、書類・修繕リスクをまとめて確認します。" preview>
      <DataCard noteInsideScroll
        title="融資条件と評価"
        headers={[
          "物件名",
          "管理会社",
          "借入額",
          "金利・期間",
          "評価",
          "確認書類",
          "主な懸念",
        ]}
        rows={sampleNames.map((n, i) => [
          <TextLink key={n} href="/v2/finance-conditions">
            {n}
          </TextLink>,
          i === 2 ? "北辰アセット" : "青葉プロパティ",
          ["2,120万円", "2,600万円", "6,000万円"][i],
          <span key={n+"period"}>{["0.85%","1.20%","1.70%"][i]}<br/>{["37年6か月","35年","20年"][i]}</span>,
          i === 1 ? "要再検討" : "検討継続",
          <TextLink key={n + "docs"} href="/v2/assessment">
            {i === 1 ? "3 / 6" : "4 / 6"}
          </TextLink>,
          ["長期修繕計画を確認", "毎月CFが赤字", "外壁・屋根の修繕費"][i],
        ])}
        note="融資は表示用の検討条件。物件名から条件入力へ、確認書類から評価・書類へ移動する設計です。"
      />
      <DataCard noteInsideScroll
        title="設備・入居条件の確認"
        headers={["物件名", "設備の想定", "入居条件", "次に確認すること"]}
        rows={sampleNames.map((n, i) => [
          n,
          i === 2 ? "共用部設備・各戸給湯器" : "エアコン1・給湯器1",
          ["単身・ペット不可", "単身", "ファミリー含む"][i],
          [
            "保証終了日と長期修繕計画",
            "管理費増額・空室リスク",
            "修繕履歴・入居率",
          ][i],
        ])}
      />
      <div className="v2-actions">
        <Button href="/v2/assessment">中野の評価・書類を確認</Button>
        <Button href="/v2/finance-conditions">中野の融資条件を編集</Button>
      </div>
      <p className="v2-comparison-footer">3件のサンプル物件 / 委託先名順・同じ委託先内は登録順。</p>
    </ComparisonDetailFrame>
  );
}

const columnGroups = [
  [
    "主要指標",
    ["物件名・選択（固定）", "価格", "家賃", "表面利回り", "実質利回り"],
  ],
  [
    "収支・売却",
    ["毎月CF", "初期自己負担", "売却年月", "想定売却価格", "総損益"],
  ],
  [
    "融資・評価",
    ["借入額・金利", "返済期間", "評価", "書類確認状況", "設備・懸念事項"],
  ],
] as const;
export function PropertySearchPage() {
  const [reset, setReset] = useState(0);
  return (
    <>
      <PageIntro
        title="物件の検索・表示列"
        description="比較目的に合わせて列を選びます。必須の物件名と選択欄は常に表示します。"
        back="/v2/compare"
        backLabel="登録物件へ戻る"
      />
      <Card title="物件を絞り込む">
        <div className="v2-grid two" key={reset}>
          <Field label="物件名・駅名" value="中野" />
          <Select
            label="管理会社"
            options={["すべて", "青葉プロパティ", "北辰アセット"]}
          />
          <Select
            label="物件種別"
            options={["すべて", "区分マンション", "一棟アパート"]}
          />
          <Select
            label="月次CF"
            options={["すべて（黒字 / 赤字）", "黒字", "赤字"]}
          />
        </div>
      </Card>
      <Card title="表示する列を選択">
        <div className="v2-grid three" key={"checks" + reset}>
          {columnGroups.map(([name, cols], i) => (
            <div key={name}>
              <h3 className="v2-positive">{name}</h3>
              {cols.map((c, j) => (
                <Check key={c} checked={i < 2} disabled={i === 0 && j === 0}>
                  {c}
                </Check>
              ))}
            </div>
          ))}
        </div>
      </Card>
      <Note>
        <b>スクロールしても比較の基準は残します</b>
        <p>
          列が多い場合は表の領域内だけ横スクロール。見出し行と物件名列を固定し、横スクロールの操作領域は画面内に置きます。
        </p>
      </Note>
      <div className="v2-actions">
        <Button onClick={() => setReset(reset + 1)}>標準の列に戻す</Button>
        <Button primary>検索・表示列を適用</Button>
      </div>
      <Footer />
    </>
  );
}

export {PropertyActions39Preview as PropertyActionsPage} from "../../screens/39-property-actions/PropertyActions39Page";

