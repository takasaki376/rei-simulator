"use client";
import {useMemo,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Button,Card,Note,TextLink} from '../../common/ui/components';
import {PurchasePlanTabs} from '../../common/navigation/PurchasePlanTabs';
import {PlanManagementHeader} from './PlanManagementHeader';
import {useData} from '../../common/data/DataContext';
import {calculateV2PurchaseResults} from '../../../v2PurchaseResults';
import type {NamedPurchasePlan} from '../../../purchasePlan';

type Row={id:string;name:string;count:number;period:string;updated?:string};
function PlanManagement40Frame({rows,selectedId,preview=false,onOpen,onSave,onDelete,onRename}:{rows:Row[];selectedId?:string;preview?:boolean;onOpen?:(id:string)=>void;onSave?:(name:string,sourceId:string|null)=>boolean;onDelete?:(id:string)=>void;onRename?:(id:string,name:string)=>void}){
 const selected=rows.find(p=>p.id===selectedId),[name,setName]=useState(`${selected?.name??'購入プラン'}（比較用）`),[sourceId,setSourceId]=useState<string|null>(selected?.id??null),[error,setError]=useState('');
 const editor=useRef<HTMLDivElement>(null),nameInput=useRef<HTMLInputElement>(null);
 const prepare=(id:string|null)=>{setSourceId(id);setName(id?`${rows.find(p=>p.id===id)?.name??'購入プラン'}（比較用）`:'新しい購入プラン');setError('');editor.current?.scrollIntoView({behavior:'smooth',block:'center'});nameInput.current?.focus({preventScroll:true});};
 return <div className="v2-plan-management40">
  <PlanManagementHeader planName={selected?.name}/><PurchasePlanTabs active="plans" preview={preview}/>
  <div className="v2-actions v2-plan40-actions"><Button primary disabled={rows.length>=100} onClick={()=>prepare(null)}>＋ 新規プラン</Button><Button disabled={!selected||rows.length>=100} onClick={()=>prepare(selected!.id)}>現在のプランを複製</Button></div>
  <Card title="保存したプラン"><div className="v2-plan40-table-scroll"><table aria-label="保存したプラン"><thead><tr>{['プラン名','物件数','試算期間','更新日','操作'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id}>
   <td><div className="v2-plan40-name">{row.id===selectedId&&<span aria-label="選択中">●</span>}{onRename?<input aria-label={`${row.name}のプラン名`} value={row.name} maxLength={200} onChange={e=>onRename(row.id,e.target.value)}/>:row.name}</div></td><td>{row.count}件</td><td>{row.period}</td><td>{row.updated??'未記録'}</td>
   <td><div className="v2-plan40-row-actions"><TextLink onClick={()=>onOpen?.(row.id)}>開く</TextLink><span>・</span><TextLink onClick={()=>prepare(row.id)}>複製</TextLink><span>・</span><TextLink onClick={()=>onDelete?.(row.id)}>削除</TextLink></div></td>
  </tr>)}</tbody></table>{!rows.length&&<p className="v2-muted">保存したプランはありません。新規プランを作成してください。</p>}</div></Card>
  <div ref={editor}><Card title="新規作成・複製"><div className="v2-grid two">
   <label className="v2-field"><span>プラン名</span><div className="v2-input-wrap"><input ref={nameInput} aria-label="プラン名" maxLength={200} value={name} onChange={e=>{setName(e.target.value);setError('');}}/></div></label>
   <label className="v2-field"><span>開始方法</span><select aria-label="開始方法" value={sourceId??''} onChange={e=>setSourceId(e.target.value||null)}><option value="">空のプランから作成</option>{rows.map(p=><option key={p.id} value={p.id}>{p.id===selectedId?'現在のプランを複製':`${p.name}を複製`}</option>)}</select></label>
  </div><p className="v2-muted">購入・売却年月、初期自己負担、金利優遇、資金充当の設定を複製します。物件そのものを増やす操作ではありません。</p>{error&&<p className="v2-warning" role="alert">{error}</p>}<Button primary disabled={rows.length>=100} onClick={()=>{if(!name.trim()){setError('プラン名を入力してください。');return;}if(onSave?.(name.trim(),sourceId)){setError('');}}}>別プランとして保存</Button></Card></div>
  <Note><b>プランを切り替えても、物件の基本条件は共通です</b><p>家賃・費用などの物件情報を編集すると、参照する各プランに影響します。計画だけで比較したい変更は、計画固有の設定を使ってください。</p></Note>
 </div>;
}
export function PlanManagement40DataPage(){
 const c=useData(),router=useRouter(),data=c.data!;
 const plans=data.portfolio.purchasePlans??[],selected=plans.find(x=>x.id===data.portfolio.selectedPurchasePlanId)??plans[0];
 const rows=useMemo(()=>plans.map(p=>{const result=calculateV2PurchaseResults(data,p.plan).result;return {id:p.id,name:p.name,count:p.plan.items.length,period:result?`${result.startYear}〜${result.endYear}年`:p.plan.items.length?'計算条件を確認':'—'};}),[data]);
 const choose=(id:string)=>c.edit('portfolio',p=>{const entry=p.purchasePlans?.find((x:NamedPurchasePlan)=>x.id===id);if(entry){p.selectedPurchasePlanId=id;p.purchasePlan=structuredClone(entry.plan);}});
 return <PlanManagement40Frame rows={rows} selectedId={selected?.id} onOpen={id=>{choose(id);if(c.save())router.push('/v2/purchase-plan');}} onSave={(name,sourceId)=>{if(plans.length>=100)return false;const source=sourceId?plans.find(p=>p.id===sourceId):undefined;if(sourceId&&!source)return false;const next:NamedPurchasePlan={id:crypto.randomUUID(),name,plan:source?structuredClone(source.plan):{forecast:'optimistic',items:[]}};c.edit('portfolio',p=>{p.purchasePlans??=[];p.purchasePlans.push(next);p.selectedPurchasePlanId=next.id;p.purchasePlan=structuredClone(next.plan);});return c.save();}} onRename={(id,name)=>{if(!name.trim())return;c.edit('portfolio',p=>{const entry=p.purchasePlans.find((x:NamedPurchasePlan)=>x.id===id);entry.name=name;});}} onDelete={id=>{const row=plans.find(p=>p.id===id);if(!row||!window.confirm(`「${row.name}」を削除しますか？`))return;c.edit('portfolio',p=>{p.purchasePlans=p.purchasePlans.filter((x:NamedPurchasePlan)=>x.id!==id);const next=p.purchasePlans.find((x:NamedPurchasePlan)=>x.id===p.selectedPurchasePlanId)??p.purchasePlans[0];if(next){p.selectedPurchasePlanId=next.id;p.purchasePlan=structuredClone(next.plan);}else{delete p.selectedPurchasePlanId;delete p.purchasePlan;}});c.save();}}/>;
}
export function PlanManagement40Preview(){return <PlanManagement40Frame preview selectedId="a" rows={[{id:'a',name:'段階購入・3物件プラン',count:3,period:'2026〜2056年',updated:'2026/11/25 14:32'},{id:'b',name:'繰上返済なしで比較',count:3,period:'2026〜2056年',updated:'2026/11/25 14:10'},{id:'c',name:'2物件で保有する案',count:2,period:'2026〜2050年',updated:'2026/11/24 16:40'}]}/>;}
