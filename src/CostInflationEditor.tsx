import {useEffect,useState} from 'react';
import type {Property,ProjectionSettings} from './calculator';
import {InflationPreviewButton} from './InflationPreviewButton';
import {displayedInflationPeriods,inflationPeriodErrors,type InflationPeriod} from './costInflation';
function Input({label,value,min,max,step=1,onChange}:{label:string;value:number|null;min:number;max:number;step?:number;onChange:(v:number)=>void}){
 const [text,setText]=useState(value===null?'':String(value));useEffect(()=>setText(value===null?'':String(value)),[value]);
 return <label className="field"><span>{label}</span><input aria-label={label} type="number" min={min} max={max} step={step} disabled={value===null} placeholder={value===null?'終了なし':undefined} value={text} onFocus={e=>e.target.select()} onBlur={()=>setText(value===null?'':String(value))} onChange={e=>{setText(e.target.value);const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=min&&n<=max&&(step!==1||Number.isInteger(n)))onChange(n);}}/></label>;
}
export function CostInflationEditor({property,settings,onChange}:{property:Property;settings:ProjectionSettings;onChange:(s:ProjectionSettings)=>void}){
 const periods=displayedInflationPeriods(settings),errors=inflationPeriodErrors(settings.inflationPeriods);
 const set=(inflationPeriods:InflationPeriod[])=>onChange({...settings,inflationPeriods});
 const change=(index:number,patch:Partial<InflationPeriod>)=>set(periods.map((p,i)=>i===index?{...p,...patch}:p));
 return <div className="cost-inflation-editor"><p className="fine-print">全物件・両予測で共通です。管理費と外部へ支払う修繕積立金を、期間別の間隔・上昇率で改定します。たとえば2026年開始・５年ごと10％なら2031年１月に1.1倍、2036年１月に1.21倍です。</p>
 {periods.map((p,i)=><fieldset className="rate-period" key={i}><legend>費用インフレの期間{i+1} <InflationPreviewButton property={property} settings={settings} index={i}/></legend><div className="form-grid">
  <Input label={`費用インフレの期間${i+1} 開始年`} value={p.startYear} min={1900} max={2300} onChange={startYear=>change(i,{startYear})}/>
  <Input label={`費用インフレの期間${i+1} 終了年`} value={p.endYear} min={1900} max={2300} onChange={endYear=>change(i,{endYear})}/>
  <Input label={`期間${i+1} 管理費の改定間隔（年ごと）`} value={p.managementEveryYears} min={1} max={50} onChange={managementEveryYears=>change(i,{managementEveryYears})}/>
  <Input label={`期間${i+1} 管理費の１回の上昇率（％）`} value={p.managementRate} min={0} max={100} step={.1} onChange={managementRate=>change(i,{managementRate})}/>
  <Input label={`期間${i+1} 修繕積立金の改定間隔（年ごと）`} value={p.reserveEveryYears} min={1} max={50} onChange={reserveEveryYears=>change(i,{reserveEveryYears})}/>
  <Input label={`期間${i+1} 修繕積立金の１回の上昇率（％）`} value={p.reserveRate} min={0} max={100} step={.1} onChange={reserveRate=>change(i,{reserveRate})}/>
 </div><div className="rate-period-actions"><label className="check-label"><input type="checkbox" checked={p.endYear===null} onChange={e=>change(i,{endYear:e.target.checked?null:p.startYear})}/>終了年を設けない</label><button type="button" className="text-link" aria-label={`費用インフレの期間${i+1}を削除`} onClick={()=>set(periods.filter((_,j)=>j!==i))}>この期間を削除</button></div></fieldset>)}
 <button type="button" className="outline-button" disabled={periods.length>=100||periods.some(p=>(p.endYear??p.startYear)>=2300)} onClick={()=>{const rows=periods.map(p=>({...p})),last=rows.at(-1);if(last&&last.endYear===null)last.endYear=Math.min(2299,last.startYear+9);const startYear=rows.length?Math.max(...rows.map(p=>p.endYear??p.startYear))+1:settings.startYear??2026;set([...rows,{startYear,endYear:null,managementEveryYears:5,managementRate:0,reserveEveryYears:5,reserveRate:0}]);}}>＋ 費用インフレの期間を追加</button>
 {!periods.length&&<p className="fine-print">期間の設定がないため、費用は据え置きです。</p>}
 {errors.length>0&&<p role="alert">{errors.join(' ')}</p>}
 <p className="fine-print">改定は各期間の開始年を基準とした間隔ごとの１月です。期間切替の開始年にも新しい上昇率を適用しますが、各物件の試算初年・購入年は登録額のままです。期間外は直前の金額を維持します。管理委託費・内部メンテの単価や積立には適用しません。既存の年率は１年ごとの設定として表示し、編集するまでは従来の計算を維持します。</p>
 </div>;
}
