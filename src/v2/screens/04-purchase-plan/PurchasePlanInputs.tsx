'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {CalendarDays} from 'lucide-react';
import {useData} from '../../common/data/DataContext';

// Independent inline lists allow the forecast/property/rate candidates to be
// inspected together. The select retains native keyboard value selection.
export function PlanChoice({label,value,options,onChange}:{label:string;value:unknown;options:readonly (readonly [string,string])[];onChange:(value:string)=>void}){
 const [open,setOpen]=useState(false),list=useId(),root=useRef<HTMLDivElement>(null);
 const pairs=options.some(([key])=>key===String(value??''))?options:[[String(value??''),`${value??'未選択'}（登録値）`] as const,...options];
 return <div ref={root} className="v2-plan-choice" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector('select')?.focus();}}}>
  <label className="v2-field"><span>{label}</span><select aria-label={label} value={String(value??'')} aria-expanded={open} aria-controls={list} onMouseDown={e=>{e.preventDefault();e.currentTarget.focus();setOpen(v=>!v);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setOpen(v=>!v);}}} onChange={e=>{onChange(e.target.value);setOpen(false);}}>{pairs.map(([key,text])=><option key={key} value={key}>{text}</option>)}</select></label>
  {open&&<div id={list} className="v2-plan-options" role="listbox" aria-label={`${label}の候補`}>{pairs.map(([key,text])=><button type="button" role="option" aria-selected={key===String(value)} key={key} onClick={()=>{onChange(key);setOpen(false);root.current?.querySelector('select')?.focus();}}>{text}{key===String(value)&&<span>✓</span>}</button>)}</div>}
 </div>;
}

export function PlanMonth({label,year,month,onChange,sale=false,registered,onInvalidChange}:{label:string;year:number;month:number;onChange:(year:number,month:number)=>void;sale?:boolean;registered?:{year:number;month:number};onInvalidChange?:(invalid:boolean)=>void}){
 const c=useData(),id=useId(),ref=useRef<HTMLInputElement>(null),[open,setOpen]=useState(false),[calendarYear,setCalendarYear]=useState(year||2026);
 const format=(y:number,m:number)=>y&&m?`${y}/${String(m).padStart(2,'0')}`:'';
 const [text,setText]=useState(()=>format(year,month)),invalidCallback=useRef(onInvalidChange);
 invalidCallback.current=onInvalidChange;
 useEffect(()=>{setText(format(year,month));if(year)setCalendarYear(year);},[year,month,c.revision]);
 const parse=(value:string)=>value.match(/^(\d{4})[/-](\d{1,2})$/);
 const parsed=parse(text),maxYear=sale?2350:2300;
 const error=!text?'年月を入力してください。':!parsed||Number(parsed[1])<1900||Number(parsed[1])>maxYear||Number(parsed[2])<1||Number(parsed[2])>12?`年は1900〜${maxYear}年、月は1〜12で入力してください。`:'';
 useEffect(()=>{c.report(id,error?`${label}：${error}`:'');invalidCallback.current?.(!!error);return()=>c.report(id,'');},[id,error,label]);
 const commit=(y:number,m:number)=>{setText(format(y,m));setCalendarYear(y);onChange(y,m);};
 return <div className="v2-plan-month" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);ref.current?.focus();}}}>
  <label className="v2-field"><span>{label}</span><div className="v2-input-wrap"><input ref={ref} aria-label={label} aria-invalid={!!error} aria-describedby={error?id:undefined} placeholder="YYYY/MM" value={text} onFocus={e=>e.currentTarget.select()} onChange={e=>{const value=e.target.value;setText(value);const match=parse(value);if(match){const y=Number(match[1]),m=Number(match[2]);if(y>=1900&&y<=maxYear&&m>=1&&m<=12)onChange(y,m);}}}/><button type="button" className="v2-month-picker" aria-label={`${label}をカレンダーで選択`} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><CalendarDays size={18}/></button></div>{error&&<small id={id} role="alert" className="v2-warning">{error}</small>}</label>
  {registered&&(error||text!==format(registered.year,registered.month))&&<button type="button" className="v2-button" onClick={()=>commit(registered.year,registered.month)}>購入時期を登録値に戻す</button>}
  {open&&<div className="v2-month-calendar"><label className="v2-field"><span>カレンダーの年</span><select aria-label={`${label}の年`} value={calendarYear} onChange={e=>setCalendarYear(Number(e.target.value))}>{Array.from({length:maxYear-1899},(_,i)=>1900+i).map(y=><option key={y} value={y}>{y}年</option>)}</select></label><div className="v2-plan-months">{Array.from({length:12},(_,i)=>i+1).map(m=><button type="button" key={m} aria-pressed={year===calendarYear&&month===m} onClick={()=>{commit(calendarYear,m);setOpen(false);ref.current?.focus();}}>{m}月</button>)}</div></div>}
 </div>;
}
