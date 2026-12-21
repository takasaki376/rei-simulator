import {cashFlowLedger} from './cashFlowLedger';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {monthlyAssetSummary} from './periodSummary';
import {monthlyChartBudget,monthlyHoldingBudget} from './monthlyChartBudget';
import {sumOperatingCosts} from './operatingCash';
// Merge calculated snapshots. No tax timing, loan, vacancy or depreciation calculation here.
export function monthly19Data(property:Property,rows:AnnualProjectionRow[]){
 const ledger=cashFlowLedger(property,rows);
 const actual=monthlyBreakdown(property,rows),assets=monthlyAssetSummary(property,rows),budgets=monthlyChartBudget(actual),months=rows.flatMap(row=>row.months);const byYear=new Map(rows.map(row=>[row.calendarYear,row]));let year=0,yearBudget=0;
 return actual.map((b,i)=>{const s=assets[i],m=months[i],cash=ledger[i],budget=monthlyHoldingBudget(budgets[i]);if(year!==b.year){year=b.year;yearBudget=0;}yearBudget+=cash.total;
 return {confirmed:cash.money.confirmed,internal:cash.money.internal,simulation:cash.money.simulation,managementIncreaseRisk:-b.expenses.managementIncreaseRisk,reserveIncreaseRisk:-b.expenses.reserveIncreaseRisk,date:`${b.year}-${String(b.month).padStart(2,'0')}`,year:b.year,month:b.month,rate:s.rate,rent:s.rent,income:b.grossRent,vacancyLoss:-b.vacancyLoss,renewal:b.renewalIncome,principal:-m.loanPrincipal,interest:-m.loanInterest,operating:-sumOperatingCosts(m.operatingCosts),management:-m.operatingCosts.management,buildingReserve:-m.operatingCosts.reserve,agency:-m.operatingCosts.agency,accountant:-m.operatingCosts.accountant,warranty:-m.operatingCosts.warranty,other:-m.operatingCosts.other,insurance:-m.operatingCosts.insurance,tax:-m.operatingCosts.tax,repair:-b.expenses.repair,reserve:b.repairContribution,fundBalance:b.repairFundBalance,budgetCf:cash.total,regular:cash.regular,temporary:cash.temporary,initial:-cash.acquisition,repairShortfall:-cash.repairShortfall,repairFundUsed:cash.repairFundUsed,repairReleased:cash.repairReleased,transferTax:-cash.saleIncomeTax-cash.saleResidentTax,yearBudget,remaining:s.remaining,assets:s.assets,cashFlow:cash.total,cumulative:cash.cumulative,incomeTax:s.incomeTax,residentTax:s.residentTax,taxCumulative:s.taxCumulative,balance:s.balance,saleNet:byYear.get(b.year)!.saleIncome>0&&b.month===byYear.get(b.year)!.saleCalendarMonth?s.saleNet:null};
 });
}
