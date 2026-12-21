import {annualCashFlows} from './annualStatements';
import type {Property} from './calculator';
import {annualPersonalTaxChanges,type AnnualProjectionRow} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {monthlyChartBudget,monthlyHoldingBudget} from './monthlyChartBudget';
import {yearlyChartBudget} from './periodSummary';
import {ageAtYear} from './ageLabels';
import {buildingAgeAt} from './building';
// Presentation adapter: reuse monthly chart payment/reserve values and the legacy tax-year series.
export function annual18Data(property:Property,rows:AnnualProjectionRow[],birthYear?:number){
 const budgets=yearlyChartBudget(monthlyChartBudget(monthlyBreakdown(property,rows))),taxes=annualPersonalTaxChanges(rows),settled=annualCashFlows(property,rows);
 return rows.map((row,i)=>{const b=budgets.find(b=>b.year===row.calendarYear)!;
 const {debt,reserve,operating}=monthlyHoldingBudget(b),cash=settled[i],cf=cash.netCashFlow,cumulative=cash.cumulative;
 const saleNet=row.saleIncome>0?row.saleIncome-row.saleExpenses-row.saleRepayment-row.saleIncomeTax-row.saleResidentTax:null;
 return {confirmed:cash.money.confirmed,internal:cash.money.internal,simulation:cash.money.simulation,year:row.calendarYear,managementIncreaseRisk:-row.managementIncreaseRisk,reserveIncreaseRisk:-row.reserveIncreaseRisk,income:b.income,vacancyLoss:-b.expenses.vacancyLoss,operating:-operating,debt:-debt,reserve:-reserve,cf,cumulative,regular:cash.regularCashFlow,temporary:cash.temporaryCashFlow,initial:-cash.acquisitionPayment,repairShortfall:-cash.repairShortfall,repairPaid:-cash.repairPaid,repairFundUsed:cash.repairFundUsed,repairReleased:cash.repairReleased,transferTax:-row.transferTaxPayment,balance:row.balance,rateMin:row.rateMin,rateMax:row.rateMax,grossRent:cash.grossRent,remaining:row.depreciationYearsLeft,age:ageAtYear(birthYear,row.calendarYear)??null,buildingAge:buildingAgeAt(property.constructionYear,row.calendarYear,property.constructionMonth,12)??null,incomeTax:taxes[i].incomeTax,residentTax:taxes[i].residentTax,taxCumulative:taxes[i].cumulative,saleNet};
 });
}
