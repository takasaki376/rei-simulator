import {loanPrincipal} from './calculator';
import {CompanyEquipmentWarrantyEditor} from './CompanyEquipmentWarrantyEditor';
import {CompanyFinanceEditor} from "./CompanyFinanceEditor";
import {payment} from "./calculator";
import { useEffect, useState } from "react";
import {
  companyFeeFields,
  companyMonthlyFee,
  newManagementCompany,
  type ManagementCompany,
} from "./management";
import {
  selectedManagementCompany,
  setPropertyManagementCompany,
  type Portfolio,
} from "./portfolio";
import type { Property } from "./calculator";

function MoneyInput({
  label,
  value,
  unit,
  onChange,
  max = 100000000,
}: {
  label: string;
  value: number;
  unit: string;
  max?: number;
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
          min={0}
          max={max}
          step="any"
          value={draft}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = e.target.valueAsNumber;
            if (Number.isFinite(v) && v >= 0 && v <= max) onChange(v);
          }}
          onBlur={() => setDraft(String(value))}
        />
        <em>{unit}</em>
      </div>
    </label>
  );
}
function CompanyFields({
  company,
  rent,
  onChange,
  finance,
  price,
  property,
  referenceYear,
}: {
  finance:import("./management").CompanyFinance;
  price:number;
  property:Property;
  referenceYear:number;
  company: ManagementCompany;
  rent: number;
  onChange: (patch: Partial<ManagementCompany>) => void;
}) {
  return (
    <div className="company-fields">
      <label className="field">
        <span>委託会社名</span>
        <input
          value={company.name}
          maxLength={150}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="管理を委託する会社名"
        />
      </label>
      <CompanyEquipmentWarrantyEditor key={company.id} value={company.equipmentWarranty} targets={property.repairTargets??[]} onChange={equipmentWarranty=>onChange({equipmentWarranty})} legacy={property.managementCompany?.id===company.id?[{name:property.name,warranty:property.repairWarranty}]:[]}/><MoneyInput label="更新料のオーナー受取割合" value={company.renewalOwnerPercent??0} unit="%" max={100} onChange={v=>onChange({renewalOwnerPercent:v})}/>
      <p className="fine-print">０％は全額を委託先が受け取り、100％は全額がオーナーの収入になります。下の「契約更新時の手数料」は別途の参考入力です。</p>
      <CompanyFinanceEditor finance={finance} price={price} property={property} referenceYear={referenceYear} onChange={patch=>onChange({finance:{...finance,...patch}})}/>
      <div className="form-grid">
        <label className="field">
          <span>管理委託費の計算方法</span>
          <select
            value={company.managementMode}
            onChange={(e) =>
              onChange({
                managementMode: e.target
                  .value as ManagementCompany["managementMode"],
              })
            }
          >
            <option value="percent">月額賃料に対する割合</option>
            <option value="fixed">月額の固定金額</option>
          </select>
        </label>
        {company.managementMode === "percent" ? (
          <MoneyInput
            label="管理委託費（賃料に対する割合）"
            value={company.managementRate}
            unit="%／月"
            max={100}
            onChange={(v) => onChange({ managementRate: v })}
          />
        ) : (
          <MoneyInput
            label="管理委託費（月額固定）"
            value={company.managementMonthly}
            unit="円／月"
            onChange={(v) => onChange({ managementMonthly: v })}
          />
        )}
      </div>
      <p className="fine-print">
        税込・貸主負担の金額を入力してください。割合指定は満室時の月額賃料を基準とし、家賃上昇時も連動します。
      </p>
      <div className="form-grid company-event-fees">
        {companyFeeFields.map((field) => (
          <MoneyInput
            key={field.key}
            label={field.label}
            value={company[field.key]}
            unit={field.unit}
            onChange={(v) => onChange({ [field.key]: v })}
          />
        ))}
      </div>
      <label className="field company-memo">
        <span>会社ごとのメモ</span>
        <textarea
          value={company.memo}
          rows={8}
          onChange={(e) => onChange({ memo: e.target.value })}
          placeholder="担当者、見積条件、費用に含まれる内容、保証料の初回・更新の条件、契約時の注意点などを自由に入力"
        />
      </label>
      <div className="projection-summary">
        <span>
          管理委託費（選択物件）
          <strong>
            {Math.round(companyMonthlyFee(company, rent)).toLocaleString(
              "ja-JP",
            )}{" "}
            円／月
          </strong>
        </span>
        <span>
          税理士費用（月割り）
          <strong>
            {Math.round(company.accountant / 12).toLocaleString("ja-JP")} 円／月
          </strong>
        </span>
      </div>
      <p className="fine-print">
        管理委託費と税理士費用（年額÷12）は運営費・キャッシュフローに反映します。それ以外は１回あたりの費用として保存します。退去・募集の費用と「契約更新時の手数料」は収支へ自動加算しません。更新料の収入は①の更新条件と上のオーナー受取割合に従って計上します。「その他の費用」の月額予備費と重複させないようご確認ください。
      </p>
    </div>
  );
}
export function ManagementCompanyEditor({
  portfolio,
  property,
  legacyMonthly,
  onChange,
  onLegacyFeeChange,
  referenceYear=2026,
}: {
  portfolio: Portfolio;
  referenceYear?:number;
  property: Property;
  legacyMonthly: number;
  onChange: (update: (p: Portfolio) => Portfolio) => void;
  onLegacyFeeChange: (v: number | null) => void;
}) {
  const company = selectedManagementCompany(portfolio);
  const add = () => {
    const id = crypto.randomUUID();
    const next = newManagementCompany(
      id,
      `新しい委託先 ${(portfolio.managementCompanies?.length ?? 0) + 1}`,
    );
    next.finance={...(company?.finance??portfolio.finance),yearsMode:"depreciation"};
    if (property.costs.agency !== undefined && property.costs.agency !== null) {
      next.managementMode = "fixed";
      next.managementMonthly = property.costs.agency;
    }
    onChange((prev) =>
      setPropertyManagementCompany(
        {
          ...prev,
          managementCompanies: [...(prev.managementCompanies ?? []), next],
        },
        id,
      ),
    );
  };
  return (
    <section className="card company-card">
      <div className="section-title">
        <h2>管理を委託する会社ごとの費用</h2>
        <span className="pill">委託先は物件ごと</span>
      </div>
      <p className="section-description">
        委託先と料金表を保存し、選択すると以前の入力内容を表示します。委託先の選択は物件ごとに保存します。物件を切り替えると、その物件の委託先を表示します。
      </p>
      <div className="company-picker">
        <label className="field">
          <span>登録済みの委託先</span>
          <select
            value={company?.id ?? ""}
            onChange={(e) =>
              onChange((prev) =>
                setPropertyManagementCompany(prev, e.target.value || null),
              )
            }
          >
            <option value="">未選択（従来の管理委託費を使用）</option>
            {portfolio.managementCompanies?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name || "名称未設定"}
              </option>
            ))}
          </select>
        </label>
        <button className="outline-button" type="button" onClick={add}>
          ＋ 委託先を登録
        </button>
      </div>
      {company ? (
        <CompanyFields
          key={company.id}
          company={company}
          rent={property.rent}
          price={property.price}
          property={{...property,repairWarranty:portfolio.properties.find(e=>e.id===portfolio.selectedId)?.facts.repairWarranty}}
          referenceYear={referenceYear}
          finance={company.finance??portfolio.finance}
          onChange={(patch) =>
            onChange((prev) => ({
              ...prev,
              managementCompanies: prev.managementCompanies?.map((c) =>
                c.id === company.id ? { ...c, ...patch } : c,
              ),
            }))
          }
        />
      ) : (
        <div className="company-legacy"><p className="fine-print">委託先が未選択のため、以前のローン・空室率を使用しています。登録すると、その条件を会社へ引き継ぎます。</p><CompanyFinanceEditor finance={portfolio.finance} price={property.price} property={property} referenceYear={referenceYear} onChange={patch=>onChange(prev=>({...prev,finance:{...prev.finance,...patch}}))}/>
          <MoneyInput
            label="従来の管理委託費（選択物件）"
            value={legacyMonthly}
            unit="円／月"
            onChange={onLegacyFeeChange}
          />
          <button className="text-link" onClick={() => onLegacyFeeChange(null)}>
            賃料の5.5％の概算に戻す
          </button>
          <p className="fine-print">
            以前の設定を引き継いでいます。委託先を登録・選択すると、その会社の費用に切り替わります。会社未選択に戻すと従来の管理委託費を復元します。
          </p>
        </div>
      )}
      <div className="loan-summary"><span>選択物件の借入金額<strong>{(loanPrincipal(property)/10000).toLocaleString("ja-JP")} <small>万円</small></strong></span><span>毎月の返済額<strong>{Math.round(payment(loanPrincipal(property),property.rate,property.years)).toLocaleString("ja-JP")} <small>円</small></strong></span></div>
      <p className="fine-print">
        入力・変更は自動保存されます。料金表・ローン・空室率・メモは会社単位で共通です。編集すると、その会社を選択した物件すべてに反映します。同じ会社を使う物件で別料金になる場合は、料金プランごとに委託先を登録してください。物件ごとの例外設定はありません。
      </p>
    </section>
  );
}

