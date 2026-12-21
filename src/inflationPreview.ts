import {plannedReserveAmount} from './reserveContributionPlan';
import {operatingCostsForYear} from './operatingCash';
import {operatingCosts,type Property,type ProjectionSettings} from './calculator';
import {displayedInflationPeriods,inflationPeriodErrors} from './costInflation';

export function inflationPreview(property:Property,settings:ProjectionSettings,index:number){
 const errors=inflationPeriodErrors(settings.inflationPeriods),period=displayedInflationPeriods(settings)[index];
 const rows:{year:number;initial:boolean;managementBefore:number;management:number;reserveBefore:number;reserve:number;managementReview:boolean;reserveReview:boolean}[]=[];
 const base=operatingCosts(property),start=settings.startYear??2026;
 if(errors.length||!period)return {errors,rows,base};
 const first=Math.max(start,period.startYear),last=Math.min(start+settings.horizon-1,period.endYear??Infinity);
 for(let year=first;year<=last;year++){
  const managementReview=year>start&&(year-period.startYear)%period.managementEveryYears===0,reserveReview=year>start&&(year-period.startYear)%period.reserveEveryYears===0;
  const reservePlanChange=plannedReserveAmount(base.reserve,year,property.reserveContributionPlan)!==plannedReserveAmount(base.reserve,year-1,property.reserveContributionPlan);
  if(year!==first&&!managementReview&&!reserveReview&&!reservePlanChange)continue;
  const before=operatingCostsForYear(base,Math.max(start,year-1),start,settings,property),after=operatingCostsForYear(base,year,start,settings,property);
  rows.push({year,initial:year===start,managementBefore:before.management,management:after.management,reserveBefore:before.reserve,reserve:after.reserve,managementReview,reserveReview});
 }
 return {errors,rows,base};
}
