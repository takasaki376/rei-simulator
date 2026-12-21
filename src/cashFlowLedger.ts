import {moneyTotal} from './moneyClassification';
import {purchaseOrigin} from './purchaseTerms';
import {initialCash,type Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {indexCalendarYears} from './yearIndex';

// Spending-account CF. Transfers to the fund reduce spendable cash but remain
// an asset. Payments from that fund are not a second spending-account charge.
export function cashFlowLedger(property:Property,rows:AnnualProjectionRow[]){
 const byYear=indexCalendarYears(rows);let cumulative=0;
 return rows.flatMap((row,index)=>row.months.map(m=>{
  const previous=byYear.get(row.calendarYear-1),older=byYear.get(row.calendarYear-2);
  const saleIncomeTax=m.month===3&&row.soldScenario?(previous?.saleIncomeTax??0):0;
  const saleResidentTax=!row.soldScenario?0:m.month===1?(older?.saleResidentTax??0)/4:[6,8,10].includes(m.month)?(previous?.saleResidentTax??0)/4:0;
  const acquisition=index===0&&m.month===(purchaseOrigin(property)?.acquisitionMonth??1)?initialCash(property):0;
  const sold=!!row.saleIncome&&m.month===row.saleCalendarMonth;
  const saleIncome=sold?row.saleIncome:0,saleExpenses=sold?row.saleExpenses:0,saleRepayment=sold?row.saleRepayment:0;
  const periodicWarranty=property.repairWarranty?.period==='year'?m.operatingCosts.warranty:0;
  const regularCosts=m.operatingPayment-m.operatingCosts.repair-m.operatingCosts.insurance-m.operatingCosts.tax-periodicWarranty;
  const regular=m.rentalIncome-m.renewalIncome-regularCosts-m.loanPrincipal-m.loanInterest-m.repairFund.contribution;
  const total=m.cashFlow-acquisition+saleIncome-saleExpenses-saleRepayment-saleIncomeTax-saleResidentTax;
  cumulative+=total;
  const simulation=m.money.totals.simulation+saleIncome-saleExpenses-saleRepayment-saleIncomeTax-saleResidentTax,internal=m.money.totals.internal,confirmed=total-internal-simulation;
  return {money:{confirmed,internal,simulation},year:row.calendarYear,month:m.month,regular,temporary:total-regular,total,cumulative,acquisition,saleIncome,saleExpenses,saleRepayment,saleIncomeTax,saleResidentTax,
   grossRent:m.grossRent,renewalIncome:m.renewalIncome,vacancyLoss:m.vacancyLoss,repairContribution:m.repairFund.contribution,repairFundUsed:m.repairFund.fundUsed,repairShortfall:m.repairFund.shortfall,repairReleased:m.repairFund.released,repairPaid:m.repairFund.paid,repairBalance:m.repairFund.balance};
 }));
}
