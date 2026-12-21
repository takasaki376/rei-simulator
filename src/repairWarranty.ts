import type {RepairEvent} from './repairPlan';
import type {Property} from './calculator';
import {parseAcquisitionDate} from './acquisitionDate';
export type RepairTarget={id:string;name:string;scope:'all'|'apartmentBuilding';firstAge:number;interval:number;unitCost:number};
export type RepairWarranty={enabled:boolean;startDate?:string;amount:number;period:'month'|'year';coverage:{targetId:string;mode:'full'|'limited';limit:number}[]};
export type RepairEnrollment={enabled:boolean;startDate?:string};
export function validRepairEnrollment(v:unknown):v is RepairEnrollment{if(!v||typeof v!=='object')return false;const e=v as RepairEnrollment;return typeof e.enabled==='boolean'&&(e.startDate===undefined||!!e.startDate&&!!parseAcquisitionDate(e.startDate));}
export function warrantyEnrollment(p:Pick<Property,'repairEnrollment'|'repairWarranty'>):RepairEnrollment{const w=p.repairEnrollment??p.repairWarranty;return {enabled:w?.enabled??false,...(w?.startDate?{startDate:w.startDate}:{})};}
export function companyRepairWarranty(enrollment:RepairEnrollment,company?:Property['managementCompany']):RepairWarranty{const offer=company?.equipmentWarranty;return {...enrollment,amount:offer?.provided?offer.amount:0,period:offer?.provided?offer.period:'month',coverage:offer?.provided?offer.coverage.map(c=>({...c})):[]};}
export function effectiveRepairWarranty(p:Pick<Property,'repairEnrollment'|'repairWarranty'|'managementCompany'>):RepairWarranty{if(p.managementCompany||p.repairEnrollment)return companyRepairWarranty(warrantyEnrollment(p),p.managementCompany);return p.repairWarranty??{enabled:false,amount:0,period:'month',coverage:[]};}
export function withEffectiveRepairWarranty(p:Property):Property{return {...p,repairWarranty:effectiveRepairWarranty(p)};}
export function changeWarrantyPeriod(warranty:RepairWarranty,period:RepairWarranty['period']):RepairWarranty{return {...warranty,period,amount:warranty.amount/(warranty.period==='year'?12:1)*(period==='year'?12:1)};}
export const defaultRepairTargets:RepairTarget[]=[
 {id:'aircon',name:'エアコン交換',scope:'all',firstAge:10,interval:10,unitCost:150000},
 {id:'exterior',name:'外壁塗装',scope:'apartmentBuilding',firstAge:15,interval:15,unitCost:1500000},
 {id:'roof',name:'屋根の点検・メンテナンス',scope:'apartmentBuilding',firstAge:15,interval:15,unitCost:1000000},
];
export function validRepairTargets(v:unknown):v is RepairTarget[]{return Array.isArray(v)&&v.length<=100&&new Set(v.map(t=>t?.id)).size===v.length&&v.every(t=>t&&typeof t.id==='string'&&t.id.length>0&&typeof t.name==='string'&&['all','apartmentBuilding'].includes(t.scope)&&Number.isInteger(t.firstAge)&&t.firstAge>=1&&t.firstAge<=200&&Number.isInteger(t.interval)&&t.interval>=0&&t.interval<=200&&Number.isFinite(t.unitCost)&&t.unitCost>=0&&t.unitCost<=1e10);}
export function validRepairUnits(v:unknown):v is Record<string,number>{return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(n=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=10000);}
export function validRepairWarranty(v:unknown):v is RepairWarranty{if(!v||typeof v!=='object')return false;const w=v as RepairWarranty;if(w.startDate!==undefined&&(!w.startDate||!parseAcquisitionDate(w.startDate)))return false;return typeof w.enabled==='boolean'&&Number.isFinite(w.amount)&&w.amount>=0&&w.amount<=1e10&&['month','year'].includes(w.period)&&Array.isArray(w.coverage)&&w.coverage.length<=100&&new Set(w.coverage.map(c=>c?.targetId)).size===w.coverage.length&&w.coverage.every(c=>c&&typeof c.targetId==='string'&&['full','limited'].includes(c.mode)&&Number.isFinite(c.limit)&&c.limit>=0&&c.limit<=1e10);}
export function warrantyActive(p:Pick<Property,'repairWarranty'|'repairEnrollment'|'managementCompany'>,year:number,month:number){const w=effectiveRepairWarranty(p);if(!w.enabled||(p.managementCompany||p.repairEnrollment)&&!p.managementCompany?.equipmentWarranty?.provided)return false;const d=w.startDate?parseAcquisitionDate(w.startDate):null;return !d||year*12+month>=d.acquisitionYear!*12+d.acquisitionMonth!;}
export function warrantyMonthly(p:Property,year?:number,month=1){const w=effectiveRepairWarranty(p);return w.enabled&&(year===undefined||warrantyActive(p,year,month))?w.amount/(w.period==='year'?12:1):0;}
export function warrantyPayment(p:Property,elapsed:number,startYear=p.purchaseTerms?Number(p.purchaseTerms.date.slice(0,4)):p.acquisitionYear??2026,startMonth=p.purchaseTerms?Number(p.purchaseTerms.date.slice(5,7)):1){const w=effectiveRepairWarranty(p),absolute=startYear*12+startMonth-1+elapsed,year=Math.floor(absolute/12),month=absolute%12+1;if(!warrantyActive(p,year,month))return 0;const d=w.startDate?parseAcquisitionDate(w.startDate):null,offset=d?Math.max(0,d.acquisitionYear!*12+d.acquisitionMonth!-1-(startYear*12+startMonth-1)):0;return w.period==='month'?w.amount:(elapsed-offset)%12===0?w.amount:0;}
export function applicableRepairTargets(p:Property){return (p.repairTargets??[]).filter(t=>t.scope==='all'||p.propertyType==='apartmentBuilding');}
export function scheduledFailures(p:Property,startYear:number,horizon:number,startMonth=p.purchaseTerms?Number(p.purchaseTerms.date.slice(5,7)):1):(RepairEvent&{gross:number;covered:number;units:number;unitCost:number})[]{
 p=withEffectiveRepairWarranty(p);
 if(p.constructionYear===undefined)return [];
 const built=p.constructionYear*12+(p.constructionMonth??1)-1,start=startYear*12+startMonth-1,end=start+horizon*12;
 return applicableRepairTargets(p).flatMap(t=>{
  const units=p.repairUnits?.[t.id]??0;if(!units)return [];
  const events=[];
  // Each replacement cycle funds only its own next failure, never all future failures at once.
  for(let date=built+t.firstAge*12;date<end;date+=t.interval*12){
   const coverage=warrantyActive(p,Math.floor(date/12),date%12+1)?p.repairWarranty?.coverage.find(c=>c.targetId===t.id):undefined;
   const covered=coverage?.mode==='full'?t.unitCost:coverage?Math.min(t.unitCost,coverage.limit):0,owner=Math.max(0,t.unitCost-covered)*units;
   if(date>=start)events.push({id:`failure-${t.id}-${date}`,name:t.name,year:Math.floor(date/12),month:date%12+1,amount:owner,gross:t.unitCost*units,covered:covered*units,units,unitCost:t.unitCost,expense:true as const,savingStart:t.interval>0?Math.max(1,date-start-t.interval*12+2):1});
   if(t.interval===0)break;
  }
  return events;
 });
}
