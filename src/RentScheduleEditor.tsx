import {SchedulePreviewButton} from './SchedulePreviewButton';
import type {ProjectionSettings} from './calculator';
import {useEffect,useState} from 'react';
import {rentPeriodsFor,rentUpperLimit,maxRentCapPercent,type RentPeriod} from './rentSchedule';

function NumberInput({label,value,min,max,step=1,onChange}:{label:string;value:number|null;min:number;max:number;step?:number;onChange:(v:number)=>void}){
 const [draft,setDraft]=useState(value===null?'':String(value));
 useEffect(()=>setDraft(value===null?'':String(value)),[value]);
 return <label className="field"><span>{label}</span><input type="number" min={min} max={max} step={step} disabled={value===null} value={draft} placeholder={value===null?'終了なし':undefined} onFocus={e=>e.target.select()} onBlur={()=>setDraft(value===null?'':String(value))} onChange={e=>{setDraft(e.target.value);const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=min&&n<=max&&(step!==1||Number.isInteger(n)))onChange(n);}}/></label>;
}
export function RentScheduleEditor({settings,onChange,initialRent}:{settings:ProjectionSettings;onChange:(s:ProjectionSettings)=>void;initialRent:number}){
 const periods=rentPeriodsFor(settings);
 const set=(rentPeriods:RentPeriod[])=>onChange({...settings,rentPeriods});
 const update=(index:number,patch:Partial<RentPeriod>)=>set(periods.map((p,i)=>i===index?{...p,...patch}:p));
 const start=settings.startYear??2026;
 return <div className="rate-periods rent-periods">
 <p className="fine-print">各期間は開始年１月〜終了年12月です。改定は試算開始から２年ごと（{start+2}年・{start+4}年…）の１月に行い、その年を含む期間の上昇幅を適用します。期間を切り替えても改定時期は変わりません。期間外は直前の家賃を維持します。</p>
 {periods.length===0&&<p className="fine-print">期間の設定がないため、家賃は一定です。</p>}
 {periods.map((p,i)=><fieldset className="rate-period" key={i}><legend>家賃の期間{i+1} <SchedulePreviewButton kind="rent" index={i} initial={initialRent} settings={settings}/></legend><div className="form-grid">
  <NumberInput label={`家賃の期間${i+1} 開始年`} value={p.startYear} min={1900} max={2300} onChange={startYear=>update(i,{startYear})}/>
  <NumberInput label={`家賃の期間${i+1} 終了年`} value={p.endYear} min={1900} max={2300} onChange={endYear=>update(i,{endYear})}/>
  <label className="field"><span>２年ごとの家賃上昇の指定方法</span><select aria-label={`家賃の期間${i+1} 指定方法`} value={p.mode} onChange={e=>update(i,{mode:e.target.value as RentPeriod['mode'],value:0})}><option value="percent">割合（％）</option><option value="amount">金額（千円）</option></select></label>
  <NumberInput label={p.mode==='amount'?'２年ごとの月額家賃の上昇額（千円）':'２年ごとの家賃上昇率（％）'} value={p.mode==='amount'?p.value/1000:p.value} min={p.mode==='amount'?0:-100} max={p.mode==='amount'?100000:100} step={.1} onChange={v=>update(i,{value:p.mode==='amount'?Math.round(v*1000):v})}/>
 </div><div className="rate-period-actions"><label className="check-label"><input type="checkbox" checked={p.endYear===null} onChange={e=>update(i,{endYear:e.target.checked?null:p.startYear})}/>終了年を設けない</label><button type="button" className="text-link" aria-label={`家賃の期間${i+1}を削除`} onClick={()=>set(periods.filter((_,index)=>index!==i))}>この期間を削除</button></div>
 {p.endYear===null&&<div className="rent-cap-settings"><div className="form-grid"><label className="field"><span>月額家賃の上昇上限</span><select aria-label={`家賃の期間${i+1} 上限設定`} value={p.capEnabled?'enabled':'none'} onChange={e=>update(i,{capEnabled:e.target.value==='enabled',capPercent:p.capPercent??100})}><option value="none">上限を設けない</option><option value="enabled">上限を設定する</option></select></label>{p.capEnabled&&<NumberInput label={`家賃の期間${i+1} 上昇上限率（％）`} value={p.capPercent??0} min={0} max={maxRentCapPercent} step={.1} onChange={capPercent=>update(i,{capPercent})}/>}</div>{p.capEnabled&&<p className="fine-print" aria-live="polite">基準の月額家賃 {initialRent.toLocaleString('ja-JP')}円 ＋ {p.capPercent??0}％：上限 {Math.round(rentUpperLimit(initialRent,p)??initialRent).toLocaleString('ja-JP')}円／月</p>}</div>}
 </fieldset>)}
 <div className="projection-toggle"><button type="button" disabled={periods.length>=100||periods.some(p=>(p.endYear??p.startYear+3)>=2300)} onClick={()=>{
  const updated=periods.map(p=>({...p}));const last=updated[updated.length-1];
  if(last&&last.endYear===null)last.endYear=Math.min(2299,last.startYear+3);
  const next=updated.length?Math.max(...updated.map(p=>p.endYear??p.startYear))+1:start;
  set([...updated,{startYear:next,endYear:null,mode:'percent',value:0}]);
 }}>＋ 家賃の期間を追加</button><button type="button" onClick={()=>set([{startYear:start,endYear:start+3,mode:'percent',value:3},{startYear:start+4,endYear:null,mode:'percent',value:1}])}>入力例：４年間３％、以降１％</button></div>
 <p className="fine-print">割合は−100％〜100％で指定でき、マイナスは家賃下落です。例えば−３％なら改定ごとに直前の家賃×0.97になります。金額は月額家賃に加算します。０％・０千円は据え置きです。既存設定は１つの期間として引き継ぎます。</p>
 <p className="fine-print">終了年がない期間には上昇上限を設定できます。基準は①に登録した月額家賃（空室反映前）で、上昇上限率０％は基準額のまま、100％は２倍、200％は３倍です。割合・金額どちらの改定にも適用します。前の期間ですでに上限を超えている場合は強制的に値下げせず、以降の上昇を止めます。マイナスの変動率による値下げはそのまま適用します。既存設定は上限なしで引き継ぎます。</p>
 </div>;
}
