import {moneyTotal,type MoneyTotals} from '../../../moneyClassification';

/** Screen 01's compact SVG summary; all amounts come from the existing snapshot. */
export function MonthlyAvailableMetric({amount,totals}:{amount:number;totals:MoneyTotals}){
 const yen=(value:number)=>(Math.round(value)||0).toLocaleString('ja-JP')+'円';
 return <div className="v2-metric green v2-results01-monthly-money" data-monthly-available>
  <p>毎月使えるお金（税効果除く）</p>
  <strong data-monthly-available-value>{amount>0?'+':''}{yen(amount)}</strong>
  <small className="money-steps" aria-label="毎月の収支の３段階">
   <span data-monthly-step="confirmed">確定分{yen(totals.confirmed)}</span>
   <span aria-hidden="true"> → </span>
   <span data-monthly-step="reserved">積立確保後{yen(totals.confirmed+totals.internal)}</span>
   <span aria-hidden="true"> → </span>
   <span data-monthly-step="forecast">予測反映後{yen(moneyTotal(totals))}</span>
  </small>
 </div>;
}
