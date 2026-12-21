import {emptyMoney,addMoney} from './moneyClassification';
import {cashFlowLedger} from './cashFlowLedger';
import {monthlyChartBudget} from './monthlyChartBudget';
import {monthlyBreakdown} from './monthlyBreakdown';
import {initialCash,type Property} from './calculator';
import {depreciationForYear} from './building';
import type {AnnualProjectionRow} from './annualStatements';

export function yearlyChartBudget(months:ReturnType<typeof monthlyChartBudget>){
 const groups=new Map<number,typeof months[number]>();
 for(const m of months){
  const prev=groups.get(m.year);
  if(!prev){groups.set(m.year,{...m,expenses:{...m.expenses}});continue;}
  const expenses={...m.expenses};
  for(const key of Object.keys(expenses) as (keyof typeof expenses)[])expenses[key]+=prev.expenses[key];
  groups.set(m.year,{...m,money:addMoney({...prev.money},m.money),registeredRent:prev.registeredRent+m.registeredRent,rentSimulation:prev.rentSimulation+m.rentSimulation,renewalRegistered:prev.renewalRegistered+m.renewalRegistered,renewalSimulation:prev.renewalSimulation+m.renewalSimulation,owned:prev.owned||m.owned,income:prev.income+m.income,grossRent:prev.grossRent+m.grossRent,vacancyLoss:prev.vacancyLoss+m.vacancyLoss,renewalIncome:prev.renewalIncome+m.renewalIncome,expenses,totalExpenses:prev.totalExpenses+m.totalExpenses,cashFlow:prev.cashFlow+m.cashFlow,repairContribution:prev.repairContribution+m.repairContribution,repairShortfall:prev.repairShortfall+m.repairShortfall,repairReleased:prev.repairReleased+m.repairReleased,repairFundUsed:prev.repairFundUsed+m.repairFundUsed,repairPayment:prev.repairPayment+m.repairPayment});
 }
 return [...groups.values()];
}

export function monthlyAssetSummary(property:Property,rows:AnnualProjectionRow[]){
 const breakdown=monthlyBreakdown(property,rows),ledger=cashFlowLedger(property,rows);
 let transferTaxes=0,taxCumulative=0,index=0;
 return rows.flatMap((row,yearIndex)=>{
  const sale=row.saleIncome>0?row.months.find(m=>m.month===row.saleCalendarMonth):undefined;
  const dep=depreciationForYear(property,row.calendarYear,rows[0].calendarYear);
  return row.months.map(m=>{
   const cash=ledger[index],b=breakdown[index++];
   const saleNet=sale?.month===m.month?row.saleIncome-row.saleExpenses-row.saleRepayment:0;
   const sold=!!row.soldScenario&&(m.elapsedMonths>0&&(row.ownedMonths===0||!!sale&&m.month>=sale.month));
   transferTaxes+=b.expenses.saleIncomeTax+b.expenses.saleResidentTax;
   taxCumulative+=b.expenses.incomeTax+b.expenses.residentTax;
   const cumulative=cash.cumulative;
   const assets=m.elapsedMonths<=0?0:(sold?0:property.price*10000)+cumulative+initialCash(property)+m.repairFund.balance;
   return {money:cash.money,managementIncreaseRisk:m.managementIncreaseRisk,reserveIncreaseRisk:m.reserveIncreaseRisk,year:row.calendarYear,month:m.month,yearIndex,rate:m.rate,rent:m.contractRent,vacancyLoss:m.vacancyLoss,remaining:sold?0:dep.yearsLeft===null?null:Math.max(0,dep.yearsLeft-m.month/12),assets,cashFlow:cash.total,cumulative,incomeTax:b.expenses.incomeTax,residentTax:b.expenses.residentTax,taxCumulative,balance:sold?0:m.balance,saleNet};
  });
 });
}

export const monthlySummaryHeaders=['年月','金利','月額家賃','空室リスク（予測上の控除）','残り償却年数（月末）','資産合計（月末）','月間収支（不動産投資のみ）','累計収支（初期自己負担控除済み）','本業所得税等の増減（支払月）','本業住民税の増減（支払月）','税額増減の累計（所得税＋住民税のみ）','月末残債','売却手取り（該当月のみ）','管理費の上昇リスク（未確定）','修繕積立金の上昇リスク（未確定）','確定収入・支出','内部積立','シミュレーション増減'];
export function monthlySummaryTsv(property:Property,rows:AnnualProjectionRow[]){
 return [monthlySummaryHeaders,...monthlyAssetSummary(property,rows).map(m=>[`${m.year}/${String(m.month).padStart(2,'0')}`,m.rate,m.rent,-m.vacancyLoss,m.remaining===null?'':Number(m.remaining.toFixed(2)),...[m.assets,m.cashFlow,m.cumulative,m.incomeTax,m.residentTax,m.taxCumulative,m.balance,m.saleNet,-m.managementIncreaseRisk,-m.reserveIncreaseRisk,m.money.confirmed,m.money.internal,m.money.simulation].map(Math.round)])].map(row=>row.join('\t')).join('\n');
}
