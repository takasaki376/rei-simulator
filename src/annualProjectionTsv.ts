import {annualStatements,annualCashFlows,annualPersonalTaxChanges,type AnnualProjectionRow} from './annualStatements';
import type {Property} from './calculator';

const headers=['年','金額区分','年内金利（最小）','年内金利（最大）','月額家賃','年間家賃（満額）','空室リスク（予測上の控除）','残り償却年数（年末）','資産合計（年末）','年間収支（不動産投資のみ）','累計収支（初期自己負担控除済み）','本業所得税等の増減（支払年）','本業住民税の増減（支払年）','税額増減の累計（所得税＋住民税のみ）','年末残債','売却手取り（該当年のみ）','管理費の上昇リスク（未確定）','修繕積立金の上昇リスク（未確定）','確定収入・支出','内部積立','シミュレーション増減'];
const amount=(n:number)=>String(Math.round(n));
export function annualProjectionTsv(rows:AnnualProjectionRow[],property:Property) {
 const taxes=annualPersonalTaxChanges(rows),cash=annualCashFlows(property,rows);
 const values=rows.map((r,i)=>[
  String(r.calendarYear),'集計・参考',r.rateMin.toFixed(2),r.rateMax.toFixed(2),amount(r.rent),amount(annualStatements(property,r).grossRent),amount(-annualStatements(property,r).vacancyLoss),
  r.depreciationYearsLeft===null?'':String(r.depreciationYearsLeft),
  ...[annualStatements(property,r).assets,cash[i].netCashFlow,cash[i].cumulative,taxes[i].incomeTax,taxes[i].residentTax,taxes[i].cumulative,r.balance,r.saleIncome-r.saleExpenses-r.saleRepayment,-r.managementIncreaseRisk,-r.reserveIncreaseRisk,cash[i].money.confirmed,cash[i].money.internal,cash[i].money.simulation].map(amount),
 ]);
 return [headers,...values].map(row=>row.join('\t')).join('\n');
}
