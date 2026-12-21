import {classifiedCashFlows} from './classifiedCashFlows';
import {moneyKinds} from './moneyClassification';
import type {Property} from './calculator';
import {annualStatements,type AnnualProjectionRow} from './annualStatements';
import {annual18Data} from './annual18Data';
import {monthlyBreakdown,monthlyExpenseItems} from './monthlyBreakdown';
import {monthlyChartBudget,monthlyHoldingBudget} from './monthlyChartBudget';
import {cashFlowLedger} from './cashFlowLedger';
export type Income23Line={key:string;group:string;label:string;annual:number;source:string};
export function income23Data(property:Property,rows:AnnualProjectionRow[]){
 const classifiedMonths=classifiedCashFlows(property,rows);
 const monthly=monthlyBreakdown(property,rows),budgets=monthlyChartBudget(monthly),annual=annual18Data(property,rows),ledger=cashFlowLedger(property,rows);
 return rows.map((row,index)=>{const s=annualStatements(property,row),points=budgets.filter(m=>m.year===row.calendarYear),budget=annual[index],sum=(fn:(m:typeof points[number])=>number)=>points.reduce((v,m)=>v+fn(m),0),renewal=sum(m=>m.renewalIncome);
 const lines:Income23Line[]=[{key:'gross',group:'収入',label:'家賃収入（満額）',annual:s.grossRent,source:'登録家賃・保有月数を反映'},{key:'renewal',group:'収入',label:'更新料収入（オーナー受取分）',annual:renewal,source:'既存の受取割合・更新時期を反映'}];
 for(const item of monthlyExpenseItems){if(item.key==='maintenanceSaving')continue;if(item.key==='vacancyLoss'){lines.push({key:item.key,group:'収入の調整',label:item.label,annual:-s.vacancyLoss,source:'空室リスクONの場合のみ。実支払・必要経費には含めない'});continue;}const reference=['repair','incomeTax','residentTax'].includes(item.key);lines.push({key:item.key,group:item.key.endsWith('IncreaseRisk')?'未確定の上昇リスク':reference?'参考・実支払':'外部支払',label:item.key==='other'&&property.otherCostDescription?`その他：${property.otherCostDescription}`:item.label,annual:-sum(m=>m.expenses[item.key]),source:item.key==='repair'?'CF・PLの実費。積立後CFには重複加算しない':reference?'支払月の既存値。本業税効果は参考表示のみ':'既存の月別実支払を年集計'});}
 lines.push({key:'saving',group:'資金の確保',label:'内部メンテ積立',annual:budget.reserve,source:'内部振替。CFから控除しBSへ積み上げ、PLには計上しない'},{key:'paid',group:'参考・内部振替',label:'メンテ積立金からの支払い',annual:-sum(m=>m.repairFundUsed),source:'積立金の取崩し。外部支出へ重複加算しない'},{key:'fundBalance',group:'参考・残高',label:'年末のメンテ積立金残高',annual:row.repairFund.balance,source:'年末時点。月額平均に換算しない'},{key:'cf',group:'使える金額',label:'積立後CF',annual:budget.cf,source:'初期自己負担・売却・譲渡税精算を含むCF。本業税効果は参考のみ'});
 lines.push({key:'initial',group:'一時的な収支',label:'購入時の初期自己負担',annual:budget.initial,source:'購入年に１回計上'},{key:'sale',group:'一時的な収支',label:'売却手取り（税金は支払月に別計上）',annual:row.saleIncome-row.saleExpenses-row.saleRepayment,source:'売却月に計上'});
 const classified=new Map<string,Income23Line>();for(const m of classifiedMonths.filter(m=>m.year===row.calendarYear))for(const l of m.lines){const key=l.kind+':'+l.label,existing=classified.get(key);if(existing)existing.annual+=l.value;else classified.set(key,{key,group:moneyKinds[l.kind],label:l.label,annual:l.value,source:'共通月次スナップショット。登録条件と予測差額を分離'});}const reference=lines.filter(l=>['repair','paid','fundBalance','cf','incomeTax','residentTax'].includes(l.key));
 return {year:row.calendarYear,income:budget.income-renewal,vacancyLoss:-s.vacancyLoss,renewal,operating:-budget.operating,cf:budget.cf,lines:[...classified.values(),...reference],months:points.map(m=>{const b=monthlyHoldingBudget(m),cash=ledger.find(c=>c.year===m.year&&c.month===m.month)!;return {month:m.month,income:m.income,vacancyLoss:-m.vacancyLoss,operating:-b.operating,debt:-b.debt,reserve:-b.reserve,cf:cash.total};})};
 });
}
