import {useEffect,useState,type KeyboardEvent} from 'react';
import {Trash2} from 'lucide-react';
import type {RepairTarget} from './repairWarranty';

function NumberCell({label,value,min=0,max=1e10,onChange}:{label:string;value:number;min?:number;max?:number;onChange:(n:number)=>void}){
 const [draft,setDraft]=useState(String(value));
 useEffect(()=>setDraft(String(value)),[value]);
 const valid=draft.trim()!==''&&Number.isInteger(Number(draft))&&Number(draft)>=min&&Number(draft)<=max;
 return <input aria-label={label} aria-invalid={!valid} type="text" inputMode="numeric" value={draft} title={`${min}〜${max}の整数`} onFocus={e=>e.target.select()} onChange={e=>{const text=e.target.value;setDraft(text);const n=Number(text);if(text.trim()!==''&&Number.isInteger(n)&&n>=min&&n<=max)onChange(n);}} onBlur={()=>{if(!valid)setDraft(String(value));}}/>;
}

export function RepairTargetPlanEditor({targets,onTargets,onBack}:{targets:RepairTarget[];onTargets:(v:RepairTarget[])=>void;onBack:()=>void}){
 const change=(id:string,patch:Partial<RepairTarget>)=>onTargets(targets.map(t=>t.id===id?{...t,...patch}:t));
 const navigate=(event:KeyboardEvent<HTMLTableElement>)=>{
  if(event.nativeEvent.isComposing||!(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement))return;
  const input=event.target,cells=Array.from(event.currentTarget.querySelectorAll<HTMLInputElement|HTMLSelectElement>('tbody input,tbody select'));
  const index=cells.indexOf(input);
  let next=-1;
  if(event.key==='Tab')next=index+(event.shiftKey?-1:1);
  else if(event.key==='Enter'&&input instanceof HTMLInputElement)next=index+(event.shiftKey?-5:5);
  else return;
  if(next>=0&&next<cells.length){event.preventDefault();cells[next].focus();}
 };
 return <section className="card repair-target-plan-editor"><div className="section-title"><h2>全物件共通のメンテ対象・時期・単価</h2><span className="pill">全物件共通</span></div>
  <p className="fine-print">見出しの下のセルへ直接入力できます。Tabで次の項目、Enterで次の行の同じ項目へ移動します（Shiftで逆方向）。有効な値は自動保存し、全物件の試算に反映します。</p>
  <div className="repair-target-grid-scroll" role="region" aria-label="共通メンテ計画の入力一覧" tabIndex={0}><table className="repair-target-grid" onKeyDown={navigate}>
   <colgroup><col className="repair-grid-index"/><col className="repair-grid-name"/><col className="repair-grid-scope"/><col/><col/><col/><col className="repair-grid-action"/></colgroup>
   <thead><tr><th scope="col">No.</th><th scope="col">メンテ対象</th><th scope="col">物件種別</th><th scope="col">初回・築年数（年）</th><th scope="col">以後の周期（年）</th><th scope="col">単価（円／台・箇所）</th><th scope="col">削除</th></tr></thead>
   <tbody>{targets.map((t,i)=><tr key={t.id}><th scope="row">{i+1}</th>
    <td><input type="text" aria-label={`${i+1}行目 メンテ対象`} value={t.name} maxLength={200} onChange={e=>change(t.id,{name:e.target.value})}/></td>
    <td><select aria-label={`${i+1}行目 物件種別`} value={t.scope} onChange={e=>change(t.id,{scope:e.target.value as RepairTarget['scope']})}><option value="all">区分マンション・一棟アパート共通</option><option value="apartmentBuilding">一棟アパートのみ</option></select></td>
    <td><NumberCell label={`${i+1}行目 初回・築年数（年）`} value={t.firstAge} min={1} max={200} onChange={firstAge=>change(t.id,{firstAge})}/></td>
    <td><NumberCell label={`${i+1}行目 以後の周期（年）`} value={t.interval} max={200} onChange={interval=>change(t.id,{interval})}/></td>
    <td><NumberCell label={`${i+1}行目 単価（円）`} value={t.unitCost} onChange={unitCost=>change(t.id,{unitCost})}/></td>
    <td><button type="button" className="repair-grid-delete" aria-label={`${i+1}行目 ${t.name||'メンテ対象'}を削除`} title="この行を削除" onClick={()=>onTargets(targets.filter(v=>v.id!==t.id))}><Trash2 size={17}/></button></td>
   </tr>)}</tbody>
  </table></div>
  {targets.length===0&&<p className="fine-print">メンテ対象がありません。「行を追加」から入力してください。</p>}
  <button type="button" className="outline-button" disabled={targets.length>=100} onClick={()=>onTargets([...targets,{id:crypto.randomUUID(),name:'',scope:'all',firstAge:10,interval:10,unitCost:0}])}>＋ 行を追加</button>
  <p className="fine-print">初回は建築年月から何年後かを1〜200年で指定します。周期は０で初回１回のみ、1〜200年で繰返しです。単価は０〜100億円。有効範囲外・空欄の数値は保存せず、セルから離れると直前の有効値に戻ります。物件ごとの台数・保証は②で設定します。行を削除すると全物件の今後の計算対象から外れます。</p>
  <div className="statement-footer"><button type="button" className="outline-button" onClick={onBack}>物件の台数・保証設定へ戻る</button></div>
 </section>;
}
