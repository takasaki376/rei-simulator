import type {Property} from './calculator';
import type {OperatingCosts} from './operatingCash';
import {managementFeePeriodAt} from './managementFeePlan';
import {plannedReserveAmount} from './reserveContributionPlan';
import {payment,repayLoanMonth} from './loan';
export const moneyKinds={confirmed:'確定収入・支出',internal:'内部積立',simulation:'シミュレーション増減'} as const;
export type MoneyKind=keyof typeof moneyKinds;
export type MoneyTotals={confirmed:number;internal:number;simulation:number};
export const emptyMoney=():MoneyTotals=>({confirmed:0,internal:0,simulation:0});
export function addMoney(a:MoneyTotals,b:MoneyTotals){for(const k of Object.keys(a) as MoneyKind[])a[k]+=b[k];return a;}
export function moneyTotal(m:MoneyTotals){return m.confirmed+m.internal+m.simulation;}
// Replay the same purchases/prepayments at the registered fixed rate. No forecast
// rates are fed back into this reference amortization, nor into financial totals.
export function fixedRateLoan(principal:number,rate:number,years:number){let balance=principal,repayment=payment(principal,rate,years),elapsed=0;const count=Math.max(1,Math.round(years*12));return {
 next(active:boolean){if(!active||elapsed>=count||balance<=0){elapsed++;return {principal:0,interest:0};}const v=repayLoanMonth(balance,repayment,rate,count,elapsed++,false);balance=v.balance;return {principal:v.paid-v.interest,interest:v.interest};},
 prepay(amount:number){balance=Math.max(0,balance-amount);repayment=payment(balance,rate,Math.max(0,count-elapsed)/12);}
 };}
// Known period amounts are confirmed even when the ordinary monthly override is
// missing. Missing estimates are entirely simulated, not confirmed expenditure.
export function confirmedOperatingCosts(p:Property,costs:OperatingCosts,year:number,month:number):OperatingCosts{
 const result={...costs};
 for(const key of Object.keys(result) as (keyof OperatingCosts)[]){
  const override=p.costs[key]!==undefined&&p.costs[key]!==null;
  const known=key==='management'?override||!!managementFeePeriodAt(year,month,p.managementFeePlan):key==='reserve'?override||Number.isFinite(plannedReserveAmount(NaN,year,p.reserveContributionPlan)):key==='agency'||key==='accountant'?override||!!p.managementCompany:key==='insurance'?override||!!p.insuranceBilling:key==='tax'?override||p.propertyTaxAnnual!==undefined:key==='warranty'?true:key==='repair'?false:override;
  if(!known)result[key]=0;
 }
 return result;
}
export type MoneyMonth={totals:MoneyTotals;rentBase:number;rentChange:number;renewalBase:number;renewalChange:number;principalBase:number;interestBase:number;principalChange:number;interestChange:number;costsBase:OperatingCosts;costsChange:OperatingCosts};
export function classifyMoneyMonth(v:{total:number;rent:number;registeredRent:number;renewal:number;registeredRenewal:number;vacancy:number;principal:number;interest:number;fixedLoan:{principal:number;interest:number};costs:OperatingCosts;confirmedCosts:OperatingCosts;contribution:number;released:number;shortfall:number}):MoneyMonth{
 const costsChange=Object.fromEntries(Object.keys(v.costs).map(k=>[k,v.costs[k as keyof OperatingCosts]-v.confirmedCosts[k as keyof OperatingCosts]])) as OperatingCosts;
 const rentChange=v.rent-v.registeredRent,renewalChange=v.renewal-v.registeredRenewal,principalChange=v.principal-v.fixedLoan.principal,interestChange=v.interest-v.fixedLoan.interest;
 const simulation=rentChange+renewalChange-v.vacancy-principalChange-interestChange-Object.entries(costsChange).reduce((n,[key,value])=>n+(key==='repair'?0:value),0)-v.shortfall;
 const internal=-v.contribution+v.released;
 return {totals:{confirmed:v.total-internal-simulation,internal,simulation},rentBase:v.registeredRent,rentChange,renewalBase:v.registeredRenewal,renewalChange,principalBase:v.fixedLoan.principal,interestBase:v.fixedLoan.interest,principalChange,interestChange,costsBase:v.confirmedCosts,costsChange};
}
export function monthlyMoneyEstimate(cf:number,vacancy:number,tax:number,insurance:number,repair:number,estimatedCosts=0):MoneyTotals{return {confirmed:cf+vacancy+tax+insurance+estimatedCosts,internal:-tax-insurance-repair,simulation:-vacancy-estimatedCosts};}
export function moneyKindForLabel(label:string):string{
 for(const value of Object.values(moneyKinds))if(label.includes(value+'／'))return value;
 if(/参考|残高|純資産|資産合計|物件価値|預金|ローン残債|メンテ積立金|減価償却|累計|総損益|小計|合計|収支|使える|所得|端数調整|CF|年間家賃|満室時|家賃収入（満額）|運営費/.test(label))return '集計・参考';
 if(/シミュレーション|予測|空室|上昇リスク|概算|故障|メンテ不足/.test(label))return moneyKinds.simulation;
 if(/内部.*積立|メンテ積立|積立.*振替|積立.*戻し/.test(label))return moneyKinds.internal;
 return moneyKinds.confirmed;
}
// Preserve identity/context and shifted subtotal columns, insert the kind before
// the first amount column. Each exporter supplies its own context-column count.
export function withMoneyKind(tsv:string,contextColumns:number){return tsv.split('\n').map((line,i)=>{const cells=line.split('\t'),kind=i===0?'金額区分':cells.slice(0,contextColumns).includes('BS')?'集計・参考':moneyKindForLabel(cells[contextColumns-1]??'');cells.splice(contextColumns,0,kind);return cells.join('\t');}).join('\n');}
