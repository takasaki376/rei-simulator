'use client';
import {useData} from '../../common/data/DataContext';
import {Input} from '../../common/ui/Inputs';
import {Button} from '../../common/ui/components';
import {MaintenanceMasterFrame} from './MaintenanceMasterFrame';
export function MaintenanceMaster34DataPage(){
 const c=useData(),rows=c.data!.portfolio.repairTargets??[];
 function edit(id:string,key:string,value:any){c.edit('portfolio',p=>{p.repairTargets=p.repairTargets.map((t:any)=>t.id===id?{...t,[key]:value}:t);});}
 return <MaintenanceMasterFrame count={rows.length} onAdd={()=>c.edit('portfolio',p=>{(p.repairTargets??=[]).push({id:crypto.randomUUID(),name:'新しい対象',scope:'all',firstAge:10,interval:10,unitCost:0});})} actions={<><Button primary disabled={Object.values(c.invalid).some(Boolean)} onClick={()=>c.save()}>共通設定を保存</Button><Button href="/v2/settings">共通設定へ戻る</Button><Button href="/v2/maintenance">物件のメンテ計画へ戻る</Button></>}>{rows.map((t,i)=><tr key={t.id} data-maintenance-target={t.id}><td><input aria-label={`${i+1}行目 メンテ対象名`} value={t.name} maxLength={200} onChange={e=>edit(t.id,'name',e.target.value)}/></td><td><select aria-label={`${i+1}行目 適用する物件種別`} value={t.scope} onChange={e=>edit(t.id,'scope',e.target.value)}><option value="all">区分マンション・一棟アパート共通</option><option value="apartmentBuilding">一棟アパートのみ</option></select></td>{([['firstAge','初回・築年数',1,200],['interval','以後の周期',0,200],['unitCost','単価',0,1e10]] as const).map(([key,label,min,max])=><td key={key}><Input id={`repairTargets.${t.id}.${key}`} label={`${i+1}行目 ${label}`} value={t[key]} numeric integer={key!=='unitCost'} min={min} max={max} unit={key==='unitCost'?'円':'年'} onChange={v=>edit(t.id,key,v)}/></td>)}<td><button type="button" className="v2-maintenance-delete" aria-label={`${i+1}行目 ${t.name||'メンテ対象'}を削除`} onClick={()=>c.edit('portfolio',p=>{p.repairTargets=p.repairTargets.filter((x:any)=>x.id!==t.id);})}>削除</button></td></tr>)}</MaintenanceMasterFrame>;
}
