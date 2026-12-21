import { useEffect, useState } from "react";
import type { Property } from "./calculator";
import {
  changeInsurancePeriod,
  insuranceMonthly,
  propertyTaxInstallments,
  type InsuranceBilling,
} from "./periodCosts";

function Amount({
  label,
  value,
  unit,
  onChange,
  min = 0,
  max = 1000000000,
  step = "any",
}: {
  label: string;
  value: number;
  unit: string;
  min?: number;
  max?: number;
  step?: string;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = e.target.valueAsNumber;
            if (
              Number.isFinite(n) &&
              n >= min &&
              n <= max &&
              (step !== "1" || Number.isInteger(n))
            )
              onChange(n);
          }}
          onBlur={() => setDraft(String(value))}
        />
        <em>{unit}</em>
      </div>
    </label>
  );
}
const yen = (n: number) =>
  n.toLocaleString("ja-JP", { maximumFractionDigits: 2 });
export function PeriodicExpenses({
  property,
  monthlyTax,
  monthlyInsurance,
  onChange,
}: {
  property: Property;
  monthlyTax: number;
  monthlyInsurance: number;
  onChange: (k: keyof Property, v: Property[keyof Property]) => void;
}) {
  const taxPayments=propertyTaxInstallments(property.propertyTaxAnnual??monthlyTax*12);
  const billing: InsuranceBilling = property.insuranceBilling ?? {
    period: "month",
    amount: monthlyInsurance,
    years: 5,
  };
  return (
    <div className="periodic-expenses">
      <div className="periodic-expense">
        <Amount
          label="固定資産税・都市計画税（年額）"
          value={property.propertyTaxAnnual ?? monthlyTax * 12}
          unit="円／年"
          onChange={(v) => onChange("propertyTaxAnnual", v)}
        />
        <div className="monthly-equivalent">
          月額換算：<strong>{yen(monthlyTax)} 円／月</strong>
        </div>
        <button
          className="text-link"
          onClick={() => {
            onChange("propertyTaxAnnual", undefined);
            const costs = { ...property.costs };
            delete costs.tax;
            onChange("costs", costs);
          }}
        >
          固定資産税を概算値に戻す
        </button>
        <p className="fine-print">支払予定：５月 {yen(taxPayments.may)}円、６月・12月・翌年３月は各 {yen(taxPayments.june)}円。後の３回は年額÷４の100円未満切捨て、５月で端数を調整します。</p>
      </div>
      <div className="periodic-expense">
        <div className="form-grid">
          <label className="field">
            <span>火災・地震保険の入力単位</span>
            <select
              value={billing.period}
              onChange={(e) =>
                onChange(
                  "insuranceBilling",
                  changeInsurancePeriod(
                    billing,
                    e.target.value as InsuranceBilling["period"],
                  ),
                )
              }
            >
              <option value="month">月額</option>
              <option value="year">年額</option>
              <option value="multiYear">複数年の総額</option>
            </select>
          </label>
          <Amount
            label={
              billing.period === "month"
                ? "保険料（月額）"
                : billing.period === "year"
                  ? "保険料（年額）"
                  : "保険料（複数年の総額）"
            }
            value={billing.amount}
            unit={
              billing.period === "month"
                ? "円／月"
                : billing.period === "year"
                  ? "円／年"
                  : "円／総額"
            }
            onChange={(v) =>
              onChange("insuranceBilling", { ...billing, amount: v })
            }
          />
          {billing.period === "multiYear" && (
            <Amount
              label="保険料の対象年数"
              value={billing.years}
              unit="年分"
              min={1}
              max={100}
              step="1"
              onChange={(v) =>
                onChange("insuranceBilling", { ...billing, years: v })
              }
            />
          )}
        </div>
        <div className="monthly-equivalent">
          月額換算：<strong>{yen(insuranceMonthly(billing))} 円／月</strong>
        </div>
        <button
          className="text-link"
          onClick={() => {
            onChange("insuranceBilling", undefined);
            const costs = { ...property.costs };
            delete costs.insurance;
            onChange("costs", costs);
          }}
        >
          保険料を概算値に戻す
        </button>
        <p className="fine-print">
          単位の切り替え時は月額換算が変わらないよう総額を換算します。複数年の対象年数を変更した場合は、入力総額をその期間で割り直します。
        </p>
      </div>
      <p className="fine-print">
        月額換算と毎月の積立額には、固定資産税は年額÷12、保険料は月額／年額÷12／総額÷（対象年数×12）を使います。CFでは固定資産税を５月・６月・12月・翌年３月、保険を試算開始時と５年ごとの１月に月額換算×60か月分まとめて支払います。固定資産税は１月時点の保有分を対象とし、売却後もその年度の未払分を指定月に支払います。入力単位・対象年数は金額換算用で、支払間隔は５年です。売却後の支払い・保険の返戻金・固定資産税の売主買主間の精算は見込みません。
      </p>
    </div>
  );
}
