import type {Property,projectCashFlow,recoverySummary} from './calculator';
import {saleRoi} from './saleRoi';
import {saleCcr} from './saleCcr';

export function holdingTotals(rows:ReturnType<typeof projectCashFlow>,elapsedMonths:number){
 let income=0,grossRent=0,renewalIncome=0,vacancyLoss=0,costs=0,interest=0;const cashFlows:number[]=[];
 for(const row of rows)for(const month of row.months){
  if(month.elapsedMonths>elapsedMonths)continue;
  income+=month.rentalIncome;grossRent+=month.grossRent;renewalIncome+=month.renewalIncome;vacancyLoss+=month.vacancyLoss;costs+=month.operatingPayment;interest+=month.loanInterest;
  cashFlows.push(month.cashFlow);
 }
 return {income,grossRent,renewalIncome,vacancyLoss,costs,interest,cashFlows};
}
export type HoldingTotals=ReturnType<typeof holdingTotals>;
export function saleMetrics(property:Property,sale:ReturnType<typeof recoverySummary>['selected'],totals:HoldingTotals){
 return {roi:saleRoi(property,sale,totals.costs,totals.interest),ccr:saleCcr(property,sale,totals.cashFlows)};
}
