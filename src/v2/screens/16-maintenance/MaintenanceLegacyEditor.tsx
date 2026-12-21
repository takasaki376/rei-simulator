'use client';
import {useEffect,useRef,useState} from 'react';
import {CalendarDays} from 'lucide-react';
import type {RepairEvent} from '../../../repairPlan';
import {propertyForecasts,selectedForecast} from '../../../portfolio';
import {useProperty} from '../../common/forms/PropertyDataPage';
import {Input,Check} from '../../common/ui/Inputs';
import {Button,Note} from '../../common/ui/components';

function LegacyMonth({label,year,month,after,onChange}:{label:string;year:number;month:number;after?:number;onChange:(year:number,month:number)=>void}){
 const c=useProperty(),value=`${year}-${String(month).padStart(2,'0')}`,[draft,setDraft]=useState(value),ref=useRef<HTMLInputElement>(null);
 useEffect(()=>setDraft(value),[value,c.revision]);
 const match=/^(\d{4})-(\d{2})$/.exec(draft),y=Number(match?.[1]),m=Number(match?.[2]);
 const error=!match||y<1900||y>2300||m<1||m>12?'1900年1月〜2300年12月の年月を入力してください。':after!==undefined&&y*12+m<=after?'2回目は初回より後の年月を指定してください。この2回目は計算対象外です。':'';
 useEffect(()=>{c.report(label,error);return()=>c.report(label,'');},[label,error]);
 return <label className="v2-field"><span>{label}</span><div className="v2-input-wrap"><input ref={ref} aria-label={label} type="month" min="1900-01" max="2300-12" value={draft} aria-invalid={!!error} onChange={e=>{const text=e.target.value;setDraft(text);const parts=/^(\d{4})-(\d{2})$/.exec(text);if(parts){const year=Number(parts[1]),month=Number(parts[2]);if(year>=1900&&year<=2300&&month>=1&&month<=12&&(after===undefined||year*12+month>after))onChange(year,month);}}}/><button type="button" className="v2-month-picker" aria-label={`${label}をカレンダーで選択`} onClick={()=>{try{ref.current?.showPicker();}catch{ref.current?.focus();}}}><CalendarDays size={18}/></button></div><small className="v2-muted">1900年1月〜2300年12月・月末支払い</small>{error&&<small className="v2-warning" role="alert">{error} 保存済みの年月は保持します。</small>}</label>;
}
export function MaintenanceLegacyEditor(){
 const c=useProperty(),events=c.f.repairEvents??[],p=c.data!.portfolio,settings=propertyForecasts(p,c.entry,c.data!.projection)[selectedForecast(c.entry)],startYear=settings.startYear??2026,startMonth=c.f.purchaseTerms?Number(c.f.purchaseTerms.date.slice(5,7)):1,start=startYear*12+startMonth,end=start+Math.min(settings.horizon*12,settings.saleAfterMonths??Infinity)-1;
 function edit(id:string,patch:Partial<RepairEvent>){c.set('repairEvents',events.map(e=>e.id===id?{...e,...patch}:e));}
 const period=(year:number,month:number)=>{const time=year*12+month;return time<start?<Note><b>計算対象外・入力値保持</b><p>試算開始前の予定のため、積立・支払いの計算対象外です。</p></Note>:settings.saleAfterMonths!==undefined&&time>start+settings.saleAfterMonths-1?<Note><b>計算対象外・入力値保持</b><p>売却月より後の予定のため、積立・支払いの計算対象外です。</p></Note>:time>end?<Note><b>表示期間外・入力値保持</b><p>実施月は試算表示期間より後です。積立は既存の計画計算に従います。</p></Note>:time===end?<Note>試算・売却期間の最終月の予定です。期間内として計算します。</Note>:null;};
 return <details className="v2-card v2-maintenance-fold v2-legacy-section" data-maintenance-legacy><summary><h2>旧メンテ予定（互換設定）</h2><p className="v2-positive"><b>この物件専用 ／ 登録済み{events.length}件</b></p><p className="v2-muted">{events.length?events.map(e=>e.name).join('、'):'旧メンテ予定は登録されていません。'}</p></summary>
 <div className="v2-legacy-body"><p className="v2-muted">以前に登録した、この物件専用の予定です。共通マスターの周期計画とは別に保持しています。新しい予定は共通メンテ対象マスターで設定してください。</p><p className="v2-muted">既存予定は最大200件を保持します。予定ごとに初回と2回目をまとめて表示します。年月は1900年1月〜2300年12月。ブラウザ標準の月選択を使用します。</p><Button href="/v2/settings/maintenance-master">共通メンテ対象マスターへ →</Button>
 <Note><b>対象期間</b><p>試算開始 {startYear}年{startMonth}月 ／ 試算・売却期間の最終月 {Math.floor((end-1)/12)}年{(end-1)%12+1}月</p></Note>
 {events.map((e,i)=><section key={e.id} className="v2-maintenance-panel v2-legacy-row"><h3>予定 {i+1}　{e.name}</h3><label className="v2-field"><span>メンテ内容・メモ</span><textarea aria-label={`予定${i+1} 内容`} value={e.name} onChange={v=>edit(e.id,{name:v.target.value})}/></label>
 <div className="v2-grid two"><div><LegacyMonth label={`予定${i+1} 初回の実施年月`} year={e.year} month={e.month} onChange={(year,month)=>edit(e.id,{year,month})}/>{period(e.year,e.month)}</div><Input label={`予定${i+1} 初回のメンテ費用`} value={e.amount} numeric integer max={1e10} unit="円" onChange={amount=>edit(e.id,{amount})}/></div>
 <Check label={`予定${i+1} ２回目を設定`} value={!!e.second} onChange={v=>edit(e.id,{second:v?{year:Math.min(2300,e.year+15),month:e.month}:undefined})}/>
 {e.second&&<div className="v2-grid two"><div><LegacyMonth label={`予定${i+1} ２回目の実施年月`} year={e.second.year} month={e.second.month} after={e.year*12+e.month} onChange={(year,month)=>edit(e.id,{second:{...e.second,year,month}})}/>{e.second.year*12+e.second.month>e.year*12+e.month&&period(e.second.year,e.second.month)}</div><div><Input label={`予定${i+1} ２回目のメンテ費用（空欄は初回と同額）`} value={e.second.amount??e.amount} numeric integer optional max={1e10} unit="円" onChange={amount=>edit(e.id,{second:{...e.second!,amount}})}/><small className="v2-muted">{e.second.amount===undefined?`初回と同額（${e.amount.toLocaleString('ja-JP')}円）を参照。`: '個別指定額を保持しています。'}空欄に戻すと初回を参照します。</small></div></div>}
 <button type="button" className="v2-maintenance-delete" aria-label={`予定${i+1}を削除`} onClick={()=>c.set('repairEvents',events.filter(x=>x.id!==e.id))}>予定 {i+1}「{e.name}」を削除</button></section>)}
 <Button disabled={events.length>=200} onClick={()=>c.set('repairEvents',[...events,{id:crypto.randomUUID(),name:'新しいメンテ予定',year:Math.min(2300,Math.max(1900,startYear)),month:startMonth,amount:0}])}>メンテ予定を追加</Button>
 <p className="v2-muted">2回目を新たにONにすると初回の15年後・同月（2300年が上限）を設定します。金額未指定は初回と同額です。</p>
 <p className="v2-muted">初回は試算開始月から初回実施月まで、同じ予定の2回目は初回支払いの翌月から積み立てます。別の予定は独立して合算します。既存の積立開始月・積立期間・経費属性も保持します。</p>
 <Note><b>旧予定の互換仕様</b><p>内部積立はCFからBSへの資金移動です。支払い時は積立を先に取り崩し、不足分だけCFへ追加計上します。PLは既存の実費計算を維持します。内部積立と実費を二重に差し引きません。</p></Note><p className="v2-muted">共通マスターへ同じメンテを設定した場合は、重複を確認して旧予定を削除してください。</p>
 </div></details>;
}
