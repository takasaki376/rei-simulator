export const forecastKeys=['optimistic','pessimistic'] as const;
export type ForecastKey=typeof forecastKeys[number];
export const forecastLabels:Record<ForecastKey,string>={optimistic:'楽観的予測',pessimistic:'悲観的予測'};
export const forecastColors:Record<ForecastKey,string>={optimistic:'#396d60',pessimistic:'#bd7941'};
export const oppositeForecast=(key:ForecastKey):ForecastKey=>key==='optimistic'?'pessimistic':'optimistic';
export function forecastYearRange(groups:{calendarYear:number}[][]){
 const years=groups.flatMap(rows=>rows.map(r=>r.calendarYear));
 if(!years.length)return {min:0,max:0,x:()=>65};
 const min=Math.min(...years),max=Math.max(...years);
 return {min,max,x:(year:number)=>65+(year-min)/Math.max(1,max-min)*620};
}
