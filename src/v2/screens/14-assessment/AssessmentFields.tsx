'use client';
import {useEffect,useId,useRef,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import type {PropertyAssessment,fundingForecast} from '../../../propertyAssessment';

export function AssessmentText({id,label,displayLabel,value,onChange}:{id:string;label:string;displayLabel?:string;value?:string;onChange:(v:string)=>void}){
 return <label className="v2-field"><span>{displayLabel??label}</span><textarea aria-label={label} data-saved-path={id} rows={2} placeholder={id.endsWith('.note')?'資料名・確認した事実・追加確認事項など':undefined} value={value??''} onChange={e=>onChange(e.target.value)}/></label>;
}
export function AssessmentFold({id,title,detail,open,onToggle,children}:{id:string;title:string;detail:string;open:boolean;onToggle:()=>void;children:ReactNode}){
 return <details className="v2-card v2-assessment-fold" data-assessment-section={id} open={open}><summary onClick={e=>{e.preventDefault();onToggle();}}><h2>{title}</h2><p className="v2-muted">{detail}</p></summary><div className="v2-assessment-fold-body">{children}</div></details>;
}
export function FundingResultDialog({name,fund,forecast,onClose}:{name:string;fund:NonNullable<PropertyAssessment['funding']>;forecast:NonNullable<ReturnType<typeof fundingForecast>>;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;ref.current?.showModal();return()=>{ref.current?.close();previous?.focus();};},[]);
 return createPortal(<dialog ref={ref} className="v2-assessment-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}><div className="v2-assessment-work-heading"><h2 id={id}>長期資金計画の計算結果</h2><button type="button" aria-label="資金計画の結果を閉じる" onClick={onClose}>×</button></div>
  <p>{name} ／ {fund.basis==='building'?'管理組合・建物全体':'この物件の所有者負担分'} ／ 基準年{fund.startYear}年 ／ 計画期間{fund.years}年</p>
  <div className="v2-note"><b>長期資金計画の結果</b><p>{forecast.ready?'資料・計画確認済み':'資料・計画は未確認'}</p><p>最少残高 {Math.round(forecast.min).toLocaleString('ja-JP')}円</p><p>最初の不足 {forecast.shortage??'なし'}</p><p>期間外工事 {forecast.outside}件</p></div>
  <div className="v2-actions"><button type="button" onClick={onClose}>閉じる</button></div>
 </dialog>,document.body);
}
