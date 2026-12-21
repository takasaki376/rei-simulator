import {effectiveRepairWarranty,scheduledFailures} from './repairWarranty';
import type {Property} from './calculator';
export function sumRepairMonths(months:readonly ReturnType<typeof repairPlan>['months'][number][]){const last=months.at(-1)!;return {...last,contribution:months.reduce((n,m)=>n+m.contribution,0),paid:months.reduce((n,m)=>n+m.paid,0),expense:months.reduce((n,m)=>n+m.expense,0),fundUsed:months.reduce((n,m)=>n+m.fundUsed,0),shortfall:months.reduce((n,m)=>n+m.shortfall,0),released:months.reduce((n,m)=>n+m.released,0)};}

export type RepairEvent={id:string;name:string;year:number;month:number;amount:number;
 expense?:boolean;savingStart?:number;savingDuration?:number;
 second?:{year:number;month:number;amount?:number}};
export function validRepairEvents(value:unknown):value is RepairEvent[]{
 if(!Array.isArray(value)||value.length>200)return false;
 return value.every(e=>e&&typeof e.id==='string'&&e.id.length>0&&typeof e.name==='string'
  &&Number.isInteger(e.year)&&e.year>=1900&&e.year<=2300&&Number.isInteger(e.month)&&e.month>=1&&e.month<=12
  &&Number.isInteger(e.amount)&&e.amount>=0&&e.amount<=10000000000
  &&(e.second===undefined||(e.second&&Number.isInteger(e.second.year)&&e.second.year>=1900&&e.second.year<=2300
   &&Number.isInteger(e.second.month)&&e.second.month>=1&&e.second.month<=12
   &&(e.second.amount===undefined||(Number.isInteger(e.second.amount)&&e.second.amount>=0&&e.second.amount<=10000000000)))))
  &&new Set(value.map(e=>e.id)).size===value.length;
}
export function repairPlan(property:Pick<Property,'repairEvents'|'repairTargets'|'repairUnits'|'repairWarranty'|'repairEnrollment'|'managementCompany'|'constructionYear'|'constructionMonth'|'propertyType'|'purchaseTerms'>,startYear:number,horizon:number,saleAfterMonths=Infinity,startMonth=property.purchaseTerms?Number(property.purchaseTerms.date.slice(5,7)):1){
 property={...property,repairWarranty:effectiveRepairWarranty(property as Property)};
 const extension=Math.max(0,...(property.repairTargets??[]).map(t=>t.interval));
 const counts=new Map<string,number>();
 const failures=scheduledFailures(property as Property,startYear,horizon+extension,startMonth).map(event=>{
  const target=(property.repairTargets??[]).find(t=>event.id===`failure-${t.id}-${event.year*12+event.month-1}`)!;
  if(!target.interval)return event;
  const index=counts.get(target.id)??0;counts.set(target.id,index+1);
  return {...event,savingStart:1+index*target.interval*12,savingDuration:target.interval*12};
 });
 const events:RepairEvent[]=[...(property.repairEvents??[]),...failures];
 const targets=events.map(event=>{
  const due=(event.year-startYear)*12+event.month-(startMonth-1);
  const secondDue=event.second?(event.second.year-startYear)*12+event.second.month-(startMonth-1):0;
  const secondStart=Math.max(1,due+1);
  const secondDuration=secondDue-secondStart+1;
  const secondValid=secondDue>due&&secondDuration>0;
  const secondActive=!!event.second&&secondValid&&secondDue>=1&&secondDue<=saleAfterMonths;
  const secondAmount=event.second?.amount??event.amount;
  const secondTarget=event.second?{due:secondDue,start:secondStart,duration:secondDuration,amount:secondAmount,
   active:secondActive,valid:secondDue>due,monthly:secondActive?Math.ceil(secondAmount/secondDuration):0}:undefined;
  const start=event.savingStart??1;
  const savingEnd=event.savingDuration?start+event.savingDuration-1:due;
  const active=due>=1&&(event.savingDuration?start<=saleAfterMonths:due<=saleAfterMonths);
  return {...event,due,start,savingEnd,active,secondTarget,
   monthly:active?(event.savingDuration?event.amount/event.savingDuration:Math.ceil(event.amount/(due-start+1))):0};
 });
 const cycles=targets.flatMap(target=>target.secondTarget?[target,target.secondTarget]:[target]);
 let balance=0,transfers=0,payments=0,releasedTotal=0;
 const months=Array.from({length:horizon*12},(_,i)=>{
  const elapsed=i+1;
  let contribution=0,paid=0,released=0,expense=0;
  for(const target of cycles){
   if(!target.active||elapsed>saleAfterMonths)continue;
   const savingEnd='savingEnd' in target?target.savingEnd:target.due;
   if(elapsed>=target.start&&elapsed<=savingEnd)contribution+=('savingDuration' in target&&target.savingDuration)?target.monthly:Math.min(target.monthly,Math.max(0,target.amount-target.monthly*(elapsed-target.start)));
   if(elapsed===target.due){paid+=target.amount;expense+=target.amount;}
  }
  // Contributions leave the spending account. Repairs draw the fund first;
  // only a shortage is paid again from that month's spending account.
  const fundUsed=Math.min(balance+contribution,paid),shortfall=Math.max(0,paid-fundUsed);
  balance=Math.max(0,balance+contribution-fundUsed);transfers+=contribution;payments+=paid;
  if(elapsed===saleAfterMonths){released=balance;balance=0;releasedTotal+=released;}
  return {elapsedMonths:elapsed,year:startYear+Math.floor((i+startMonth-1)/12),month:(i+startMonth-1)%12+1,
   contribution,paid,expense,fundUsed,shortfall,released,balance,cumulativeTransfersNet:transfers-releasedTotal,cumulativePayments:payments};
 });
 const years=Array.from({length:horizon},(_,i)=>{
  const slice=months.slice(i*12,i*12+12),last=slice[11];
  return {...last,contribution:slice.reduce((s,m)=>s+m.contribution,0),paid:slice.reduce((s,m)=>s+m.paid,0),expense:slice.reduce((s,m)=>s+m.expense,0),fundUsed:slice.reduce((s,m)=>s+m.fundUsed,0),shortfall:slice.reduce((s,m)=>s+m.shortfall,0),released:slice.reduce((s,m)=>s+m.released,0)};
 });
 return {targets,months,years,initialMonthly:months[0]?.contribution??0};
}
