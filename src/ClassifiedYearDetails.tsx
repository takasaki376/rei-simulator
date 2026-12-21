import {classifiedCashFlows,mergeClassifiedLines,type ClassifiedAmount} from './classifiedCashFlows';
import {moneyKinds} from './moneyClassification';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
export function ClassifiedAmountDetails({lines,title='収支の３区分・費目別内訳'}:{lines:ClassifiedAmount[];title?:string}){return <details className="money-classification"><summary>{title}</summary><table><thead><tr><th>金額区分・項目</th><th>金額（円）</th></tr></thead><tbody>{lines.filter(l=>l.value!==0).map(l=><tr key={l.kind+l.label} data-excel-column="2"><th>{moneyKinds[l.kind]}／{l.label}</th><td>{Math.round(l.value).toLocaleString('ja-JP')}</td></tr>)}</tbody></table><small>この明細は既存CFの内訳です。他の表と重複加算しないでください。</small></details>;}
export function ClassifiedYearDetails({property,rows,year}:{property:Property;rows:AnnualProjectionRow[];year:number}){const lines=mergeClassifiedLines([],classifiedCashFlows(property,rows).filter(m=>m.year===year).flatMap(m=>m.lines));return <ClassifiedAmountDetails lines={lines} title={`${year}年・収支の３区分の内訳`}/>;}
