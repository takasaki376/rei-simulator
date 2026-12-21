import {useMemo} from 'react';
import {monthlyAssetSummary,monthlySummaryHeaders} from './periodSummary';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
export function MonthlySummaryTable({property,rows,onOpen}:{property:Property;rows:AnnualProjectionRow[];onOpen:(index:number)=>void}){
 const data=useMemo(()=>monthlyAssetSummary(property,rows),[property,rows]);
 const money=(v:number)=>Math.round(v).toLocaleString('ja-JP')+'円';
 return <div className="comparison-scroll annual-table-scroll" role="region" aria-label="月次資産・収支一覧（縦・横スクロール可能）" tabIndex={0}><table><thead><tr>{[...monthlySummaryHeaders,'該当年の詳細'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{data.map(m=><tr key={`${m.year}-${m.month}`}><th scope="row">{m.year}年{m.month}月</th><td>{m.rate.toFixed(2)}%</td><td>{money(m.rent)}</td><td>{m.remaining===null?'未判定':Number(m.remaining.toFixed(2))+'年'}</td>{[m.assets,m.cashFlow,m.cumulative,m.incomeTax,m.residentTax,m.taxCumulative,m.balance,m.saleNet].map((v,i)=><td key={i} className={v<0?'negative-text':''}>{money(v)}</td>)}<td><button type="button" className="outline-button" onClick={()=>onOpen(m.yearIndex)}>{m.year}年のBS／PL</button></td></tr>)}</tbody></table></div>;
}
