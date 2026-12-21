'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {CalendarDays} from 'lucide-react';
import {insuranceMonthly,changeInsurancePeriod,type InsuranceBilling} from '../../../periodCosts';
import {operatingCosts,estimateCosts} from '../../../calculator';
import {withSharedFinance,selectedManagementCompany} from '../../../portfolio';
import {useData} from '../../common/data/DataContext';
import {Input,Check,Fold} from '../../common/ui/Inputs';
import {Button} from '../../common/ui/components';
import {useProperty,CostOverrides} from '../../common/forms/PropertyDataPage';

// Keep the native select as the value/keyboard control; render the expanded menu
// in the document so the same candidates are readable at narrow widths.
export function ConditionChoice({label,value,options,onChange,id,optional=false}:{label:string;value:any;options:readonly (string|readonly [string,string])[];onChange:(v:any)=>void;id?:string;optional?:boolean}){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),list=useId();
 const pairs=options.map(o=>typeof o==='string'?[o,o]:o),items=[...(optional?[['','未登録']]:[]),...pairs];
 if(value!=null&&!items.some(p=>p[0]===String(value)))items.unshift([String(value),`${value}（登録値）`]);
 useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);},[open]);
 return <div ref={root} className="v2-condition-choice" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector('select')?.focus();}}}><label className="v2-field"><span>{label}</span><select aria-label={label} data-saved-path={id} aria-controls={list} aria-expanded={open} value={String(value??'')} onMouseDown={e=>{e.preventDefault();e.currentTarget.focus();setOpen(!open);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setOpen(!open);}}} onChange={e=>{onChange(e.target.value===''?undefined:e.target.value);setOpen(false);}}>{items.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>{open&&<div id={list} role="listbox" aria-label={`${label}の候補`} className="v2-condition-options">{items.map(([v,l])=><button type="button" role="option" aria-selected={v===String(value??'')} key={v} onClick={()=>{onChange(v===''?undefined:v);setOpen(false);root.current?.querySelector('select')?.focus();}}>{l}<span>{v===String(value??'')?'✓':''}</span></button>)}</div>}</div>;
}

export function ConstructionMonth({year,month,onChange}:{year?:number;month?:number;onChange:(y:number|undefined,m:number|undefined)=>void}){
 const [open,setOpen]=useState(false),[calendarYear,setCalendarYear]=useState(year??new Date().getFullYear());
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{setCalendarYear(year??new Date().getFullYear());},[year]);
 return <div ref={root} className="v2-form v2-construction-month" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus();}}}><Input label="建築年月" type="month" value={year&&month?`${year}-${String(month).padStart(2,'0')}`:''} onChange={v=>{if(!v)onChange(undefined,undefined);else{const [y,m]=v.split('-').map(Number);onChange(y,m);}}}/>{year&&month===undefined&&<><Input label="建築年（月未登録）" numeric integer min={1000} max={9999} value={year} unit="年" onChange={v=>onChange(v,undefined)}/><small>月未登録。月を選ぶまで１月へ置き換えません。</small></>}<button type="button" className="v2-button" aria-label="建築年月の年・月カレンダーを開く" aria-expanded={open} onClick={()=>setOpen(!open)}><CalendarDays size={18}/> 年・月を選択</button>{open&&<div className="v2-month-calendar"><label className="v2-field"><span>カレンダーの年</span><select aria-label="カレンダーの年" value={calendarYear} onChange={e=>setCalendarYear(Number(e.target.value))}>{Array.from({length:9000},(_,i)=>i+1000).map(y=><option key={y} value={y}>{y}年</option>)}</select></label><div className="v2-grid three">{Array.from({length:12},(_,i)=>i+1).map(m=><button type="button" className="v2-button" aria-pressed={year===calendarYear&&month===m} key={m} onClick={()=>{onChange(calendarYear,m);setOpen(false);}}>{m}月</button>)}</div><small>日にちの入力は不要です。</small></div>}<small className="v2-muted">直接入力と年・月カレンダーで選択できます。</small></div>;
}

export function ConditionSaveStatus(){
 const c=useData(),invalid=Object.values(c.invalid).some(Boolean),conflict=/競合|別の|別画面|変更されています/.test(c.error),message=invalid?'入力内容を確認してください':conflict?'別の画面で変更されています':c.error?'保存できませんでした':c.dirty?'保存中':'保存済み';
 return <div className={`v2-condition-save-status ${c.error||invalid?'v2-warning':''}`} role="status"><strong>{message}</strong>{(invalid||c.error)&&<p>{c.error||'入力エラーを修正すると自動保存します。'} 入力中の内容は保持しています。</p>}{(c.error||invalid)&&<Button onClick={c.reset}>保存済みデータを再読込</Button>}</div>;
}

export function ConditionPeriodicCosts(){
 const c=useProperty(),{f,set}=c,p=c.data!.portfolio;
 const property=withSharedFinance(f,p.finance,selectedManagementCompany(p),c.data!.projection.startYear??2026,p.repairTargets),costs=operatingCosts(property),estimates=estimateCosts(property);
 const invalid=Object.values(c.invalid).some(Boolean),amount=(n:number)=>invalid||!Number.isFinite(n)?'—':Math.round(n).toLocaleString('ja-JP');
 function reset(keys:string[],field?:string){c.edit('portfolio',p=>{const f=p.properties.find((x:any)=>x.id===c.entry.id).facts;for(const k of keys)delete f.costs[k];if(field)delete f[field];});}
 const billing=f.insuranceBilling;
 return <><Fold title="火災・地震保険" open><Check label="保険料を指定する" value={!!billing} onChange={v=>set('insuranceBilling',v?{amount:costs.insurance,period:'month',years:1}:undefined)}/>{billing?<div className="v2-grid two"><ConditionChoice label="保険料の入力単位" value={billing.period} options={[["month","月額"],["year","年額"],["multiYear","複数年の総額"]]} onChange={v=>set('insuranceBilling',changeInsurancePeriod(billing,v as InsuranceBilling['period']))}/><Input id="facts.insuranceBilling.amount" label="保険料" value={billing.amount} numeric max={1e9} errors={{range:'0〜1,000,000,000円の範囲で入力してください。'}} unit="円" onChange={v=>set('insuranceBilling',{...billing,amount:v})}/>{billing.period==='multiYear'&&<Input id="facts.insuranceBilling.years" label="保険料の対象年数" value={billing.years} numeric integer min={1} max={100} errors={{required:'対象年数を入力してください。',integer:'対象年数は整数で入力してください。',range:'1〜100年の範囲で入力してください。'}} unit="年" onChange={v=>set('insuranceBilling',{...billing,years:v})}/>}</div>:<CostOverrides keys={['insurance']}/>}<Input label="保険料の月額換算" value={amount(billing?insuranceMonthly(billing):costs.insurance)} unit="円／月" readOnly/>{billing&&billing.amount>1e9&&<p className="v2-warning">登録済みの範囲外値を保持しています。読込時に削除・0円置換しません。</p>}<Button onClick={()=>reset(['insurance'],'insuranceBilling')}>保険料を概算値に戻す</Button><small className="v2-muted">概算：{estimates.insurance.toLocaleString('ja-JP')}円／月。単位の切替は同じ月額換算になるよう総額を変換します。対象年数だけの変更では総額を保持します。支払は月額換算×60か月を開始時と60か月ごとに計上します。</small></Fold><Fold title="固定資産税・都市計画税" open><div className="v2-grid two"><Input id="facts.propertyTaxAnnual" label="固定資産税・都市計画税（年額）" value={f.propertyTaxAnnual} numeric optional unit="円／年" onChange={v=>set('propertyTaxAnnual',v)}/><Input label="固定資産税の月額換算" value={amount(costs.tax)} unit="円／月" readOnly/></div>{f.propertyTaxAnnual===undefined&&<CostOverrides keys={['tax']}/>}<Button onClick={()=>reset(['tax'],'propertyTaxAnnual')}>固定資産税を概算値に戻す</Button><small className="v2-muted">年額÷12。既存の支払時期は５月・６月・12月・翌３月です。月額確保と実支払を二重計上しません。</small></Fold><Fold title="その他の費用" open><label className="v2-field"><span>費用の内容</span><textarea aria-label="費用の内容" data-saved-path="facts.otherCostDescription" value={f.otherCostDescription??''} onChange={e=>set('otherCostDescription',e.target.value)}/></label><Button onClick={()=>reset(['other'])}>概算値に戻す</Button><small className="v2-muted">金額は基本情報の「その他の費用」と同じ保存値です。管理組合への修繕積立金、オーナーの内部メンテ積立とは区別します。</small></Fold></>;
}
