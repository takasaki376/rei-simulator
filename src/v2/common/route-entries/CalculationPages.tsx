"use client";
import {PropertyResultBack} from "../navigation/PropertyResultBack";
import {PropertyResultTabs} from "../navigation/ResultTabs";
import {Income23Page} from "../../screens/23-income-details/Income23Page";
import { useEffect, useState } from "react";
import { Button, Card, Field, Heading, Note, Select, TextLink } from "../ui/components";
import {
  DataCard,
  Footer,
  PageIntro,
  Summary,
  YearFilter,
} from "../ui/PreviewParts";

import {ScheduleEditor,CommonScheduleReference,scheduleStates,type ScheduleState} from "../forms/ScheduleEditor";

const operatingRows = [
  ["管理組合の管理費", "6,000円", "72,000円", "現金支出・経費", "物件情報"],
  [
    "管理組合の修繕積立金",
    "7,500円",
    "90,000円",
    "現金支出・経費扱いは税務条件を確認",
    "物件情報",
  ],
  [
    "管理委託費",
    "4,750円",
    "57,000円",
    "現金支出・経費",
    "管理会社の回収家賃5%",
  ],
  [
    "固定資産税",
    "7,500円",
    "90,000円",
    "現金支出・経費",
    "年額90,000円を12分割",
  ],
  ["保険料", "1,000円", "12,000円", "現金支出・経費", "物件情報"],
  ["その他費用", "250円", "3,000円", "現金支出・内容別に確認", "物件情報"],
  [
    "合計",
    "27,000円",
    "324,000円",
    "ローン返済・内部積立を含まない",
    "全明細を集計",
  ],
];
export function IncomeDetailsPage(){return <Income23Page preview/>;}

export {ScenarioSettingsPage} from "../../screens/24-scenario-settings/ScenarioSettingsPage";

export function OperatingBasisPage() {
  return (
    <>
      <PropertyResultBack name="中野レジデンス"/><Heading
        title="毎月CF・運営費用の計算根拠"
        description="ローン返済・経費・内部積立を分けて、月々の手残りを確認します。"
      />
      <PropertyResultTabs active="operating-basis" preview/>
      <Summary
        items={[
          ["積立前の収支", "+13,000円", "95,000 − 27,000 − 55,000"],
          ["オーナーの内部積立", "5,000円", "管理組合への修繕積立金とは別"],
          ["積立後に使える金額", "+8,000円", "13,000 − 5,000 / 税効果除く"],
        ]}
      />
      <DataCard
        title="運営費用27,000円の内訳"
        headers={["費目", "月額平均", "年額", "現金・税務上の区分", "設定元"]}
        rows={operatingRows}
      />
      <DataCard
        title="運営費と分ける支払・資金確保"
        headers={["項目", "月額", "扱い", "計算への反映"]}
        rows={[
          [
            "ローン元金返済",
            "40,000円",
            "負債の減少・必要経費ではない",
            "CFから差し引く",
          ],
          ["支払利息", "15,000円", "現金支出・必要経費", "CF・PLへ反映"],
          [
            "オーナーのメンテ積立",
            "5,000円",
            "手元現金の使途・必要経費ではない",
            "積立後CFだけから差し引く",
          ],
          [
            "減価償却費",
            "60,000円",
            "現金支出を伴わない経費",
            "PL・税効果へ反映、CFからは引かない",
          ],
        ]}
      />
      <Footer />
    </>
  );
}

export {TaxEffects27Page as TaxEffectsPage} from "../../screens/27-tax-effects/TaxEffects27Page";

export {SaleBasis28Page as SaleBasisPage} from "../../screens/28-sale-basis/SaleBasis28Page";

export {DepreciationDesignPage as DepreciationPage,RenewalCostsDesignPage as RenewalCostsPage} from "../preview/CostDesignPages";


