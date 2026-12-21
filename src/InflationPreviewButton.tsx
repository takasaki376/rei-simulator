import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {CircleAlert} from 'lucide-react';
import type {Property,ProjectionSettings} from './calculator';
import {inflationPreview} from './inflationPreview';

export function InflationPreviewButton({property,settings,index}:{property:Property;settings:ProjectionSettings;index:number}){
 const [open,setOpen]=useState(false),label=`費用インフレの期間${index+1}の計算結果`;
 return <><button type="button" className="schedule-preview-button" aria-label={label} title={label} onClick={()=>setOpen(true)}><CircleAlert size={19}/></button>{open&&<Preview property={property} settings={settings} index={index} label={label} onClose={()=>setOpen(false)}/>}</>;
}
function Preview({property,settings,index,label,onClose}:{property:Property;settings:ProjectionSettings;index:number;label:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null,dialog=ref.current;dialog?.showModal();return()=>{dialog?.close();previous?.focus();};},[]);
 const {errors,rows,base}=inflationPreview(property,settings,index),money=(n:number)=>`${Math.round(n).toLocaleString('ja-JP')} 円`;
 return createPortal(<dialog ref={ref} className="year-statement-dialog schedule-preview-dialog inflation-preview-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}><div className="year-statement-header"><h2 id={id}>{label}</h2><button type="button" className="statement-close" aria-label="インフレの計算結果を閉じる" onClick={onClose}>×</button></div>
  <p><strong>対象物件：{property.name||'名称未設定'}</strong></p><p className="fine-print">試算開始年（{settings.startYear??2026}年）の月額：管理費 {money(base.management)} ／ 修繕積立金 {money(base.reserve)}。前の期間の改定を引き継ぎ、選択中の物件の登録金額で計算します。</p><p className="fine-print">すべて月額です。設定は全物件共通ですが、表示金額はこの物件のものです。改定は１月に適用し、試算初年は登録額のままです。売却による支払停止とは分けて、試算期間内の上がり方を表示します。管理委託費・メンテ積立金は対象外です。</p>
  {errors.length?<p role="alert">{errors.join(' ')}</p>:rows.length?<div className="comparison-scroll schedule-preview-scroll"><table><thead><tr>{['適用年月','改定対象','管理費（改定前）','管理費（月額）','修繕積立金（改定前）','修繕積立金（月額）','月額合計'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.year}><th>{r.year}年１月</th><td>{r.initial?'試算開始時':r.managementReview&&r.reserveReview?'両方':r.managementReview?'管理費':r.reserveReview?'修繕積立金':'期間開始時（据置）'}</td><td>{r.initial?'—':money(r.managementBefore)}</td><td>{money(r.management)}</td><td>{r.initial?'—':money(r.reserveBefore)}</td><td>{money(r.reserve)}</td><td>{money(r.management+r.reserve)}</td></tr>)}</tbody></table></div>:<p>この設定行は試算期間と重なっていないため、適用結果はありません。</p>}
  <div className="statement-footer"><button type="button" className="outline-button" onClick={onClose}>閉じる</button></div>
 </dialog>,document.body);
}
