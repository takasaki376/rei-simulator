import type {Property} from './calculator';
import type {RenewalTerms} from './renewalIncome';
import {useEffect,useState} from 'react';

function RenewalNumber({label,value,unit,integer=false,onChange}:{label:string;value:number;unit:string;integer?:boolean;onChange:(n:number)=>void}){
 const [draft,setDraft]=useState(String(value));
 useEffect(()=>setDraft(String(value)),[value]);
 return <label className="field"><span>{label}</span><div className="input-wrap"><input aria-label={label} type="number" inputMode="decimal" min={integer?1:0} max={integer?600:undefined} step={integer?1:'any'} value={draft} onChange={e=>{setDraft(e.target.value);const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=(integer?1:0)&&(!integer||Number.isInteger(n)&&n<=600))onChange(n);}} onBlur={()=>setDraft(String(value))}/><em>{unit}</em></div></label>;
}

export function RenewalFields({property,onChange}:{property:Property;onChange:(key:'renewalTerms',value:RenewalTerms)=>void}){
 const terms=property.renewalTerms??{mode:'months',amount:1,intervalMonths:24};
 const update=(patch:Partial<RenewalTerms>)=>onChange('renewalTerms',{...terms,...patch});
 return <div className="renewal-fields">
  <h3>賃貸契約の更新料</h3><div className="form-grid">
   <label className="field"><span>更新料の指定方法</span><select value={terms.mode} onChange={e=>update({mode:e.target.value as RenewalTerms['mode'],amount:e.target.value==='months'?1:0})}><option value="months">更新時の新家賃の月数</option><option value="fixed">固定金額</option></select></label>
   <RenewalNumber key={terms.mode} label={terms.mode==='months'?'更新料（新家賃の月数）':'更新料（固定金額）'} value={terms.amount} unit={terms.mode==='months'?'か月分':'円／更新'} onChange={amount=>update({amount})}/>
   <RenewalNumber label="更新間隔（月数）" value={terms.intervalMonths} unit="か月" integer onChange={intervalMonths=>update({intervalMonths})}/>
  </div><p className="fine-print">２年ごとは24か月、１年ごとは12か月です。購入・試算開始月から指定間隔が経過した翌月に初回を計上し、その後も同じ間隔で計上します。新家賃は更新時点の家賃です。②の委託先で指定したオーナー受取割合と空室率を反映した金額だけを収入に加えます。売却月までは計上し、売却後は停止します。更新料の初期値は新家賃１か月分・24か月間隔です。受取割合は初期値０％です。</p>
 </div>;
}
