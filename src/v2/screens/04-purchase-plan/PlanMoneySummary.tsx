import type {MultiInvestment} from '../../../multiInvestment';
import {moneyKinds,moneyTotal,type MoneyTotals} from '../../../moneyClassification';
import {mergeClassifiedLines} from '../../../classifiedCashFlows';
import {Card} from '../../common/ui/components';

const amount=(value:number|undefined)=>{if(value===undefined)return '—';const rounded=Math.round(value)||0;return `${rounded>0?'+':''}${rounded.toLocaleString('ja-JP')} 円`;};
export function PlanMoneySummary({row,year,open=false,hideZeroLines=false}:{row?:MultiInvestment['rows'][number];year?:number;open?:boolean;hideZeroLines?:boolean}){
 const money=row?.money;
 const lines=(row?mergeClassifiedLines([],row.parts.flatMap(part=>part.moneyLines)):[]).filter(line=>!hideZeroLines||Math.round(line.value)!==0);
 return <Card title="収支３区分サマリー" className="v2-plan-money" >
  <div data-money-classification data-period="year">
  <h3>{year===undefined?'選択年':`${year}年`}の収支：確定分・内部積立・シミュレーション増減</h3><p className="v2-positive">この購入計画の全物件合計</p>
  <div className="v2-plan-money-primary">{(Object.keys(moneyKinds) as (keyof MoneyTotals)[]).map(key=><div key={key} data-money-kind={key}><b>{moneyKinds[key]}</b><strong>{amount(money?.[key])}</strong></div>)}</div>
  <div className="v2-plan-money-secondary"><div><b>確定分から内部積立を確保した残額</b><strong>{amount(money?money.confirmed+money.internal:undefined)}</strong></div><div><b>シミュレーション反映後の使える金額</b><strong>{amount(money?moneyTotal(money):undefined)}</strong></div></div>
  <p className="v2-muted">確定分は登録条件を据え置いた予定額で、入出金実績ではありません。内部積立は支払いではなく資金の確保です。</p>
  <details open={open||undefined}><summary>年額・３区分の費目別内訳</summary>{row?<div className="v2-plan-money-table"><table><thead><tr><th>金額区分</th><th>項目</th><th>金額（円／年）</th></tr></thead><tbody>{lines.map(line=><tr key={`${line.kind}:${line.label}`}><td>{moneyKinds[line.kind]}</td><th>{line.label}</th><td>{amount(line.value)}</td></tr>)}</tbody></table></div>:<p>結果が算出されると表示します。</p>}</details>
  </div>
 </Card>;
}
