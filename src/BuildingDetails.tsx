import {AcquisitionDateInput} from './AcquisitionDateInput';
import { useEffect, useState } from "react";
import type { Property } from "./calculator";
import { buildingAgeText, buildingAgeAt, buildingStructures, depreciationForYear } from "./building";

export function OptionalYears({
  label,
  value,
  min,
  max = 200,
  unit = "年",
  step = 1,
  onChange,
}: {
  label: string;
  value: number | undefined;
  min: number;
  max?: number;
  unit?: string;
  step?:number;
  onChange: (v: number | undefined) => void;
}) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  useEffect(() => setDraft(value === undefined ? "" : String(value)), [value]);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          type="number"
          inputMode={step===1?'numeric':'decimal'}
          min={min}
          max={max}
          step={step}
          value={draft}
          placeholder="未登録"
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = e.target.valueAsNumber;
            if (e.target.value === "") onChange(undefined);
            else if (Number.isFinite(n) && (step!==1||Number.isInteger(n)) && n >= min && n <= max) onChange(n);
          }}
          onBlur={() => setDraft(value === undefined ? "" : String(value))}
        />
        <em>{unit}</em>
      </div>
    </label>
  );
}
export function BuildingUnitCountField({property,onChange}:{property:Property;onChange:(v:number|undefined)=>void}){
 return <div><OptionalYears label="総戸数（マンション全体）" value={property.unitCount} min={1} max={10000} unit="戸" onChange={onChange}/><p className="fine-print">所有する戸数ではなく建物全体の戸数。１戸当たりの積立残高等を比較する材料です。戸数だけで修繕積立金の適否は判定しません。</p></div>;
}
export function BuildingSizeFields({property,onChange}:{property:Property;onChange:(key:keyof Property,value:Property[keyof Property])=>void}){
 return <><div className="form-grid"><OptionalYears label="建物の地上階数" value={property.groundFloors} min={1} max={200} unit="階" onChange={v=>onChange('groundFloors',v)}/><OptionalYears label="建築延床面積（建物全体）" value={property.grossFloorArea} min={.01} max={5000000} unit="㎡" step={.01} onChange={v=>onChange('grossFloorArea',v)}/></div><p className="fine-print">所在階・購入住戸の専有面積ではなく、建物全体の数値を入力してください。区分マンションは両方を入力すると修繕積立金の比較区分を自動選択します。実額入力済みの修繕積立金は変更しません。</p></>;
}
export function BuildingFields({
  property,
  onChange,
  referenceYear,
}: {
  property: Property;
  referenceYear: number;
  onChange: (key: keyof Property, value: Property[keyof Property]) => void;
}) {
  return (
    <div className="form-grid building-fields"><label className="field"><span>構造（住宅用）</span><select value={property.structure??''} onChange={e=>{onChange('structure',e.target.value||undefined);onChange('depreciationMode',e.target.value?'auto':'manual');}}><option value="">未登録</option>{buildingStructures.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
      <div className="station-fields">
      <label className="field">
        <span>最寄り駅</span>
        <input
          value={property.nearestStation ?? ""}
          maxLength={150}
          placeholder="例：○○線 ○○駅"
          onChange={(e) => onChange("nearestStation", e.target.value)}
        />
      </label>
      <label className="field">
        <span>駅から徒歩</span>
        <div className="input-wrap">
          <input type="number" inputMode="numeric" min={0} max={240} step={1}
            value={property.assessment?.stationMinutes ?? ''} placeholder="未登録"
            onChange={e=>{const n=e.target.valueAsNumber;if(e.target.value==='')onChange('assessment',{...property.assessment,stationMinutes:undefined});else if(Number.isInteger(n)&&n>=0&&n<=240)onChange('assessment',{...property.assessment,stationMinutes:n});}}/>
          <em>分</em>
        </div>
      </label>
      </div>
      <OptionalYears
        label="建築年（西暦４桁）"
        value={property.constructionYear}
        min={1000}
        max={9999}
        onChange={(v) => onChange("constructionYear", v)}
      />
      <label className="field"><span>建築月</span><select value={property.constructionMonth??''} onChange={e=>onChange('constructionMonth',e.target.value?Number(e.target.value):undefined)}><option value="">未選択</option>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}月</option>)}</select></label>
      <p className="fine-print building-age-caption">
        {property.constructionYear === undefined
          ? "建築年を入力すると経過年数を自動計算します。"
          : `${referenceYear}年１月時点の経過期間：${buildingAgeText(buildingAgeAt(property.constructionYear, referenceYear,property.constructionMonth))}。月が未選択の場合は１月、未来の建築年月は新築（築０年）として計算します。`}
      </p>
    </div>
  );
}
export function BuildingDepreciation({property,onChange,referenceYear}:{property:Property;referenceYear:number;onChange:(key:keyof Property,value:Property[keyof Property])=>void}) {
 const firstYear=property.acquisitionYear??referenceYear;
 const info=depreciationForYear(property,firstYear,firstYear);
 return <div className="building-depreciation"><h3>減価償却と税金の計算</h3><div className="form-grid"><label className="field"><span>減価償却費の計算方法</span><select value={info.mode} onChange={e=>onChange('depreciationMode',e.target.value as Property['depreciationMode'])}><option value="auto">構造・建築年から自動計算</option><option value="manual">年間額を手入力</option><option value="none">償却なし・償却済み（０円）</option></select></label><AcquisitionDateInput property={property} referenceYear={referenceYear} onChange={v=>{onChange('acquisitionYear',v.acquisitionYear);onChange('acquisitionMonth',v.acquisitionMonth);onChange('acquisitionDay',v.acquisitionDay);}}/>{(!property.structure||property.structure==='other')&&<OptionalYears label="法定耐用年数（その他の構造用）" value={property.statutoryLife} min={1} onChange={v=>onChange('statutoryLife',v)}/>}</div>
 {!info.available&&<p role="alert" className="deduction-notice">自動計算に必要な構造・建築年・耐用年数が未入力です。未算定の減価償却費は０円として計算しています。</p>}
 {info.mode==='manual'&&info.life===null&&<p className="deduction-notice">構造・建築年等が未登録のため償却終了年は未判定です。手入力の年間額を継続して使用します。</p>}<dl className="building-life-summary"><div><dt>構造の法定耐用年数</dt><dd>{info.statutory?info.statutory+'年':'未判定'}</dd></div><div><dt>取得月時点の経過期間</dt><dd>{buildingAgeText(info.age)}</dd></div><div><dt>取得後の償却期間（中古は簡便法）</dt><dd>{info.life===null?'未判定':info.life+'年'}</dd></div><div><dt>初年度の残り償却期間</dt><dd>{info.mode==='none'?'償却なし':info.yearsLeft===null?'未判定':info.yearsLeft+'年'}</dd></div><div><dt>償却終了年の目安</dt><dd>{info.endYear===null?'未判定':info.endYear+'年末'}</dd></div><div><dt>建物取得価額（価格×建物割合）</dt><dd>{Math.round(info.basis).toLocaleString('ja-JP')} 円</dd></div><div><dt>初年度（{firstYear}年）の減価償却費</dt><dd>{Math.round(info.annual).toLocaleString('ja-JP')} 円</dd></div></dl>
 <p className="fine-print">住宅用建物を想定し、建築年月と取得年１月から経過月数を求め、経過年数（月数÷12）で中古の償却期間を概算します。月未選択は１月、取得時点で未来の建築年月は新築（経過０年）として法定耐用年数を適用します。取得年１月から１年分を償却し、未登録の取得年は③の試算開始年です。建物価額に定額法の率（耐用年数の逆数を小数３桁で切上げた概算率）を乗じ、最終残高１円までとして年ごとに計算します。土地は償却しません。</p><p className="fine-print">築年数が法定年数を超えていても、中古取得後に償却できる場合があります。取得年は償却期間の判定用で、ローンの開始残債は従来どおり価格−頭金で計算します。実際に償却済みなら取得年や「償却なし」を指定してください。2007年４月以降取得の定額法を前提とした概算で、取得月・増改築・設備別償却・取得付随費用・従前の償却実績は扱いません。多額の資本的支出などで簡便法が使えない場合は手入力をご利用ください。</p><a className="property-source-link" href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5404.htm" target="_blank" rel="noopener noreferrer">国税庁：中古資産の耐用年数 ↗</a><br/><a className="property-source-link" href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2106.htm" target="_blank" rel="noopener noreferrer">国税庁：定額法による減価償却 ↗</a></div>;
}

