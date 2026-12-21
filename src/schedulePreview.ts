import {ratePeriodErrors,type ProjectionSettings} from './calculator';
import {ratePeriodsFor,reviewBaseRate} from './rateSchedule';
import {rentPeriodsFor,scheduledRent} from './rentSchedule';

export function schedulePreview(kind:'rent'|'rate',index:number,initial:number,settings:ProjectionSettings){
 const errors=ratePeriodErrors(settings);
 const start=settings.startYear??2026,end=start+settings.horizon-1;
 const period=(kind==='rent'?rentPeriodsFor(settings):ratePeriodsFor(settings))[index];
 const rows:{year:number;month:number;before:number;after:number;initial:boolean}[]=[];
 if(errors.length||!period)return {errors,rows};
 let value=initial;
 const rates=ratePeriodsFor(settings);
 for(let elapsed=0;elapsed<settings.horizon*12;elapsed++){
  const year=start+Math.floor(elapsed/12),month=elapsed%12;
  const before=value;
  const review=kind==='rate'?reviewBaseRate(value,rates,year,month,elapsed):null;
  if(kind==='rate')value=review!.baseRate;
  else if(month===0)value=scheduledRent(initial,year,settings);
  const inside=year>=period.startYear&&year<=(period.endYear??end);
  const entry=inside&&(elapsed===0||year===period.startYear&&month===0);
  const changed=kind==='rate'?review!.review:month===0&&elapsed>0&&elapsed%24===0;
  if(inside&&(entry||changed))rows.push({year,month:month+1,before,after:value,initial:entry&&!changed});
 }
 return {errors,rows};
}
