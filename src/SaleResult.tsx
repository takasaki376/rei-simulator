import {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {initialCash,type Property,type recoverySummary} from './calculator';
import {saleMetrics,type HoldingTotals} from './holdingTotals';

type Sale=ReturnType<typeof recoverySummary>['selected'];
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP');
function Item({label,value}:{label:string;value:number}){
 return <div><dt>{label}</dt><dd>{value<0?'−':''}{money(Math.abs(value))} 円</dd></div>;
}
function Details({property,sale,totals,metrics,onClose}:{property:Property;sale:Sale;totals:HoldingTotals;metrics:ReturnType<typeof saleMetrics>;onClose:()=>void}){
 const {income:rentalIncome,costs:rentalCosts}=totals;
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;
  ref.current?.showModal();document.body.style.overflow='hidden';
  return()=>{ref.current?.close();document.body.style.overflow=overflow;previous?.focus();};
 },[]);
 const holding=sale.cumulative+sale.repairFund.balance+initialCash(property)-sale.propertyTaxOutstanding;
 const {roi,ccr}=metrics;
 return createPortal(<dialog ref={ref} className="year-statement-dialog" aria-labelledby="sale-detail-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}>
  <div className="year-statement-header"><div><h2 id="sale-detail-title">売却時の総損益の内訳</h2><p>{property.name}／{sale.calendarYear}年{sale.month}月末</p></div><button type="button" className="statement-close" aria-label="売却内訳を閉じる" onClick={onClose}>×</button></div>
  <section className="statement-section sale-result"><h3>初期自己負担</h3><dl><Item label="頭金" value={-property.down*10000}/><Item label="購入諸費用（自己負担分）" value={-(property.financeClosing?0:property.closing*10000)}/><Item label="不動産取得税" value={-(property.acquisitionTax??0)*10000}/><Item label="初期自己負担の合計" value={-initialCash(property)}/></dl></section>
  <section className="statement-section sale-result"><h3>保有中の累計収支（初期費用控除前）</h3><dl><Item label="累計家賃・更新料収入（満額）" value={totals.grossRent+totals.renewalIncome}/><Item label="累計空室リスク（予測上の控除）" value={-totals.vacancyLoss}/><Item label="累計運営費" value={-rentalCosts}/><Item label="累計ローン返済（元金・利息）" value={-(rentalIncome-rentalCosts-holding-sale.propertyTaxOutstanding)}/><Item label="売却時点で未払の固定資産税" value={-sale.propertyTaxOutstanding}/><Item label="保有中の累計収支（未払固定資産税控除後）" value={holding}/></dl><p className="fine-print">売却月までの税引前収支から、その時点で未払の固定資産税を控除しています。賃貸所得に対する所得税・住民税の納付・還付は含みません。</p></section>
  <section className="statement-section sale-result"><h3>譲渡所得税控除後の売却手取り</h3><dl><Item label="売却価格" value={sale.salePrice}/><Item label="売却諸費用" value={-sale.saleCosts}/><Item label="売却時のローン残債" value={-sale.balance}/><Item label="譲渡所得税（所得税・復興特別所得税・住民税）" value={-sale.transferTax.total}/><Item label="譲渡所得税控除後の売却手取り" value={sale.saleNetAfterTransferTax}/></dl><p className="fine-print">譲渡所得税は後年納付分も含めて控除した最終手取りです。</p></section>
  <section className="statement-section sale-result"><h3>総損益</h3><dl><Item label="初期自己負担" value={-initialCash(property)}/><Item label="保有中の累計収支" value={holding}/><Item label="譲渡所得税控除後の売却手取り" value={sale.saleNetAfterTransferTax}/><Item label="総損益（本業の税効果は除く）" value={sale.saleProfitAfterTransferTax}/></dl></section>
  <section className="statement-section sale-result"><h3>ROIと投資総額</h3><dl><Item label="物件購入価格（土地・建物）" value={roi.costs.purchase}/><Item label="購入諸費用" value={roi.costs.closing}/><Item label="不動産取得税" value={roi.costs.acquisitionTax}/><Item label="運営費（売却後に支払う未払固定資産税を含む）" value={roi.costs.operating}/><Item label="売却月までのローン利息" value={roi.costs.interest}/><Item label="売却諸費用" value={roi.costs.selling}/><Item label="譲渡所得税（後年納付分を含む）" value={roi.costs.transferTax}/><Item label="投資総額" value={roi.investment}/></dl><p className="fine-print">ROI＝総損益 {money(roi.profit)}円 ÷ 投資総額 {money(roi.investment)}円 × 100 ＝ {roi.roi===null?'算定不可':roi.roi.toFixed(2)+'％'}。保有期間全体の割合で、年率ではありません。物件購入価格を含めるため、頭金・ローン元金返済・残債一括返済は二重に加算しません。減価償却費も現金支出ではないため加算しません。総損益と同じく賃貸所得に対する所得税・住民税の納付・還付は除外しています。</p></section>
  <section className="statement-section sale-result"><h3>CCRと自己投資額</h3><dl><Item label="売却時期として選んだ月の収支（CCRの分子）" value={ccr.monthlyCashFlow}/><Item label="当初の自己負担（頭金・自己負担する購入諸費用・不動産取得税）" value={ccr.initial}/><Item label="保有中の追加持ち出し" value={ccr.holdingContribution}/><Item label="売却精算・未払固定資産税の追加持ち出し" value={ccr.saleContribution}/><Item label="自己投資額の合計" value={ccr.investment}/></dl><p className="fine-print">CCR＝売却月の月次収支 {money(ccr.monthlyCashFlow)}円 ÷ 自己投資額 {money(ccr.investment)}円 × 100 ＝ {ccr.ccr===null?'算定不可（自己投資額０円）':ccr.ccr.toFixed(2)+'％'}。売却時期として選んだ{sale.calendarYear}年{sale.month}月の家賃収入−運営費−通常のローン返済を用いた月次の割合です。年率換算はせず、売却代金・売却諸費用・残債一括返済は分子に含めません。借入金は自己投資額に含めません。家賃から運営費・ローン返済を差し引いた黒字は蓄え、後の赤字に充当し、それでも不足した分だけを追加持ち出しとします。売却時も蓄えと譲渡所得税控除後の売却手取りから未払固定資産税を確保し、不足する分だけを加算します。黒字の途中引き出しは想定しません。金額は現在の総損益と同じ計算範囲で、保険料は契約間隔ごとの一括払い、その他の保有費用は月割りで、賃貸所得に対する所得税・住民税の納付・還付は除外しています。</p></section>
  <p className="fine-print">参考：この月に総損益が０円となる売却価格（譲渡所得税控除後）は{money(sale.breakEvenSalePriceAfterTransferTax)}円です。</p>
  <div className="statement-footer"><button type="button" className="primary-button" onClick={onClose}>閉じる</button></div>
 </dialog>,document.body);
}
export function SaleResult({property,sale,totals}:{property:Property;sale:Sale;totals:HoldingTotals}){
 const holding=sale.cumulative+sale.repairFund.balance+initialCash(property)-sale.propertyTaxOutstanding;
 const [open,setOpen]=useState(false);
 const metrics=useMemo(()=>saleMetrics(property,sale,totals),[property,sale,totals]);
 const {roi,ccr}=metrics;
 return <><div className="sale-result" aria-live="polite"><span>{sale.calendarYear}年{sale.month}月末に売却した場合の総損益（譲渡所得税控除後・本業の税効果は除く）</span><div className="sale-profit-roi"><div><span>総損益</span><strong className={sale.saleProfitAfterTransferTax>=-0.000001?'positive':'negative-text'}>{sale.saleProfitAfterTransferTax>=-0.000001?'+':''}{money(sale.saleProfitAfterTransferTax)} 円</strong></div><div><span>ROI（総損益 ÷ 投資総額）</span><strong className={roi.roi!==null&&roi.roi>=0?'positive':'negative-text'}>{roi.roi===null?'算定不可':`${roi.roi>=0?'+':''}${roi.roi.toFixed(2)}%`}</strong><small>投資総額 {money(roi.investment)} 円／保有期間全体・年率ではありません</small></div><div><span>CCR（月次収支 ÷ 自己投資額）</span><strong className={ccr.ccr!==null&&ccr.ccr>=0?"positive":"negative-text"}>{ccr.ccr===null?"算定不可":`${ccr.ccr>=0?"+":""}${ccr.ccr.toFixed(2)}%`}</strong><small>自己投資額 {money(ccr.investment)} 円／{sale.calendarYear}年{sale.month}月の収支 {money(ccr.monthlyCashFlow)} 円・月次</small></div></div><dl>
  <Item label="初期自己負担" value={-initialCash(property)}/><Item label="保有中の累計収支（残積立回収・未払固定資産税控除後・初期費用控除前）" value={holding}/><Item label="譲渡所得税控除後の売却手取り" value={sale.saleNetAfterTransferTax}/>
 </dl><button type="button" className="outline-button sale-detail-button" onClick={()=>setOpen(true)}>金額・ROI・CCRの内訳を見る</button></div>{open&&<Details property={property} sale={sale} totals={totals} metrics={metrics} onClose={()=>setOpen(false)}/>}</>;
}




