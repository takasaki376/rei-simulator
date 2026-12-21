import {plannedReserveAmount} from './reserveContributionPlan';
import {plannedManagementAmount,managementFeePeriodAt} from './managementFeePlan';
import type {Property,ProjectionSettings,operatingCosts} from './calculator';
import {inflatedCost} from './costInflation';
import {insurancePaymentAt,propertyTaxPaymentAt} from './periodCosts';
import {warrantyPayment} from './repairWarranty';

export type OperatingCosts=ReturnType<typeof operatingCosts>;
export function operatingCostForecast(base:OperatingCosts,year:number,startYear:number,settings:ProjectionSettings,property?:Property,elapsed?:number){
 const inflationYear=property?.purchaseTerms&&elapsed!==undefined?startYear+Math.floor(Math.max(0,elapsed)/12):year;
 const month=elapsed===undefined?1:((property?.purchaseTerms?Number(property.purchaseTerms.date.slice(5,7)):1)-1+elapsed)%12+1;
 const managementBase=plannedManagementAmount(base.management,year,month,property?.managementFeePlan),reserveBase=plannedReserveAmount(base.reserve,year,property?.reserveContributionPlan);
 const known=managementFeePeriodAt(year,month,property?.managementFeePlan),knownStart=known?Math.max(startYear*12+(property?.purchaseTerms?Number(property.purchaseTerms.date.slice(5,7)):1)-1,Number(known.startMonth.slice(0,4))*12+Number(known.startMonth.slice(5,7))-1):null;
 const managementStartYear=knownStart===null?startYear:Math.floor(knownStart/12),managementYear=knownStart===null?inflationYear:managementStartYear+Math.floor((year*12+month-1-knownStart)/12);
 const management=property?.managementIncreaseRiskEnabled===false?managementBase:inflatedCost(managementBase,'management',managementYear,managementStartYear,settings),reserve=property?.reserveIncreaseRiskEnabled===false?reserveBase:inflatedCost(reserveBase,'reserve',inflationYear,startYear,settings);
 return {costs:{...base,management,reserve},managementBase,reserveBase,managementIncreaseRisk:management-managementBase,reserveIncreaseRisk:reserve-reserveBase};
}
export function operatingCostsForYear(base:OperatingCosts,year:number,startYear:number,settings:ProjectionSettings,property?:Property,elapsed?:number):OperatingCosts{return operatingCostForecast(base,year,startYear,settings,property,elapsed).costs;}
export function displayedOperatingCosts<T extends {management:number;reserve:number}>(costs:T,managementIncreaseRisk=0,reserveIncreaseRisk=0){const m=Math.min(costs.management,managementIncreaseRisk),r=Math.min(costs.reserve,reserveIncreaseRisk);return {...costs,management:costs.management-m,reserve:costs.reserve-r,managementIncreaseRisk:m,reserveIncreaseRisk:r};}
export function monthlyOperatingCash(property:Property,costs:OperatingCosts,elapsed:number,ownedMonths:number,repair:number,startMonth=1,startYear=property.acquisitionYear??2026):OperatingCosts{
 const owned=elapsed<ownedMonths;
 const actual=Object.fromEntries(Object.entries(costs).map(([key,value])=>[key,owned?value:0])) as OperatingCosts;
 actual.tax=propertyTaxPaymentAt(costs.tax,elapsed,startMonth,ownedMonths);
 actual.insurance=owned?insurancePaymentAt(property.insuranceBilling,elapsed,costs.insurance):0;
 actual.warranty=owned?warrantyPayment(property,elapsed,startYear,startMonth):0;
 actual.repair=owned?repair:0;
 return actual;
}
export function sumOperatingCosts(costs:OperatingCosts){return Object.values(costs).reduce((sum,n)=>sum+n,0);}
// PL uses the insured period instead of the upfront cash premium. Reserve
// deductibility is a separate property setting; tax payment dates stay in CF.
export function allocatedOperatingCosts(actual:OperatingCosts,monthly:OperatingCosts,ownedMonths:number,reserveDeductible:boolean):OperatingCosts{
 return {...actual,insurance:monthly.insurance*ownedMonths,warranty:monthly.warranty*ownedMonths,reserve:reserveDeductible?actual.reserve:0};
}
export function annualOperatingCash(months:readonly {operatingCosts:OperatingCosts}[]):OperatingCosts{
 const totals={management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0,repair:0,warranty:0};
 for(const month of months)for(const key of Object.keys(totals) as (keyof OperatingCosts)[])totals[key]+=month.operatingCosts[key];
 return totals;
}
