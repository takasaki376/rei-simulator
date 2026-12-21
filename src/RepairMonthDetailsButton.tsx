import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {CircleAlert} from 'lucide-react';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {repairMonthDetails} from './repairMonthDetails';
const yen=(n:number)=>`${Math.round(n).toLocaleString('ja-JP')} 円`;
export function RepairMonthDetailsButton({property,rows,elapsedMonths}:{property:Property;rows:AnnualProjectionRow[];elapsedMonths:number}){
 const [open,setOpen]=useState(false);
 return <><button type="button" className="schedule-preview-button repair-month-details-open" title="この月のメンテ・積立明細" aria-label="選択月のメンテ・積立明細を表示" onClick={()=>setOpen(true)}><CircleAlert size={20}/></button>{open&&<Details property={property} rows={rows} elapsedMonths={elapsedMonths} onClose={()=>setOpen(false)}/>}</>;
}
function Details({property,rows,elapsedMonths,onClose}:{property:Property;rows:AnnualProjectionRow[];elapsedMonths:number;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null,dialog=ref.current;dialog?.showModal();return()=>{dialog?.close();previous?.focus();};},[]);
 const d=repairMonthDetails(property,rows,elapsedMonths);
 return createPortal(<dialog ref={ref} className="year-statement-dialog repair-month-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}>
  <div className="year-statement-header"><div><h2 id={id}>{d?`${d.year}年${d.month}月のメンテ・積立明細`:'メンテ・積立明細'}</h2><p>{property.name||'名称未設定'}</p></div><button type="button" className="statement-close" aria-label="メンテ・積立明細を閉じる" onClick={onClose}>×</button></div>
  {d?<><section className="statement-section"><h3>この月の支払い</h3><div className="projection-summary"><span>メンテ費（実費・PL計上額）<strong>{yen(d.expense)}</strong></span><span>積立からの支払い<strong>{yen(d.fundUsed)}</strong></span><span>不足分（CF追加支払）<strong>{yen(d.shortfall)}</strong></span><span>設備故障の保証料<strong>{yen(d.warranty)}</strong></span></div>
   <p className="fine-print">保証後のオーナー負担は、積立を先に使って支払います。不足分だけ当月CFへ追加計上し、PLには実費全額を計上します。積立からの支払いをCFから再度差し引きません。旧メンテ予定も同じ扱いです。</p>
   {d.payments.length?<div className="comparison-scroll repair-detail-scroll"><table className="repair-payment-details"><thead><tr>{['メンテ対象・区分','台数・箇所数','１台・箇所の単価','メンテ費総額','保証の補償額','オーナー負担','メンテ実費','積立からの支払い','不足分（CF追加支払）','PL計上額'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{d.payments.map((v,i)=><tr key={i}><th scope="row">{v.name}<small>{v.source}</small></th><td>{v.units??'—'}</td><td>{v.unitCost===null?'—':yen(v.unitCost)}</td><td>{yen(v.gross)}</td><td>{yen(v.covered)}</td><td>{yen(v.owner)}</td><td>{yen(v.payment)}</td><td>{yen(v.fundUsed)}</td><td>{yen(v.shortfall)}</td><td>{yen(v.expense)}</td></tr>)}</tbody></table></div>:<p>この月に予定されているメンテ費の支払いはありません。</p>}
  </section><section className="statement-section"><h3>メンテ積立金の増減</h3><table><tbody>{[['前月末の残高',d.opening],['今月の積立（預金から振替）',d.contribution],['積立からの支払い',-d.fundUsed],['売却時の預金への戻し',-d.released],['月末の残高',d.balance]].map(([label,value])=><tr key={label}><th>{label}</th><td>{yen(Number(value))}</td></tr>)}</tbody></table></section>
  <section className="statement-section"><h3>この月の積立対象</h3>{d.savings.length?<div className="comparison-scroll repair-detail-scroll"><table className="repair-saving-details"><thead><tr>{['メンテ対象','次回の予定年月','オーナー負担の予定総額','今月の積立','支払後の積立残高'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{d.savings.map((v,i)=><tr key={i}><th scope="row">{v.name}<small>{v.source}</small></th><td>{v.year}年{v.month}月</td><td>{yen(v.owner)}</td><td>{yen(v.contribution)}</td><td>{yen(v.balance)}</td></tr>)}</tbody></table></div>:<p>この月のメンテ積立はありません。</p>}<p className="fine-print">①の管理組合へ支払う「修繕積立金」は、メンテ積立とは別の運営費です。この明細は②の共通メンテ対象と旧メンテ予定に基づく試算です。積立への振替を費用へ重ねて計上しません。</p></section></>:<p>選択月の情報がありません。</p>}
  <div className="statement-footer"><button type="button" className="outline-button" onClick={onClose}>閉じる</button></div>
 </dialog>,document.body);
}
