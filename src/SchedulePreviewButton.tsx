import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {CircleAlert} from 'lucide-react';
import type {ProjectionSettings} from './calculator';
import {schedulePreview} from './schedulePreview';

export function SchedulePreviewButton({kind,index,initial,settings}:{kind:'rent'|'rate';index:number;initial:number;settings:ProjectionSettings}){
 const [open,setOpen]=useState(false);
 const label=`${kind==='rent'?'家賃の期間':'金利の期間'}${index+1}の計算結果`;
 return <><button type="button" className="schedule-preview-button" aria-label={label} title={label} onClick={()=>setOpen(true)}><CircleAlert size={19}/></button>{open&&<Preview kind={kind} index={index} initial={initial} settings={settings} label={label} onClose={()=>setOpen(false)}/>}</>;
}
function Preview({kind,index,initial,settings,label,onClose}:{kind:'rent'|'rate';index:number;initial:number;settings:ProjectionSettings;label:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const dialog=ref.current;dialog?.showModal();return()=>{dialog?.close();previous?.focus();};},[]);
 const {errors,rows}=schedulePreview(kind,index,initial,settings);
 const amount=(value:number)=>kind==='rent'?`${Math.round(value).toLocaleString('ja-JP')} 円`:`${Number(value.toFixed(10))}%`;
 return createPortal(<dialog ref={ref} className="year-statement-dialog schedule-preview-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}>
  <div className="year-statement-header"><h2 id={id}>{label}</h2><button type="button" className="statement-close" aria-label="計算結果を閉じる" onClick={onClose}>×</button></div>
  <p className="fine-print">試算開始時の{kind==='rent'?'月額家賃（空室反映前）':'借入金利'}：{amount(initial)}。前の期間の変動を引き継いだ結果です。売却前提とは別に、試算期間内の設定の適用結果を確認できます。</p>
  <p className="fine-print">{kind==='rent'?'改定は試算開始から２年ごとの１月です。上昇上限・値下げも反映します。':'年月は変更後の金利が適用される月です。１月開始・半年ごとの場合、最初の改定は７月（６月末の６か月経過後）、次は翌年１月です。金利は０〜20%に制限します。'}</p>
  {errors.length?<p role="alert">{errors.join(' ')}</p>:rows.length?<div className="comparison-scroll schedule-preview-scroll"><table><thead><tr><th>適用年月</th><th>区分</th><th>改定前</th><th>{kind==='rent'?'月額家賃':'適用金利'}</th></tr></thead><tbody>{rows.map(row=><tr key={`${row.year}-${row.month}`}><td>{row.year}年{row.month}月</td><td>{row.initial?'期間開始時':'改定'}</td><td>{row.initial?'—':amount(row.before)}</td><td>{amount(row.after)}</td></tr>)}</tbody></table></div>:<p>この設定行は試算期間と重なっていないため、適用結果はありません。</p>}
  <div className="statement-footer"><button type="button" className="outline-button" onClick={onClose}>閉じる</button></div>
 </dialog>,document.body);
}
