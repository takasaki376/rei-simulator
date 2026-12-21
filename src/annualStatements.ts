import {emptyMoney,addMoney} from './moneyClassification';
import {cashFlowLedger} from './cashFlowLedger';
import {annualOperatingCash,allocatedOperatingCosts,sumOperatingCosts} from './operatingCash';
import {initialCash,type Property,type projectCashFlow} from './calculator';
import {indexCalendarYears} from './yearIndex';

export type AnnualProjectionRow=ReturnType<typeof projectCashFlow>[number];
export function annualPersonalTaxChanges(rows:AnnualProjectionRow[]){
 let cumulative=0;
 return rows.map(row=>{
  const incomeTax=Math.round(row.rentalIncomeTaxPayment)||0;
  const residentTax=Math.round(row.rentalResidentTaxPayment)||0;
  cumulative+=incomeTax+residentTax;
  return {incomeTax,residentTax,cumulative};
 });
}
export function taxEffectBreakdown(row:Pick<AnnualProjectionRow,'incomeTaxIncrease'|'residentTaxIncrease'|'depreciationTaxSaving'>){
 // Round the components first so the displayed yen amounts add up exactly.
 const withDepreciation=Math.round(row.incomeTaxIncrease)+Math.round(row.residentTaxIncrease);
 const depreciationEffect=-Math.round(row.depreciationTaxSaving);
 return {withoutDepreciation:withDepreciation-depreciationEffect,depreciationEffect,withDepreciation};
}
// Rental holding scenario only. Tax differences are settled in the following year.
export type ResidentCollection='ordinary'|'salary';
export function annualCashFlows(property:Property,rows:AnnualProjectionRow[],collection:ResidentCollection='ordinary',includePersonalTax=false) {
 let cumulative=0;
 const nextYearShare=collection==='ordinary'?3/4:7/12;
 const byYear=indexCalendarYears(rows);
 const ledger=cashFlowLedger(property,rows);
 return rows.map((row,index)=>{
  const previous=byYear.get(row.calendarYear-1);
  const older=byYear.get(row.calendarYear-2);
  const insurancePayment=row.insurancePayment;
  const operatingPayments=row.costs;
  const incomeTaxPayment=(includePersonalTax?(previous?.incomeTaxIncrease??0):0)+(row.soldScenario?(previous?.saleIncomeTax??0):0);
  const previousResidentPayment=((includePersonalTax?(previous?.residentTaxIncrease??0):0)+(row.soldScenario?(previous?.saleResidentTax??0):0))*nextYearShare;
  const olderResidentPayment=((includePersonalTax?(older?.residentTaxIncrease??0):0)+(row.soldScenario?(older?.saleResidentTax??0):0))*(1-nextYearShare);
  const residentTaxPayment=previousResidentPayment+olderResidentPayment;
  const operatingCash=row.income-operatingPayments+row.repairFund.expense-row.repairFund.contribution-row.repairFund.shortfall+row.repairFund.released-row.interest-incomeTaxPayment-residentTaxPayment;
  const principalPayment=row.debt-row.interest;
  const holdingCashFlow=operatingCash-principalPayment;
  const acquisitionPayment=index===0?initialCash(property):0;
  const saleNet=row.saleIncome-row.saleExpenses-row.saleRepayment;
  const netCashFlow=holdingCashFlow-acquisitionPayment+saleNet;
  cumulative+=netCashFlow;
  const yearLedger=ledger.filter(m=>m.year===row.calendarYear);
  return {money:yearLedger.reduce((n,m)=>addMoney(n,m.money),emptyMoney()),calendarYear:row.calendarYear,managementIncreaseRisk:row.managementIncreaseRisk,reserveIncreaseRisk:row.reserveIncreaseRisk,regularCashFlow:yearLedger.reduce((n,m)=>n+m.regular,0),temporaryCashFlow:yearLedger.reduce((n,m)=>n+m.temporary,0),repairContribution:row.repairFund.contribution,repairFundUsed:row.repairFund.fundUsed,repairShortfall:row.repairFund.shortfall,repairReleased:row.repairFund.released,repairPaid:row.repairFund.paid,income:row.income,grossRent:row.months.reduce((n,m)=>n+m.grossRent,0),renewalIncome:row.months.reduce((n,m)=>n+m.renewalIncome,0),vacancyLoss:row.months.reduce((n,m)=>n+m.vacancyLoss,0),insurancePayment,propertyTaxPayment:row.propertyTaxPayment,operatingPayments,
   interestPayment:row.interest,incomeTaxPayment,residentTaxPayment,previousResidentPayment,olderResidentPayment,operatingCash,
   principalPayment,holdingCashFlow,acquisitionPayment,netCashFlow,cumulative,saleNet,
   nextIncomeTaxPayment:(includePersonalTax?row.incomeTaxIncrease:0)+(row.soldScenario?row.saleIncomeTax:0),
   nextResidentTaxPayment:((includePersonalTax?row.residentTaxIncrease:0)+(row.soldScenario?row.saleResidentTax:0))*nextYearShare+((includePersonalTax?(previous?.residentTaxIncrease??0):0)+(row.soldScenario?(previous?.saleResidentTax??0):0))*(1-nextYearShare),
   nextPropertyTaxPayment:row.months.at(-1)?.propertyTaxOutstanding??0,
   laterResidentTaxPayment:((includePersonalTax?row.residentTaxIncrease:0)+(row.soldScenario?row.saleResidentTax:0))*(1-nextYearShare)};
 });
}
export function annualStatements(property:Property,row:AnnualProjectionRow) {
 const monthly=row.monthlyOperatingCosts;
 const costs=annualOperatingCash(row.months);
 const plCosts=allocatedOperatingCosts(costs,monthly,row.ownedMonths,property.reserveDeductible);
 const plOperatingCosts=sumOperatingCosts(plCosts);
 const acquisitionTaxExpense=row.year===1?(property.acquisitionTax??0)*10000:0;
 const plExpenses=plOperatingCosts+row.interest+row.depreciation+acquisitionTaxExpense;
 const plIncome=row.income-plExpenses;
 const grossRent=row.months.reduce((n,m)=>n+m.grossRent,0);
 const renewalIncome=row.months.reduce((sum,m)=>sum+m.renewalIncome,0);
 const vacancyLoss=row.months.reduce((sum,m)=>sum+m.vacancyLoss,0);
 const principalRepaid=row.debt-row.interest;
 // Cash starts at zero after the purchase; acquisition cash outlay is shown separately.
 const cashBeforeRepairPlans=row.cumulativeInvestment+initialCash(property);
 const deposits=cashBeforeRepairPlans;
 const repairFundBalance=row.repairFund.balance;
 const propertyValue=row.soldScenario&&row.ownedMonths===0||row.saleIncome>0?0:property.price*10000;
 const assets=propertyValue+deposits+repairFundBalance;
 const liabilities=row.balance;
 return {managementIncreaseRisk:row.managementIncreaseRisk,reserveIncreaseRisk:row.reserveIncreaseRisk,costs,plCosts,plOperatingCosts,acquisitionTaxExpense,plExpenses,plIncome,grossRent,renewalIncome,vacancyLoss,principalRepaid,interest:row.interest,cashBeforeRepairPlans,repairFundBalance,
  operatingCashFlow:row.investmentCashFlow,deposits,propertyValue,assets,liabilities,equity:assets-liabilities,
  depreciation:row.depreciation,propertyIncome:row.propertyIncome,taxableProperty:row.taxableProperty,
  incomeTaxIncrease:row.incomeTaxIncrease,residentTaxIncrease:row.residentTaxIncrease,afterTaxCashFlow:row.afterTaxCashFlow,
  cumulativeAfterTax:row.cumulativeAfterTax,depreciationTaxSaving:row.depreciationTaxSaving,
  initialCash:initialCash(property),cumulativeAfterInitial:row.cumulativeInvestment,
  openingDebt:row.balance+principalRepaid+row.saleRepayment};
}
