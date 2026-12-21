import type {PlanPrepayment,PrepaymentExecution} from './prepaymentTypes';
import {prepaymentSummary} from './prepaymentTypes';

const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+' 円';
export function PrepaymentFundingAmount({event,index,executions,error}:{event:PlanPrepayment;index:number;executions?:PrepaymentExecution[];error?:string}){
 const summary=prepaymentSummary(event.id,executions??[]),logs=executions?summary.logs:undefined;
 const {paid,total,sale}=summary;
 const monthly=event.propertySource==='rent';
 return <div className="field prepayment-funding-amount"><span>返済に充当する金額</span>
 {error?<p role="status">計算できません。入力条件を確認してください。</p>:!logs?<p role="status">計算中…</p>:<>
  <strong aria-label={`繰上返済${index+1}の充当額`}>{money(total)}{monthly?'（充当総額）':''}</strong>
  {monthly&&paid.length>0?<><small>月額 {money(summary.minimum??0)}〜{money(summary.maximum??0)}／実行 {paid.length}回</small><details><summary>月ごとの充当額</summary><div className="comparison-scroll annual-table-scroll"><table><thead><tr><th>実行年月</th><th>充当額</th></tr></thead><tbody>{logs.map((log,i)=><tr key={i}><th>{log.year}年{log.month}月</th><td>{money(log.amount)}{log.amount===0?`（${log.reason}）`:''}</td></tr>)}</tbody></table></div></details></>:paid[0]?<small>{paid[0].year}年{paid[0].month}月に充当</small>:<small>{logs[0]?.reason??'試算期間内の充当なし'}</small>}
  {!monthly&&logs[0]&&total===0&&<p className="fine-print">充当予定：{logs[0].year}年{logs[0].month}月。{logs[0].reason.startsWith('売却済み')&&logs[0].targetSaleDate&&<>返済先「{logs[0].targetName}」は{logs[0].targetSaleDate.year}年{logs[0].targetSaleDate.month}月に売却予定のため、その後の繰上返済は実行できません。</>}</p>}
  {sale&&<><small>資金元の売却手取り（未充当分）：{money(summary.saleAvailable??0)}</small><details><summary>売却手取りの計算内訳</summary><dl className="building-life-summary"><div><dt>売却代金</dt><dd>{money(sale.price)}</dd></div><div><dt>売却諸費用</dt><dd>{money(-sale.expenses)}</dd></div><div><dt>売却時のローン残債</dt><dd>{money(-sale.loan)}</dd></div><div><dt>譲渡所得税（所得税等・住民税）</dt><dd>{money(-sale.tax)}</dd></div><div><dt>他の返済先への充当済み額</dt><dd>{money(-sale.alreadyApplied)}</dd></div><div><dt>充当可能な売却手取り</dt><dd>{money(summary.saleAvailable??0)}</dd></div></dl><p className="fine-print">初期自己負担と過去の毎月の持ち出しは差し引きません。実際の充当額は返済先の残債が上限です。</p></details></>}
 </>}
 <small>{monthly?'家賃収入から月の支払いを差し引いた残額を充当':'売却諸費用・残債・譲渡所得税などを差し引いた利用可能な手取りを充当'}（返済先の残債が上限）</small>
 </div>;
}

