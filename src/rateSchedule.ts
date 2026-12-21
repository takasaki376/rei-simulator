import type {ProjectionSettings,RatePeriod} from './calculator';

export function ratePeriodsFor(settings:ProjectionSettings):RatePeriod[]{
 return settings.ratePeriods??[{
  startYear:settings.startYear??2026,
  endYear:null,
  intervalMonths:Math.max(6,Math.round((settings.rateEvery??2)*12)),
  step:settings.rateStep??0,
 }];
}

// Month is zero-based, matching the monthly projection loop. The first month
// always keeps the initial rate, even when a schedule starts on that date.
export function reviewBaseRate(baseRate:number,periods:RatePeriod[],year:number,month:number,elapsed:number,anchorMonth=0){
 const period=periods.find(p=>year>=p.startYear&&year<=(p.endYear??Infinity));
 const review=elapsed>0&&period!==undefined&&((year-period.startYear)*12+month-anchorMonth)%period.intervalMonths===0;
 return {review,baseRate:review?Math.round(Math.min(20,Math.max(0,baseRate+period.step))*1e10)/1e10:baseRate};
}
