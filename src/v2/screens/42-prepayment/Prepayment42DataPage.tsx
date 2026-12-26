"use client";
import {useEffect,useMemo,useState} from 'react';
import {Button,Card,Field,Note} from '../../common/ui/components';
import {PageIntro} from '../../common/ui/PreviewParts';
import {useData} from '../../common/data/DataContext';
import {PrepaymentCard,prepaymentDraftErrors,type Draft} from './PrepaymentDesignPage';
import {calculateV2PurchaseResults} from '../../../v2PurchaseResults';
import {prepaymentSummary,validPrepayments,type PlanPrepayment,type PrepaymentExecution} from '../../../prepaymentTypes';
import type {MultiInvestment} from '../../../multiInvestment';
import type {NamedPurchasePlan} from '../../../purchasePlan';

const date=(year:number,month:number)=>`${year}-${String(month).padStart(2,'0')}`;
const yen=(n:number|null|undefined)=>n==null?'—':Math.round(n).toLocaleString('ja-JP');
function draft(event:PlanPrepayment):Draft{return {id:event.id,target:event.targetPropertyId,funding:event.funding,source:event.sourcePropertyId??'',kind:event.propertySource??'sale',date:date(event.year,event.month),amount:event.amount===null?'0':String(event.amount/10000),repeat:event.repeat??false,endEnabled:event.endYear!==undefined,end:date(event.endYear??event.year+1,event.endMonth??event.month),changed:false,zero:false,breakdown:false};}
function eventFromDraft(d:Draft,base?:PlanPrepayment):PlanPrepayment{
 if(base){const previous=draft(base);if((['target','funding','source','kind','date','amount','repeat','endEnabled','end'] as const).every(key=>d[key]===previous[key]))return base;}
 const [year,month]=d.date.split('-').map(Number),[endYear,endMonth]=d.end.split('-').map(Number);
 const event:PlanPrepayment={...(base??{year,month,amount:0}),id:d.id,targetPropertyId:d.target,funding:d.funding};
 if(d.funding==='owner')return {...event,year,month,amount:Number(d.amount)*10000,repeat:d.repeat,endYear:d.repeat&&d.endEnabled?endYear:undefined,endMonth:d.repeat&&d.endEnabled?endMonth:undefined};
 return {...event,sourcePropertyId:d.source,propertySource:d.kind,...(d.kind==='scheduled'?{}:{amount:null,repeat:d.kind==='rent',endYear:undefined,endMonth:undefined})};
}
function Results({event,index,result,error}:{event:PlanPrepayment;index:number;result:MultiInvestment|null;error:string}){
 const n=index+1,summary=prepaymentSummary(event.id,result?.prepayments??[]),source=result?.components.find(c=>c.id===event.sourcePropertyId),first=summary.logs[0],last=summary.logs.at(-1),sale=summary.sale;
 const value=(label:string,v:string,unit='')=><Field key={`${label}:${v}`} label={`繰上返済${n} ${label}`} displayLabel={label} value={v} unit={unit} readOnly/>;
 if(error||!result)return <Note><b>充当額を計算できません</b><p>{error||'購入計画の条件を確認してください。'}</p></Note>;
 if(event.propertySource==='scheduled')return <><Note><b>旧指定月方式の登録値を保持しています</b><p>実行年月：{event.year}年{event.month}月／{event.repeat?'毎月':'１回'}／返済額上限：{event.amount===null?'利用可能額の全額':`${yen(event.amount)}円`}。この画面では旧方式の日時・上限額を変更しません。</p></Note>{value('返済に充当する金額',yen(summary.total),'円')}</>;
 const stamp=(log:PrepaymentExecution|undefined)=>log?`${log.year}/${String(log.month).padStart(2,'0')}`:'試算期間内の充当なし';
 if(event.propertySource==='rent')return <><div className="v2-grid two">{value('充当開始予定',stamp(summary.paid[0]??first))}{value('充当終了予定',stamp(summary.paid.at(-1)??last))}</div>{value('返済に充当する金額（充当総額）',yen(summary.total),'円')}<div className="v2-grid two">{value('月額の範囲',summary.minimum===null?'—':`${yen(summary.minimum)}〜${yen(summary.maximum)}`,'円／月')}{value('実行回数',String(summary.paid.length),'回')}</div><p className="v2-muted">家賃収入から毎月の支払い・必要な留保を除いた利用可能な残額を充当します。</p>{!summary.paid.length&&<Note><b>算定済みの充当額0円</b><p>{first?.reason??'試算期間内の充当なし'}</p></Note>}</>;
 const saleDate=source?`${source.saleYear}/${String(source.saleMonth).padStart(2,'0')}`:'—';
 return <><div className="v2-grid two">{value('資金元の売却年月',saleDate)}{value('充当予定年月',stamp(first))}{value('資金元の売却手取り',yen(summary.saleAvailable),'円')}{value('返済に充当する金額',yen(summary.total),'円')}</div><p className="v2-muted">売却諸費用・残債・税金等を差し引いた売却手取りを充当。返済先の残債が上限です。</p>{!summary.total&&<Note><b>算定済みの充当額0円</b><p>{first?.reason??'試算期間内の充当なし'}{first?.targetSaleDate?`。返済先の売却年月：${first.targetSaleDate.year}年${first.targetSaleDate.month}月。`:''}</p></Note>}<Button href="/v2/purchase-plan#purchase-schedule">購入・売却の予定を確認 →</Button><details className="v2-prepayment-breakdown"><summary>売却手取りの計算内訳</summary><div className="v2-detail-table"><table><thead><tr><th>項目</th><th>金額（円）</th><th>計算・判断</th></tr></thead><tbody>{[
 ['売却価格',sale?.price,'個別シミュレーションの売却条件'],['売却諸費用・譲渡税',sale?sale.expenses+sale.tax:null,'売却諸費用＋譲渡税'],['資金元の残債精算',sale?.loan,'資金元のローンを先に返済'],['他の返済先への充当済み額',sale?.alreadyApplied,'既存計算の参照値'],['売却手取り',summary.saleAvailable,'他の返済先への充当済み額を控除後'],['返済先の充当前残債',first?.balanceBefore,'充当月の判定用'],['実際の充当額',summary.total,'既存の充当計算結果'],['今回の未充当額',sale&&summary.saleAvailable!==null?Math.max(0,summary.saleAvailable-summary.total):null,'売却手取り−実際の充当額']
 ].map(([label,amount,note])=><tr key={String(label)}><th>{label}</th><td>{yen(amount as number|null)}</td><td>{note}</td></tr>)}</tbody></table></div></details></>;
}
function Editor({selected}:{selected:NamedPurchasePlan}){
 const c=useData(),data=c.data!,p=data.portfolio,properties=selected.plan.items.map(i=>i.propertyId),labels=Object.fromEntries(p.properties.map(e=>[e.id,e.facts.name]));
 const [rows,setRows]=useState(()=>selected.plan.prepayments?.map(draft)??[]),[revision,setRevision]=useState(0),[invalid,setInvalid]=useState('');
 useEffect(()=>()=>c.report('prepayment42',''),[]);
 const calculation=useMemo(()=>calculateV2PurchaseResults(data,invalid?undefined:selected.plan),[data,selected.plan,invalid]);
 function update(next:Draft[]){setRows(next);const converted=next.map(d=>eventFromDraft(d,selected.plan.prepayments?.find(e=>e.id===d.id)));const error=next.some(d=>Object.values(prepaymentDraftErrors(d)).some(Boolean)||!properties.includes(d.target)||d.funding==='property'&&!properties.includes(d.source))||!validPrepayments(converted)?'入力エラーを修正すると保存・再計算します。':'';setInvalid(error);c.report('prepayment42',error);if(!error)c.edit('portfolio',portfolio=>{const entry=portfolio.purchasePlans.find((x:NamedPurchasePlan)=>x.id===selected.id);entry.plan.prepayments=converted;portfolio.selectedPurchasePlanId=selected.id;portfolio.purchasePlan=structuredClone(entry.plan);});}
 const reset=()=>{c.reset();setRows(selected.plan.prepayments?.map(draft)??[]);setRevision(v=>v+1);setInvalid('');c.report('prepayment42','');};
 return <div className="v2-prepayment-page v2-prepayment42-live"><PageIntro title="繰上返済・物件間の資金充当" description="返済先・原資・実行時期を設定し、計画内の資金充当を確認します。" back="/v2/purchase-plan" backLabel={`購入計画へ戻る / ${selected.name}`}/><Card><b className="v2-badge">この購入計画</b><h3>{selected.name}</h3><label className="v2-field"><span>返済方式</span><select aria-label="返済方式" value="reduce" onChange={()=>{}}><option value="reduce">返済額軽減型</option></select></label><p className="v2-muted v2-prepayment-method-note">返済額軽減型：返済期限（完済予定）は変えず、繰上返済の翌月から毎月の返済額を見直します。</p></Card>
 {!rows.length&&<Card><p>繰上返済の設定はありません。</p></Card>}
 {rows.map((row,i)=><PrepaymentCard key={`${row.id}:${revision}`} row={row} index={i} properties={properties} labels={labels} onChange={patch=>update(rows.map(d=>d.id===row.id?{...d,...patch,changed:true}:d))} onDelete={()=>update(rows.filter(d=>d.id!==row.id))} results={<Results event={eventFromDraft(row,selected.plan.prepayments?.find(e=>e.id===row.id))} index={i} result={calculation.result} error={invalid||calculation.error}/>}/>)}
 <Button className="v2-prepayment-add" disabled={!properties.length||rows.length>=100} onClick={()=>{const year=data.projection.startYear??2026;update([...rows,draft({id:crypto.randomUUID(),targetPropertyId:properties[0],funding:'owner',year,month:1,amount:0})]);}}>＋ 繰上返済を追加</Button>
 <div className="v2-actions v2-detail-gap"><Button primary disabled={!!invalid} onClick={()=>c.save()}>この購入計画に保存</Button><Button onClick={reset}>キャンセル</Button><Button href="/v2/purchase-plan">購入計画へ戻る</Button></div><p className="v2-muted">有効な変更は自動保存されます。キャンセルは保存済みデータを再読込し、未保存の入力を破棄します。</p>{invalid&&<p role="alert" className="v2-prepayment-error">{invalid}</p>}
 </div>;
}
export function Prepayment42DataPage(){const c=useData(),p=c.data!.portfolio,selected=p.purchasePlans?.find(x=>x.id===p.selectedPurchasePlanId)??p.purchasePlans?.[0];return selected?<Editor key={`${selected.id}:${c.revision}`} selected={selected}/>:<div className="v2-prepayment-page"><PageIntro title="繰上返済・物件間の資金充当" description="購入計画を作成し、物件を追加してください。" back="/v2/purchase-plan" backLabel="購入計画へ戻る"/></div>;}


