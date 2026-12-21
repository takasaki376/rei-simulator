import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {repairPlan} from './repairPlan';
import {scheduledFailures} from './repairWarranty';

export function repairMonthDetails(property:Property,rows:AnnualProjectionRow[],elapsedMonths:number){
 const months=rows.flatMap(row=>row.months),month=months.find(m=>m.elapsedMonths===elapsedMonths);
 if(!month||!rows.length)return null;
 const saleAfter=rows[0].soldScenario?rows.reduce((n,r)=>n+r.ownedMonths,0):Infinity;
 const startYear=rows[0].calendarYear,horizon=rows.length;
 const plan=repairPlan(property,startYear,horizon,saleAfter);
 const extension=Math.max(0,...(property.repairTargets??[]).map(t=>t.interval));
 const failures=new Map(scheduledFailures(property,startYear,horizon+extension).map(e=>[e.id,e]));
 const details=plan.targets.flatMap(t=>{
  const f=failures.get(t.id);
  const cycles=[{...t,name:t.name||'名称未設定',expense:true,units:f?.units??null,unitCost:f?.unitCost??null,gross:f?.gross??t.amount,covered:f?.covered??0},...(t.secondTarget?[{...t.secondTarget,name:`${t.name||'名称未設定'}（２回目）`,expense:true,units:null,unitCost:null,gross:t.secondTarget.amount,covered:0}]:[])];
  const sharedTarget=f&&property.repairTargets?.find(target=>f.id===`failure-${target.id}-${f.year*12+f.month-1}`);
  const sharedMonth=sharedTarget?.interval?repairPlan({...property,repairEvents:[],repairTargets:[sharedTarget]},startYear,horizon,saleAfter).months[elapsedMonths-1]:undefined;
  return cycles.filter(c=>elapsedMonths<=saleAfter&&c.active&&(sharedMonth?elapsedMonths<=c.due&&elapsedMonths>c.due-sharedTarget!.interval*12:elapsedMonths>=c.start&&elapsedMonths<=c.due)).map(c=>{
   const contribution=sharedMonth?.contribution??Math.min(c.monthly,Math.max(0,c.amount-c.monthly*(elapsedMonths-c.start)));
   const due=c.due===elapsedMonths;
   return {name:c.name,source:f?'共通メンテ対象':'旧メンテ予定',year:startYear+Math.floor((c.due-1)/12),month:(c.due-1)%12+1,
    units:c.units,unitCost:c.unitCost,gross:c.gross,covered:c.covered,owner:c.amount,contribution,due,
    payment:due?c.amount:0,expense:due&&c.expense?c.amount:0,
    balance:sharedMonth?.balance??(due?0:Math.min(c.amount,c.monthly*(elapsedMonths-c.start+1)))};
  });
 });
 const opening=months.find(m=>m.elapsedMonths===elapsedMonths-1)?.repairFund.balance??0;let availableFund=opening+month.repairFund.contribution;
 const payments=details.filter(d=>d.due).map(d=>{const fundUsed=Math.min(availableFund,d.payment);availableFund-=fundUsed;return {...d,fundUsed,shortfall:d.payment-fundUsed};});
 return {fundUsed:month.repairFund.fundUsed,shortfall:month.repairFund.shortfall,year:month.calendarYear,month:month.month,expense:month.repairPayment,payment:month.repairFund.paid,
  contribution:month.repairFund.contribution,balance:month.repairFund.balance,released:month.repairFund.released,
  opening:months.find(m=>m.elapsedMonths===elapsedMonths-1)?.repairFund.balance??0,warranty:month.warrantyPremium,
  payments,savings:details.filter(d=>d.contribution>0)};
}
