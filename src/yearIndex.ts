// Match Array.find semantics if callers supply duplicate years: keep the first.
export function indexCalendarYears<T extends {calendarYear:number}>(rows:readonly T[]){
 const result=new Map<number,T>();
 for(const row of rows)if(!result.has(row.calendarYear))result.set(row.calendarYear,row);
 return result;
}
