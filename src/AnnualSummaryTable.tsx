import {useMemo} from 'react';
import type {Property} from './calculator';
import {yearAgeDetails} from './ageLabels';
import {annualStatements,annualPersonalTaxChanges,type AnnualProjectionRow} from './annualStatements';

const money=(n:number)=>Math.round(n).toLocaleString('ja-JP');
export function AnnualSummaryTable({property,rows,birthYear,onOpen}:{property:Property;rows:AnnualProjectionRow[];birthYear?:number;onOpen:(index:number)=>void}){
 const taxes=useMemo(()=>annualPersonalTaxChanges(rows),[rows]);
 const statements=useMemo(()=>rows.map(row=>annualStatements(property,row)),[property,rows]);
 return <div className="comparison-scroll annual-table-scroll" role="region" aria-label="年次資産・収支一覧（縦・横スクロール可能）" tabIndex={0}><table><thead><tr>{[birthYear===undefined?'年／築年数（年末）':'年／築年数・年齢（年末）','年内金利（最小～最大）','月額家賃','年間家賃（満額）','空室リスク（予測上の控除）','残り償却年数（年末）','資産合計（年末・BSと同じ）','年間収支（不動産投資のみ）','累計収支（初期自己負担控除済み）','本業所得税等の増減（支払年）','本業住民税の増減（支払年）','税額増減の累計（所得税＋住民税のみ）','年末残債','売却手取り（該当年のみ）','年次詳細'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{rows.map((r,i)=>{
  const statement=statements[i];
  const ageText=yearAgeDetails(property,r.calendarYear,birthYear);
  return <tr key={r.year}><th scope="row"><span className="year-age-line">{r.calendarYear}年（{r.year}年目）</span><small className="year-age-details">{ageText}{r.ownedMonths===0?"・売却済":""}</small></th><td>{r.rateMin.toFixed(2)}～{r.rateMax.toFixed(2)}%</td><td>{money(r.rent)}円</td><td>{money(statement.grossRent)}円</td><td>{statement.vacancyLoss>0?'−':''}{money(statement.vacancyLoss)}円</td><td>{r.depreciationYearsLeft===null?'未判定':`${r.depreciationYearsLeft}年`}</td>{[statement.assets,r.investmentCashFlow,r.cumulativeInvestment].map((value,j)=><td key={j} className={value<0?'negative-text':''}>{money(value)}円</td>)}{[taxes[i].incomeTax,taxes[i].residentTax,taxes[i].cumulative].map((value,j)=><td key={`tax-${j}`} className={value<0?'negative-text':''}>{value>0?'+':''}{money(value)}円</td>)}{[r.balance,r.saleIncome-r.saleExpenses-r.saleRepayment].map((value,j)=><td key={`end-${j}`} className={value<0?'negative-text':''}>{money(value)}円</td>)}<td><button className="outline-button statement-open" onClick={()=>onOpen(i)} aria-label={`${r.calendarYear}年のBS／PLを表示`}>BS／PL</button></td></tr>;
 })}</tbody></table></div>;
}


