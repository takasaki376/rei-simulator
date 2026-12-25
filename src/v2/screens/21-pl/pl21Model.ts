import {annualStatements,annualCashFlows,type AnnualProjectionRow} from '../../../annualStatements';
import type {Property} from '../../../calculator';
import {classifiedPlAmounts} from '../../../classifiedPl';
import {classifiedCashFlows,mergeClassifiedLines} from '../../../classifiedCashFlows';
import {moneyKinds} from '../../../moneyClassification';
import type {StatementCopyDetail} from '../../../propertyStatementTsv';
export type Pl21Line=StatementCopyDetail&{note:string;when:string;level?:'subtotal'|'total'};
// Preserve the connected PL's classification and Excel hierarchy. Totals always
// come from annualStatements; table groups never recalculate them.
export function pl21Model(property:Property,rows:AnnualProjectionRow[],row:AnnualProjectionRow){
 const s=annualStatements(property,row),cash=annualCashFlows(property,rows).find(v=>v.calendarYear===row.calendarYear)!;
 const lines=mergeClassifiedLines([],classifiedCashFlows(property,rows).filter(m=>m.year===row.calendarYear).flatMap(m=>m.lines));
 const parts=classifiedPlAmounts(property,row.calendarYear,s.plCosts,s.interest,lines),when=`${row.calendarYear}年`,detailWhen=`${when}の保有期間`;
 const classified=(values:typeof parts.incomes,column:number):Pl21Line[]=>values.map(l=>({label:l.label,value:l.value,column,note:moneyKinds[l.kind],when:detailWhen}));
 const line=(label:string,value:number,column:number,note:string,level?:Pl21Line['level']):Pl21Line=>({label,value,column,note,when:detailWhen,level});
 const income=classified(parts.incomes,4),operating=[...classified(parts.operating,2),line('運営費の必要経費（小計）',-s.plOperatingCosts,3,'期間按分した運営費','subtotal')];
 const expenses=[...classified(parts.interests,3),line('減価償却費（非現金・参考）',-row.depreciation,3,'現金支出を伴わない経費'),line('不動産取得税',-s.acquisitionTaxExpense,3,'購入初年の必要経費'),line('必要経費合計',-s.plExpenses,4,'運営費小計・利息・減価償却費・取得税','total'),line('不動産所得（青色申告特別控除前）',s.plIncome,5,'賃貸収入 − 必要経費','total')];
 const rental=[...income,...operating,...expenses];
 const copyDetails=rental.map(l=>({...l,label:['確定収入・支出','シミュレーション増減','内部積立'].includes(l.note)?l.note+'／'+l.label:l.label}));
 const saleWhen=row.saleIncome>0?`${when}の売却月`:`${when}（売却なし）`;
 const sale:Pl21Line[]=[
  {...line('売却代金',row.saleIncome,2,'賃貸収入には含めない'),when:saleWhen},
  {...line('売却諸費用',-row.saleExpenses,2,'賃貸の必要経費には含めない'),when:saleWhen},
  {...line('譲渡所得税（所得税）',-row.saleIncomeTax,2,'売却年に発生する税額。賃貸PLの所得とは別'),when:saleWhen},
  {...line('譲渡所得税（住民税）',-row.saleResidentTax,2,'売却年に発生する税額。賃貸PLの所得とは別'),when:saleWhen},
  {...line('譲渡所得税の支払（所得税）',-cash.incomeTaxPayment,2,'参考：実支払年のCF。発生税額と重複加算しない'),when:`${when}の支払`},
  {...line('譲渡所得税の支払（住民税）',-cash.residentTaxPayment,2,'参考：普通徴収の実支払年。発生税額と重複加算しない'),when:`${when}の支払`},
 ];
 return {s,cash,income,operating,expenses,copyDetails,sale};
}
