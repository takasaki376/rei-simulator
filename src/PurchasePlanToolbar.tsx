import {useEffect,useState} from 'react';
import type {NamedPurchasePlan} from './purchasePlan';
export function PurchasePlanToolbar({plans,selectedId,onSelect,onRename,onAdd,onDuplicate,onDelete}:{plans:NamedPurchasePlan[];selectedId:string;onSelect:(id:string)=>void;onRename:(name:string)=>void;onAdd:()=>void;onDuplicate:()=>void;onDelete:()=>void}){
 const selected=plans.find(p=>p.id===selectedId)??plans[0];
 const [name,setName]=useState(selected.name);
 useEffect(()=>setName(selected.name),[selected.id,selected.name]);
 return <section className="card purchase-plan-toolbar" aria-label="購入プランの管理"><div className="form-grid">
  <label className="field"><span>登録済みの購入プラン</span><select aria-label="購入プランを切り替え" value={selected.id} onChange={e=>onSelect(e.target.value)}>{plans.map(p=><option value={p.id} key={p.id}>{p.name||'名称未設定'}</option>)}</select></label>
  <label className="field"><span>プラン名</span><input aria-label="購入プラン名" value={name} maxLength={200} onChange={e=>setName(e.target.value)} onBlur={()=>{if(name!==selected.name)onRename(name);}} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)e.currentTarget.blur();}}/></label>
 </div><div className="projection-toggle"><button type="button" disabled={plans.length>=100} onClick={onAdd}>＋ 新しいプラン</button><button type="button" disabled={plans.length>=100} onClick={onDuplicate}>選択プランを複製</button><button type="button" disabled={plans.length<=1} onClick={onDelete}>選択プランを削除</button></div><p className="fine-print">プランごとに物件・購入時期・自己負担・売却時期・金利優遇・予測を保存します。プラン名は入力後、別の項目へ移動すると保存します。</p></section>;
}
