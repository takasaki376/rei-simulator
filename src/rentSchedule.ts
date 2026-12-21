export type RentPeriod={startYear:number;endYear:number|null;mode:'percent'|'amount';value:number;capEnabled?:boolean;capPercent?:number};
export const maxRentCapPercent=1000000;
// The base is the registered monthly rent before vacancy deductions or reviews.
export function rentUpperLimit(initialRent:number,period:RentPeriod):number|null{
 return period.endYear===null&&period.capEnabled===true?initialRent*(1+(period.capPercent??0)/100):null;
}
type RentSettings={startYear?:number;rentGrowth:number;rentGrowthMode?:'percent'|'amount';rentGrowthAmount?:number;rentPeriods?:RentPeriod[]};
export function rentPeriodsFor(settings:RentSettings):RentPeriod[]{
 return settings.rentPeriods??[{startYear:settings.startYear??2026,endYear:null,mode:settings.rentGrowthMode??'percent',value:settings.rentGrowthMode==='amount'?(settings.rentGrowthAmount??0):settings.rentGrowth}];
}
export function rentPeriodErrors(settings:Pick<RentSettings,'rentPeriods'>):string[]{
 const periods=settings.rentPeriods;
 if(periods===undefined)return [];
 if(!Array.isArray(periods)||periods.length>100)return ['家賃の期間は100件以内で設定してください。'];
 const errors:string[]=[];
 periods.forEach((p,i)=>{
  if(!p||!Number.isInteger(p.startYear)||p.startYear<1900||p.startYear>2300||(p.endYear!==null&&(!Number.isInteger(p.endYear)||p.endYear<p.startYear||p.endYear>2300))||!['percent','amount'].includes(p.mode)||!Number.isFinite(p.value)||p.value<(p.mode==='amount'?0:-100)||p.value>(p.mode==='amount'?1e8:100))errors.push(`家賃の期間${i+1}の年・指定方法・上昇幅を確認してください。`);
  if(p&&periods.slice(0,i).some(q=>q&&p.startYear<=(q.endYear??Infinity)&&q.startYear<=(p.endYear??Infinity)))errors.push(`家賃の期間${i+1}が他の期間と重なっています。`);
  if(p&&((p.capEnabled!==undefined&&typeof p.capEnabled!=='boolean')||(p.endYear===null&&p.capEnabled===true&&(typeof p.capPercent!=='number'||!Number.isFinite(p.capPercent)||p.capPercent<0||p.capPercent>maxRentCapPercent))))errors.push(`家賃の期間${i+1}の上昇上限率は０〜${maxRentCapPercent.toLocaleString('ja-JP')}％で指定してください。`);
 });
 return errors;
}
// Reviews remain anchored to the simulation start: year 3, 5, 7 ... .
// A new period changes the increment at the next review, not the review date.
export function scheduledRent(initialRent:number,calendarYear:number,settings:RentSettings){
 let rent=initialRent;
 const start=settings.startYear??2026;
 const periods=rentPeriodsFor(settings);
 for(let year=start+2;year<=calendarYear;year+=2){
  const p=periods.find(p=>year>=p.startYear&&year<=(p.endYear??Infinity));
  if(p){
   const next=p.mode==='amount'?rent+p.value:rent*(1+p.value/100);
   const cap=rentUpperLimit(initialRent,p);
   // Limit future increases, without forcing a cut if a previous period already exceeded the cap.
   rent=cap!==null&&next>rent?Math.max(rent,Math.min(next,cap)):next;
  }
 }
 return rent;
}
