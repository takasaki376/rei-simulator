import {loanPeriod} from "./loanPeriod";
import type {Property} from "./calculator";
import { useEffect, useState, type CSSProperties } from "react";
import type { CompanyFinance } from "./management";

function FinanceNumber({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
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
            const v = e.target.valueAsNumber;
            if (
              Number.isFinite(v) &&
              v >= min &&
              v <= max &&
              (step < 1 || Number.isInteger(v))
            )
              onChange(v);
          }}
          onBlur={() => setDraft(String(value))}
        />
        <em>{unit}</em>
      </div>
    </label>
  );
}
export function CompanyFinanceEditor({
  finance,
  price,
  property,
  referenceYear=2026,
  onChange,
}: {
  finance: CompanyFinance;
  price: number;
  property:Property;
  referenceYear?:number;
  onChange: (patch: Partial<CompanyFinance>) => void;
}) {
  const period=loanPeriod(property,finance,referenceYear);
  const shown={...finance,years:period.years};
  const change=(key:"down"|"rate"|"years",v:number)=>onChange({[key]:key==='down'?Math.min(price*.25,Math.round(v*10000)/10000):v,...(key==="years"?{yearsMode:"manual" as const}:{})});
  const controls = [
    {
      key: "down",
      label: "自己資金（頭金）",
      min: 0,
      max: price * 0.25,
      step: 0.01,
      unit: "万円",
    },
    { key: "rate", label: "借入金利", min: 0, max: 10, step: 0.05, unit: "%" },
    { key: "years", label: "返済期間", min: 1, max: 40, step: 1, unit: "年" },
  ] as const;
  return (
    <div className="company-finance">
      <h3>この会社から紹介される銀行・ローン・空室率</h3>
      <label className="check-label"><input type="checkbox" checked={finance.financeClosing??false} onChange={e=>onChange({financeClosing:e.target.checked})}/>購入諸費用をローンに組み込む</label>
      <p className="fine-print">①で入力した購入諸費用の全額を借入金額に加え、購入時の自己負担から除きます。不動産取得税は自己資金で支払います。この設定は同じ委託先のローン条件として共有します。</p>
      <p className="fine-print">頭金の入力上限は選択中の物件価格の25％（{(price*.25).toLocaleString('ja-JP')}万円）です。</p>
      {finance.down>price*.25&&<p className="deduction-notice">登録済みの頭金が、この物件の入力上限を超えています。会社共通の設定を自動変更しないため、変更する場合は頭金を入力し直してください。</p>}
      <label className="field">
        <span>紹介銀行名・融資プラン</span>
        <input
          value={finance.bankName ?? ""}
          maxLength={200}
          placeholder="例：○○銀行 投資用ローンプラン"
          onChange={(e) => onChange({ bankName: e.target.value })}
        />
      </label>
      <label className="field"><span>返済期間の初期値</span><select value={period.auto?"depreciation":"manual"} onChange={e=>onChange({yearsMode:e.target.value as CompanyFinance["yearsMode"],years:period.years})}><option value="depreciation">残り償却期間から自動設定（最長40年）</option><option value="manual">手動で指定（最長40年）</option></select></label><p className="fine-print">{period.remaining===null?"償却期間が未判定のため、初期値は35年です。①で構造・建築年を登録してください。":period.remaining===0?"償却残期間は０年です。返済期間の下限は１年のため１年を初期値とします。":`残り償却期間は${period.remaining}年です。自動設定では${Math.min(40,period.remaining)}年になります。`} スライダー・数値入力で変更すると手動設定になります。</p>
      <div className="company-finance-grid">
        {controls.map((c) => (
          <div className="slider-group" key={c.key}>
            <FinanceNumber
              label={c.label}
              value={shown[c.key]}
              min={c.min}
              max={c.key==='rate'?20:c.max}
              step={c.step}
              unit={c.unit}
              onChange={(v) => change(c.key,v)}
            />
            <input
              aria-label={`${c.label}のスライダー`}
              type="range"
              min={c.min}
              max={c.max}
              step={c.key==='down'?'any':c.step}
              value={Math.min(c.max,Math.max(c.min,shown[c.key]))}
              onChange={(e) => change(c.key,Number(e.target.value))}
              style={
                {
                  "--progress": `${((Math.min(c.max,Math.max(c.min,shown[c.key])) - c.min) / (c.max - c.min)) * 100}%`,
                } as CSSProperties
              }
            />
            <div className="finance-slider-ticks" aria-hidden="true">
              {(c.key==='down'?Array.from({length:6},(_,i)=>c.max*i/5):c.key==='rate'?[0,2,4,6,8,10]:[5,10,15,20,25,30,35,40]).map(value=><i key={value} style={{left:`${((value-c.min)/(c.max-c.min))*100}%`}}/>)}
            </div>
            <div className="range-ends">
              <span>
                {c.min}
                {c.unit}
              </span>
              <span>
                {c.max.toLocaleString("ja-JP")}
                {c.unit}
              </span>
            </div>
          </div>
        ))}
      </div>
      <FinanceNumber
        label="空室率（会社から聞いた実績・想定）"
        value={finance.vacancy}
        min={0}
        max={100}
        step={0.1}
        unit="%"
        onChange={(v) => onChange({ vacancy: v })}
      />
      <p className="fine-print">
        頭金・金利・空室率と期間の設定方式は、この会社を選択した物件で共有します。自動の返済期間は各物件の償却残期間から求めます。頭金が物件価格を超える場合は、計算上の頭金を物件価格までとします。銀行名は参考情報として保存します。
      </p>
    </div>
  );
}


