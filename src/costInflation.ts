import type {ProjectionSettings} from './calculator';
export type InflationPeriod={startYear:number;endYear:number|null;managementEveryYears:number;managementRate:number;reserveEveryYears:number;reserveRate:number};
export function inflationPeriodErrors(periods:unknown):string[]{
 if(periods===undefined)return [];
 if(!Array.isArray(periods)||periods.length>100)return ['費用インフレの期間は100件以内で設定してください。'];
 const errors:string[]=[];
 periods.forEach((p,i)=>{
  if(!p||!Number.isInteger(p.startYear)||p.startYear<1900||p.startYear>2300||(p.endYear!==null&&(!Number.isInteger(p.endYear)||p.endYear<p.startYear||p.endYear>2300))||!['managementEveryYears','reserveEveryYears'].every(k=>Number.isInteger(p[k])&&p[k]>=1&&p[k]<=50)||!['managementRate','reserveRate'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=100))errors.push(`費用インフレの期間${i+1}の年・改定間隔・上昇率を確認してください。`);
  if(p&&periods.slice(0,i).some(q=>q&&p.startYear<=(q.endYear??Infinity)&&q.startYear<=(p.endYear??Infinity)))errors.push(`費用インフレの期間${i+1}が他の期間と重なっています。`);
 });
 return errors;
}
export function inflatedCost(base:number,kind:'management'|'reserve',calendarYear:number,startYear:number,settings:ProjectionSettings){
 if(settings.inflationPeriods===undefined)return base*Math.pow(1+(kind==='management'?settings.managementInflation??0:settings.reserveInflation??0)/100,calendarYear-startYear);
 let factor=1;
 for(let year=startYear+1;year<=calendarYear;year++){
  const p=settings.inflationPeriods.find(p=>year>=p.startYear&&year<=(p.endYear??Infinity));
  if(p){const every=kind==='management'?p.managementEveryYears:p.reserveEveryYears,rate=kind==='management'?p.managementRate:p.reserveRate;if((year-p.startYear)%every===0)factor*=1+rate/100;}
 }
 return base*factor;
}
export function displayedInflationPeriods(settings:ProjectionSettings):InflationPeriod[]{return settings.inflationPeriods??[{startYear:settings.startYear??2026,endYear:null,managementEveryYears:1,managementRate:settings.managementInflation??0,reserveEveryYears:1,reserveRate:settings.reserveInflation??0}];}
