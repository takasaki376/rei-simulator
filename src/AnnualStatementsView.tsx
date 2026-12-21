import {ClassifiedYearDetails} from './ClassifiedYearDetails';
import {MoneySummary} from './MoneySummary';
import {classifiedYearTotals} from './classifiedCashFlows';
import {emptyMoney,addMoney} from './moneyClassification';
import {displayedOperatingCosts} from './operatingCash';
import { StatementCopyButton } from "./StatementCopyButton";
import { PeriodSwitch } from "./PeriodSwitch";
import { MonthlySummaryTable } from "./MonthlySummaryTable";
import { monthlySummaryTsv } from "./periodSummary";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Property } from "./calculator";
import {
  annualStatements,
  annualCashFlows,
  taxEffectBreakdown,
  type AnnualProjectionRow,
  type ResidentCollection,
} from "./annualStatements";
import { annualProjectionTsv } from "./annualProjectionTsv";
import { AnnualSummaryTable } from "./AnnualSummaryTable";

const money = (n: number) => Math.round(n).toLocaleString("ja-JP");
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
const costNames = {
 managementIncreaseRisk:"管理費の上昇リスク（未確定）",reserveIncreaseRisk:"修繕積立金の上昇リスク（未確定）",
  repair: "メンテ費（オーナー負担・実費）",
  warranty: "設備故障の保証料",
  management: "管理費（管理組合）",
  reserve: "修繕積立金（管理組合）",
  agency: "管理委託費",
  accountant: "税理士費用（月割りの年合計）",
  tax: "固定資産税・都市計画税",
  insurance: "損害保険料（当年の期間按分額）",
  other: "その他の費用",
};
function AmountRow({
  label,
  value,
  total = false,
  signedValue = false,
  excelColumn,
}: {
  label: string;
  value: number;
  total?: boolean;
  signedValue?: boolean;
  excelColumn?: 2 | 3 | 4 | 5;
}) {
  return (
    <tr
      data-excel-column={excelColumn ?? (total ? 3 : 2)}
      className={total ? "statement-total" : ""}
    >
      <th scope="row">{label}</th>
      <td className={value < -0.000001 ? "negative-text" : ""}>
        {signedValue ? signed(value) : money(value)} 円
      </td>
    </tr>
  );
}
function TaxEffectSection({ row }: { row: AnnualProjectionRow }) {
  const effect = taxEffectBreakdown(row);
  return (
    <>
      <section className="statement-section statement-tax-effect">
        <h3>本業の税負担の増減（発生額・参考）</h3>
        <p className="fine-print">
          物件を持たない場合との差額です。税負担の増加は＋、軽減は−で表示します。下の２項目を縦に足すと合計に一致します。対象は当年所得の所得税等と翌年度住民税で、今年の現金の入出金とは異なります。
        </p>
        <table>
          <tbody>
            <AmountRow
              label="家賃・必要経費による税額の増減（減価償却なし）"
              value={effect.withoutDepreciation}
              signedValue
            />
            <AmountRow
              label={
                effect.depreciationEffect <= 0
                  ? "減価償却を計上することで減る税額"
                  : "減価償却を計上することで増える税額"
              }
              value={effect.depreciationEffect}
              signedValue
            />
            <AmountRow
              label="減価償却を含めた税額の増減（合計）"
              value={effect.withDepreciation}
              signedValue
              total
            />
          </tbody>
        </table>
        <details className="statement-tax-details">
          <summary>所得税・住民税の内訳と比較を見る</summary>
          <table>
            <tbody>
              <AmountRow
                label="減価償却費（非現金・必要経費）"
                value={-row.depreciation}
              />
              <AmountRow
                label="税務上の不動産所得（家賃−必要経費−利息−償却）"
                value={row.propertyIncome}
              />
              <AmountRow
                label="損益通算に用いる不動産所得（土地利息を調整）"
                value={row.taxableProperty}
              />
              <AmountRow
                label="所得税・復興特別所得税（物件なし）"
                value={row.beforeTax}
              />
              <AmountRow
                label="所得税・復興特別所得税（物件あり・減価償却を含む）"
                value={row.afterTax}
              />
              <AmountRow
                label="翌年度住民税・所得割（物件なし）"
                value={row.residentBefore}
              />
              <AmountRow
                label="翌年度住民税・所得割（物件あり・減価償却を含む）"
                value={row.residentAfter}
              />
              <AmountRow
                label="本業所得税の増減（発生額・参考）"
                value={row.incomeTaxIncrease}
                signedValue
              />
              <AmountRow
                label="本業住民税の増減（発生額・参考）"
                value={row.residentTaxIncrease}
                signedValue
              />
              <AmountRow
                label="所得税・住民税の増減合計（上の合計の内訳）"
                value={effect.withDepreciation}
                signedValue
                total
              />
            </tbody>
          </table>
          <p className="fine-print">
            この内訳は上の合計を説明する参考値で、追加の軽減額ではありません。計算結果の符号表示を揃えたもので、税額・CF・総損益へ新たに加算していません。
          </p>
        </details>
      </section>
      <section className="statement-section">
        <h3>譲渡所得税・今年の支払いと収支</h3>
        <table>
          <tbody>
            <AmountRow
              label="選択売却年の譲渡所得税（費用・発生額）"
              value={-row.saleTaxExpense}
            />
            <AmountRow
              label="今年の所得税等の支払い増減（譲渡分を含む・増加＋／軽減−）"
              value={row.incomeTaxPayment}
              signedValue
            />
            <AmountRow
              label="今年の住民税の支払い増減（普通徴収・譲渡分を含む・増加＋／軽減−）"
              value={row.residentTaxPayment}
              signedValue
            />
            <AmountRow
              label="年間収支（本業の税効果込み・参考）"
              value={row.afterTaxCashFlow}
              signedValue
              total
            />
            <AmountRow
              label="累計収支（本業の税効果込み・参考）（初期自己負担控除済み）"
              value={row.cumulativeAfterTax}
              signedValue
              total
            />
          </tbody>
        </table>
        <p className="fine-print">
          上の税負担の増減合計と、今年支払う税額は対象年が異なります。所得税等は翌年、住民税は普通徴収の支払年に反映します。売却後も売却前の所得分と譲渡所得税の精算が残る場合があります。年間・累計収支は支払年を反映した現金収支です。
        </p>
      </section>
    </>
  );
}
function StatementDialog({
  property,
  rows,
  index,
  onChange,
  onClose,
}: {
  property: Property;
  rows: AnnualProjectionRow[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = rows[index],
    statement = annualStatements(property, row);
  const [collection, setCollection] = useState<ResidentCollection>("ordinary");
  const [includePersonalTax, setIncludePersonalTax] = useState(false);
  const cash = annualCashFlows(property, rows, collection, includePersonalTax)[
    index
  ];
  useEffect(() => {
    const target = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    target?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      target?.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className="year-statement-dialog"
      aria-labelledby="year-statement-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="year-statement-header">
        <div>
          <span className="modal-eyebrow">YEARLY BS / PL / CF</span>
          <h2 id="year-statement-title">
            {row.calendarYear}年のBS／PL／CF <small>（{row.year}年目）</small>
          </h2>
          <p>{property.name || "名称未設定"}／指定した売却時期を反映</p>
        </div>
        <button
          type="button"
          className="statement-close"
          onClick={onClose}
          aria-label="BS／PL／CFを閉じる"
        >
          ×
        </button>
      </div>
      <nav className="statement-year-nav" aria-label="表示する年">
        <button
          type="button"
          className="outline-button"
          disabled={index === 0}
          onClick={() => onChange(index - 1)}
          aria-label="前年を表示"
        >
          ← 前年
        </button>
        <strong>{row.calendarYear}年１月～12月</strong>
        <button
          type="button"
          className="outline-button"
          disabled={index === rows.length - 1}
          onClick={() => onChange(index + 1)}
          aria-label="翌年を表示"
        >
          翌年 →
        </button>
      </nav>
      <ClassifiedYearDetails property={property} rows={rows} year={row.calendarYear}/><StatementCopyButton
        getRoot={() => dialog.current}
        revision={`${row.calendarYear}-${collection}-${includePersonalTax}`}
      />
      <div className="statement-assumptions">
        <span>
          金利 {row.rateMin.toFixed(2)}～{row.rateMax.toFixed(2)}%
        </span>
        <span>月額家賃 {money(row.rent)}円</span>
        <span>空室率 {property.vacancy}%</span>
      </div>
      <section className="statement-section">
        <h3>BS：年末の資産・負債</h3>
        <div className="statement-bs-grid">
          <table>
            <caption>資産</caption>
            <tbody>
              <AmountRow
                label="物件価値（保有中は購入価格・売却後０円）"
                value={statement.propertyValue}
              />
              <AmountRow
                label="預金（メンテ積立への振替後）"
                value={statement.deposits}
              />
              <AmountRow
                label="メンテ積立金（オーナー資金）"
                value={statement.repairFundBalance}
              />
              <AmountRow label="資産合計" value={statement.assets} total />
            </tbody>
          </table>
          <table>
            <caption>負債・純資産</caption>
            <tbody>
              <AmountRow label="ローン残債" value={statement.liabilities} />
              <AmountRow label="純資産（資産−負債）" value={statement.equity} />
              <AmountRow
                label="負債・純資産合計"
                value={statement.liabilities + statement.equity}
                total
              />
            </tbody>
          </table>
        </div>
        <p className="fine-print">
          預金は購入直後０円から保有中の収支と売却手取りを累積し、譲渡所得税の支払いを控除した額からメンテ積立金への累計振替を差し引き、売却時の積立戻しを加えた額です。積立への振替では預金と積立金の合計は変わりません。メンテ実施時はメンテ積立金から支払い、資産合計と純資産が減ります。本業の税効果は含みません。マイナスは累計の持ち出し額を表し、実際の口座残高ではありません。物件価値は保有中は購入価格、売却後は０円とし、純資産を差額で表示する試算BSです。
        </p>
      </section>
      {property.repairEvents?.length ||
      Object.values(property.repairUnits ?? {}).some((n) => n > 0) ? (
        <section className="statement-section">
          <h3>メンテ計画のメンテ積立と取崩し</h3>
          <table>
            <tbody>
              <AmountRow
                label="今年の積立（預金からの内部振替）"
                value={row.repairFund.contribution}
              />
              <AmountRow
                label="今年のメンテ費の支払い（積立金から）"
                value={-row.repairFund.paid}
              />
              <AmountRow
                label="売却に伴う預金への積立戻し"
                value={row.repairFund.released}
              />
              <AmountRow
                label="年末のメンテ積立金"
                value={statement.repairFundBalance}
                total
              />
            </tbody>
          </table>
          <p className="fine-print">
            積立振替は費用に含めません。メンテ実費はBSの積立から支払い、不足分だけCFから追加控除します。PLは実費全額を計上します。預金がマイナスなら、積立原資の不足を表します。
          </p>
        </section>
      ) : null}
      <section className="statement-section">
        <h3>PL：この年の不動産所得・必要経費（確定申告の考え方）</h3>
        <p className="fine-print">
          家賃収入から、その年の必要経費・借入金利息・建物の減価償却費を控除します。ローン元金・売却時の残債返済は経費に含めず、実際のお金の動きは下のCFで確認できます。売却取引と譲渡所得税は賃貸のPLとは分けて表示します。
        </p>
        <table className="statement-pl">
          <tbody>
            <AmountRow label="満室時の年間家賃" value={statement.grossRent} />
            <AmountRow
              label="空室リスク（予測上の控除）"
              value={-statement.vacancyLoss}
            />
            <AmountRow
              label="更新料収入（オーナー受取分）"
              value={statement.renewalIncome}
            />
            <AmountRow
              excelColumn={4}
              label={
                statement.renewalIncome
                  ? "年間賃貸収入（家賃・更新料、空室リスク控除後）"
                  : "年間家賃収入（空室リスク控除後）"
              }
              value={row.income}
              total
            />
            {(Object.keys(costNames) as Array<keyof typeof costNames>).map(
              (key) => (
                <AmountRow
                  key={key}
                  label={
                    key === "other" && property.otherCostDescription
                      ? `${costNames[key]}（${property.otherCostDescription}）`
                      : costNames[key]
                  }
                  value={-displayedOperatingCosts(statement.plCosts,row.managementIncreaseRisk,row.reserveIncreaseRisk)[key]}
                />
              ),
            )}
            <AmountRow
              label="運営費の必要経費（小計）"
              value={-statement.plOperatingCosts}
              total
            />
            <AmountRow
              excelColumn={3}
              label="借入金利子（ローン利息）"
              value={-statement.interest}
            />
            <AmountRow
              excelColumn={3}
              label="減価償却費（建物）"
              value={-statement.depreciation}
            />
            <AmountRow
              excelColumn={3}
              label="不動産取得税（初年度の必要経費）"
              value={-statement.acquisitionTaxExpense}
            />
            <AmountRow
              excelColumn={4}
              label="必要経費合計（利息・減価償却費を含む）"
              value={-statement.plExpenses}
              total
            />
            <AmountRow
              excelColumn={5}
              label="不動産所得（家賃収入−必要経費・青色申告特別控除前）"
              value={statement.plIncome}
              signedValue
              total
            />
          </tbody>
        </table>
        <p className="fine-print">
          修繕積立金は①の必要経費算入設定に従い、対象外なら０円です。保険料は５年分の一括支払額ではなく当年の保有期間相当額を計上します。不動産取得税は既存の購入時支払いの前提に合わせ初年度に計上し、所得税・住民税の試算にも反映します。購入諸費用の一括入力分は費用区分が未設定のためPL・所得税試算に含めません。②のメンテ積立は経費対象外で、共通メンテ対象の故障時自己負担・保証料は経費に含めます。旧メンテ予定も実費全額をPLへ計上します。
        </p>
        <a
          href="https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2025/pdf/019.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          国税庁：不動産所得の必要経費の記載例
        </a>
      </section>
      <TaxEffectSection row={row} />
      <section className="statement-section">
        <h3>初期自己負担と回収状況</h3>
        <table>
          <tbody>
            <AmountRow
              label="初期自己負担（頭金・自己負担する購入諸費用・不動産取得税）"
              value={statement.initialCash}
            />
            <AmountRow
              label="運営・売却の累計収支（メンテ計画の資金移動を除く）"
              value={statement.cashBeforeRepairPlans}
              signedValue
            />
            <AmountRow
              label="初期自己負担を差し引いた累計収支"
              value={statement.cumulativeAfterInitial}
              signedValue
              total
            />
          </tbody>
        </table>
        <p className="fine-print">
          初期自己負担は購入時に外部から支出したものとして、BSの預金からは再控除せず、上の回収状況で差し引いています。売却収入を含みます。発生頻度が未設定の退去・募集費用は含みません。税金・減価償却は別の税計算欄で表示します。
        </p>
      </section>
      <section className="statement-section">
        <h3>CF：支払・入金年で見る現金の動き</h3>
        <label className="check-label">
          <input
            type="checkbox"
            checked={includePersonalTax}
            onChange={(e) => setIncludePersonalTax(e.target.checked)}
          />
          本業の税効果（所得税・住民税）も含める
        </label>
        <p className="fine-print">
          譲渡所得税は常に不動産投資の費用に含めます。本業の税効果は初期表示では除外しています。
        </p>
        <label className="field">
          <span>CFの住民税の支払い方法（このポップアップ内の試算）</span>
          <select
            value={collection}
            onChange={(e) =>
              setCollection(e.target.value as ResidentCollection)
            }
          >
            <option value="ordinary">普通徴収：６・８・10月と翌年１月</option>
            <option value="salary">給与天引き：６月～翌年５月</option>
          </select>
        </label>
        <p className="fine-print">
          指定した売却月までの保有収支と、売却・納税による入出金です。＋は入金・税負担軽減、−は支出・税負担増加です。減価償却費は非現金のためCFから控除しません。償却による税額の変化は、翌年の納付・還付額に反映します。
        </p>
        <table className="statement-pl">
          <tbody>
            <AmountRow
              label="家賃収入（満額）"
              value={cash.grossRent}
            /><AmountRow label="更新料収入（オーナー受取分）" value={cash.renewalIncome}/><AmountRow label="空室リスク（予測上の控除）" value={-cash.vacancyLoss}/>
            <AmountRow
              label="運営費の支払い（保険・固定資産税を除く）"
              value={
                -(
                  cash.operatingPayments - cash.managementIncreaseRisk - cash.reserveIncreaseRisk -
                  cash.repairPaid -
                  cash.insurancePayment -
                  cash.propertyTaxPayment
                )
              }
            />
            <AmountRow label="内部メンテ積立（BSへ振替）" value={-cash.repairContribution}/>
            <AmountRow label="メンテ積立不足分の追加支払" value={-cash.repairShortfall}/>
            <AmountRow label="売却時の積立残高戻し" value={cash.repairReleased}/>
            <AmountRow
              label="固定資産税・都市計画税の支払い（年４回）"
              value={-cash.propertyTaxPayment}
            />
            <AmountRow label="管理費の上昇リスク（未確定）" value={-cash.managementIncreaseRisk}/><AmountRow label="修繕積立金の上昇リスク（未確定）" value={-cash.reserveIncreaseRisk}/>
            <AmountRow
              label="火災・地震保険の支払い"
              value={-cash.insurancePayment}
            />
            <AmountRow
              label="ローン利息の支払い"
              value={-cash.interestPayment}
            />
            <AmountRow
              label={`${row.calendarYear - 1}年所得分の所得税等の精算（譲渡分を含む・追加納付−／還付＋）`}
              value={-cash.incomeTaxPayment}
              signedValue
            />
            <AmountRow
              label={`${row.calendarYear - 1}年所得分の住民税（譲渡分を含む・今年支払う分）`}
              value={-cash.previousResidentPayment}
              signedValue
            />
            <AmountRow
              label={`${row.calendarYear - 2}年所得分の住民税（譲渡分を含む・今年に繰り越された分）`}
              value={-cash.olderResidentPayment}
              signedValue
            />
            <AmountRow
              label="今年の住民税の支払い増減（内訳の小計・増加−／軽減＋）"
              value={-cash.residentTaxPayment}
              signedValue
              total
            />
            <AmountRow
              label="営業CF（家賃−運営費−利息−税金精算）"
              value={cash.operatingCash}
              signedValue
              total
            />
            <AmountRow
              label="ローン元金の支払い（財務CF）"
              value={-cash.principalPayment}
            />
            <AmountRow
              label="保有中の年間CF（購入時の自己負担を除く）"
              value={cash.holdingCashFlow}
              signedValue
              total
            />
            <AmountRow
              label="購入時の自己負担（初年のみ：頭金・自己負担する購入諸費用・不動産取得税）"
              value={-cash.acquisitionPayment}
            />
            <AmountRow label="売却代金の入金" value={row.saleIncome} />
            <AmountRow label="売却諸費用の支払い" value={-row.saleExpenses} />
            <AmountRow
              label="売却時の残債一括返済"
              value={-row.saleRepayment}
            />
            <AmountRow
              label="この年の現金増減（購入・売却を含む）"
              value={cash.netCashFlow}
              signedValue
              total
            />
            <AmountRow
              label="累計現金増減（購入時自己負担を含む）"
              value={cash.cumulative}
              signedValue
              total
            />
          </tbody>
        </table>
        <p className="fine-print">
          所得税は翌年の確定申告で追加納付・還付、住民税は普通徴収なら翌年６・８・10月と翌々年１月に各４分の１、給与天引きなら翌年６月～翌々年５月に各12分の１ずつ反映します。給与等の税金全額ではなく、物件を持たない場合との差額を表示します。試算開始前の物件の税金精算は不明のため０円です。実際の住民税の端数処理・自治体ごとの納期差、所得税の予定納税等は未反映です。保険は月額換算の60か月分を試算初年と５年ごとの１月に一括で支払います。毎月の積立はCFに再計上しません。購入時自己負担も試算初年に計上します。固定資産税等は１月の保有に対する年額を５月・６月・12月・翌年３月に支払います。６月・12月・翌年３月は年額÷４を100円未満切捨て、５月は年額との差額です。売却後も未払分を支払い、日割り精算は見込みません。
        </p>
        <p className="fine-print">
          売却取引は売却年に１回計上し、譲渡所得税は所得税分を翌年、住民税分を選択した徴収方法の支払年に計上します。年次一覧・グラフの住民税は普通徴収です。このCFで給与天引きを選ぶと支払年の配分が変わります。内部メンテ積立はCFから控除してBSへ積み上げます。実費は積立から支払い、不足分だけCFへ追加計上します。保証料は実支払月に計上し、本業の税効果は選択した場合だけ加えます。CFは購入時自己負担も控除します。本業の税効果を選ぶと、その分も差が出ます。保険の中途解約返戻金は含みません。
        </p>
        <p className="fine-print">
          {row.calendarYear + 1}年の入出金見込額：所得税等{" "}
          {signed(-cash.nextIncomeTaxPayment)} 円／住民税{" "}
          {signed(-cash.nextResidentTaxPayment)}{" "}
          円（＋は還付・負担軽減、−は支払増加）。さらに{row.calendarYear + 2}
          年に繰り越す今年所得分の住民税 {signed(-cash.laterResidentTaxPayment)}{" "}
          円。翌年３月に支払う固定資産税の未払分は{" "}
          {money(cash.nextPropertyTaxPayment)}{" "}
          円です。試算最終年より後の税負担もこの欄で確認できます。
        </p>
        <a
          href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1000.htm"
          target="_blank"
          rel="noopener noreferrer"
        >
          国税庁：所得税のしくみ
        </a>{" "}
        ／{" "}
        <a
          href="https://www.tax.metro.tokyo.lg.jp/kazei/life/kojin_ju"
          target="_blank"
          rel="noopener noreferrer"
        >
          東京都：個人住民税
        </a>
      </section>
      <div className="statement-footer">
        <button className="primary-button" onClick={onClose}>
          閉じる
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
export function AnnualStatements({
  property,
  rows,
  birthYear,
}: {
  property: Property;
  rows: AnnualProjectionRow[];
  birthYear?: number;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [period, setPeriod] = useState<"year" | "month">("year");
  const [copyStatus, setCopyStatus] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const [copying, setCopying] = useState(false);
  const copy = async () => {
    const text =
      period === "year"
        ? annualProjectionTsv(rows, property)
        : monthlySummaryTsv(property, rows);
    setCopying(true);
    setCopyStatus("");
    setManualCopy("");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(
        `${period === "year" ? rows.length : rows.reduce((n, r) => n + r.months.length, 0)}件の${period === "year" ? "年次" : "月次"}データをコピーしました。Excelに貼り付けできます。`,
      );
    } catch {
      setManualCopy(text);
      setCopyStatus(
        "自動コピーできませんでした。下の選択済みテキストをCtrl+C（Macは⌘C）でコピーしてください。",
      );
    } finally {
      setCopying(false);
    }
  };
  return (
    <section className="annual-statements"><MoneySummary value={[...classifiedYearTotals(property,rows).values()].reduce((n,v)=>addMoney(n,v),emptyMoney())} title="全期間の収支の３区分"/>
      <div className="annual-copy-heading">
        <h3>{period === "year" ? "１年" : "１か月"}ごとの資産・収支一覧</h3>
        <PeriodSwitch
          label="資産・収支一覧の表示単位"
          value={period}
          onChange={(v) => {
            setPeriod(v);
            setCopyStatus("");
            setManualCopy("");
          }}
        />
        <button
          type="button"
          className="outline-button"
          onClick={copy}
          disabled={copying || rows.length === 0}
        >
          {copying ? "コピー中…" : "Excel用にコピー"}
        </button>
      </div>
      <p className="fine-print">
        見出し付き・タブ区切りでコピーします。数値のカンマ・単位は除き、金利の最小・最大は別列、償却年数の未判定は空欄になります。
      </p>
      <p role="status" aria-live="polite" className="annual-copy-status">
        {copyStatus}
      </p>
      {manualCopy && (
        <textarea
          className="annual-copy-fallback"
          aria-label="Excel貼り付け用の年次データ"
          readOnly
          value={manualCopy}
          ref={(element) => {
            element?.select();
          }}
          rows={6}
        />
      )}
      <p className="fine-print">
        資産合計はBSと同じ、物件価値・預金・メンテ積立金の合計です。年間・累計収支は不動産投資の現金収支で、譲渡所得税の支払いを含み、本業の税効果は含みません。累計は初期自己負担を控除済みです。売却手取りは売却代金から諸費用と残債を精算した金額で、譲渡所得税は支払年の収支に反映します。本業の所得税等・住民税の増減は支払年ベースで、増加は＋、軽減は−です。税額増減の累計はこの２つの増減だけを合算し、家賃収支・初期費用・譲渡所得税は含みません。売却後も売却前の所得に対する税額精算は表示します。月単位の資産・残債は月末、収支・税額はその月の入出金です。Excel用コピーも選択中の単位に合わせます。「BS／PL」は該当年の内訳です。
      </p>
      {period === "year" ? (
        <AnnualSummaryTable
          property={property}
          rows={rows}
          birthYear={birthYear}
          onOpen={setSelectedIndex}
        />
      ) : (
        <MonthlySummaryTable
          property={property}
          rows={rows}
          onOpen={setSelectedIndex}
        />
      )}
      {selectedIndex !== null && rows.length > 0 && (
        <StatementDialog
          property={property}
          rows={rows}
          index={Math.min(selectedIndex, rows.length - 1)}
          onChange={setSelectedIndex}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </section>
  );
}
