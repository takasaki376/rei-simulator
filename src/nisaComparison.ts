import {maintenanceCash} from './maintenanceCash';
import {initialCash,type Property,type ProjectionSettings} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {repairPlan} from './repairPlan';

// Adult NISA, unused allowance, one fund eligible for both investment categories.
// Growth: 2.4m/year and 12m principal; regular accumulation: 0.1m/month.
// Combined principal limit: 18m. Uninvested cash earns no return and carries forward.
export function simulateNisa(initial:number,contributions:readonly number[],annualReturn:number){
 const factor=Math.pow(1+annualReturn/100,1/12);
 let balance=0,cash=initial,principal=initial,invested=0,growthPrincipal=0,growthThisYear=0;
 let firstContribution=0;
 const months=contributions.map((amount,index)=>{
  if(index%12===0)growthThisYear=0;
  const buyGrowth=()=>{
   const value=Math.max(0,Math.min(cash,2400000-growthThisYear,12000000-growthPrincipal,18000000-invested));
   cash-=value;balance+=value;invested+=value;growthPrincipal+=value;growthThisYear+=value;
  };
  buyGrowth();
  balance*=factor;
  const contribution=Math.max(0,amount);if(index===0)firstContribution=contribution;
  cash+=contribution;principal+=contribution;
  const accumulation=Math.max(0,Math.min(cash,100000,18000000-invested));
  cash-=accumulation;balance+=accumulation;invested+=accumulation;
  buyGrowth();
  return {elapsedMonths:index+1,contribution,principal,invested,balance,cash,
   profit:balance+cash-principal,value:balance+cash,growthPrincipal};
 });
 const last=months.at(-1);
 return {months,firstContribution,principal:last?.principal??initial,invested:last?.invested??0,
  balance:last?.balance??0,cash:last?.cash??initial,profit:last?.profit??0,value:last?.value??initial};
}

export function nisaComparison(property:Property,settings:ProjectionSettings,holdingRows:AnnualProjectionRow[]){
 const allMonths=holdingRows.flatMap(row=>row.months).filter(m=>m.elapsedMonths>0&&m.elapsedMonths<=settings.horizon*12);
 const calculate=(length:number)=>{
  // Each point assumes ownership until that point; plans after that sale are excluded.
  const repairs=repairPlan(property,settings.startYear??2026,Math.ceil(length/12),length);
  const contributions=allMonths.slice(0,length).map((m,i)=>{
   const costs=holdingRows[Math.floor(i/12)].monthlyOperatingCosts;
   const afterSaving=m.cashFlow-maintenanceCash(m.repairFund)+maintenanceCash(repairs.months[i]);
   return Math.max(0,-afterSaving);
  });
  return simulateNisa(initialCash(property),contributions,settings.nisaReturn??0);
 };
 const years=holdingRows.map(row=>({...calculate(allMonths.filter(m=>m.calendarYear<=row.calendarYear).length),calendarYear:row.calendarYear}));
 const selectedMonths=Math.min(allMonths.length,Math.max(1,settings.saleAfterMonths??allMonths.length));
 return {years,selected:calculate(selectedMonths),selectedMonths};
}
