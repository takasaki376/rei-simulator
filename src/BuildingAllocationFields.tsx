import type {Property} from './calculator';
import {OptionalYears} from './BuildingDetails';
import {buildingAllocation} from './buildingAllocation';

type Props={property:Property;onChange:(key:keyof Property,value:Property[keyof Property])=>void};
export function LandBasicFields({property:p,onChange}:Props){
 return <>
  <OptionalYears label="敷地面積（建物全体）" value={p.siteArea} min={0.01} max={100000000} step={0.01} unit="㎡" onChange={v=>onChange('siteArea',v)}/>
  <div><div className="form-grid">
   <OptionalYears label="共有持分（分子）" value={p.landShareNumerator} min={0.000001} max={1000000000000} step={0.000001} unit="" onChange={v=>onChange('landShareNumerator',v)}/>
   <OptionalYears label="共有持分（分母）" value={p.landShareDenominator} min={0.000001} max={1000000000000} step={0.000001} unit="" onChange={v=>onChange('landShareDenominator',v)}/>
  </div><p className="fine-print">敷地権の割合を分数で入力（例：12345／1000000）。敷地全体を所有する一棟物件は１／１。</p></div>
  <div><OptionalYears label="建物の消費税額（地方消費税を含む）" value={p.buildingConsumptionTax} min={0} max={10000000000} unit="円" onChange={v=>onChange('buildingConsumptionTax',v)}/><p className="fine-print">未入力なら土地情報から概算。０円の入力と未入力は区別します。税率10％・販売価格は税込の前提です。</p></div>
 </>;
}
export function BuildingAllocationFields({property:p,onChange}:Props){
 const info=buildingAllocation(p);
 return <>
  <label className="field"><span>販売価格のうち建物割合</span><div className="input-wrap"><input type="number" min={0} max={100} step="any" readOnly={info.automatic} value={info.automatic?Number(info.ratio.toFixed(6)):p.buildingRatio} onChange={e=>{const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=0&&n<=100)onChange('buildingRatio',n);}}/><em>%</em></div><small>{info.automatic?(info.source==='tax'?'消費税額から自動計算':'土地価格から自動計算'):'自動計算に必要な情報が未入力・不正の場合は従来の手入力値を使用'}</small></label>
  <OptionalYears label="土地の平均単価" value={p.landUnitPrice} min={0} max={1000000000} step={0.01} unit="円 / ㎡" onChange={v=>onChange('landUnitPrice',v)}/>
 </>;
}
export function BuildingAllocationNote({property:p}:{property:Property}){
 const info=buildingAllocation(p),yen=(v:number)=>Math.round(v).toLocaleString('ja-JP');
 return <div>
 {info.error&&<p role="alert" className="deduction-notice">{info.error} 自動計算は適用せず、手入力の建物割合を使用しています。</p>}
 <p className="fine-print">消費税額を優先し、税込建物価格＝消費税額÷10％×1.1、建物割合＝税込建物価格÷税込販売価格。消費税額が未入力なら、土地価格＝敷地面積×共有持分（分子÷分母）×土地単価、建物割合＝（販売価格−土地価格）÷販売価格で概算します。</p>
 {info.landPrice!==null&&<p className="fine-print">土地価格：{yen(info.landPrice)}円{info.landPerArea!==null&&<> ／ 専有面積あたり：{yen(info.landPerArea)}円/㎡（土地価格÷専有面積。これに専有面積を掛けた土地価格を使用）</>}</p>}
 <a className="property-source-link" href="https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2025/pdf/O/O1.pdf" target="_blank" rel="noopener noreferrer">国税庁：消費税額から求める建物の取得価額 ↗</a>
 </div>;
}
