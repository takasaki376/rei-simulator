export type ReserveContributionPeriod={id:string;startYear:number;endYear:number|null;monthlyAmount:number};
export type ReserveContributionPlan={enabled:boolean;periods:ReserveContributionPeriod[]};
export function reserveContributionPlanErrors(value:unknown):string[]{
 if(value===undefined)return [];
 const p=value as ReserveContributionPlan;
 if(!p||typeof p.enabled!=='boolean'||!Array.isArray(p.periods)||p.periods.length>100)return ['修繕積立金の計画は100期間以内で設定してください。'];
 const errors:string[]=[];
 p.periods.forEach((row,i)=>{if(!row||typeof row.id!=='string'||!row.id||p.periods.slice(0,i).some(x=>x?.id===row.id)||!Number.isInteger(row.startYear)||row.startYear<1900||row.startYear>2300||(row.endYear!==null&&(!Number.isInteger(row.endYear)||row.endYear<row.startYear||row.endYear>2300))||!Number.isFinite(row.monthlyAmount)||row.monthlyAmount<0||row.monthlyAmount>1e7)errors.push(`期間${i+1}の年・月額を確認してください。`);if(row&&p.periods.slice(0,i).some(x=>x&&row.startYear<=(x.endYear??Infinity)&&x.startYear<=(row.endYear??Infinity)))errors.push(`期間${i+1}が他の期間と重なっています。`);});return errors;
}
export function plannedReserveAmount(base:number,year:number,plan?:ReserveContributionPlan){
 if(!plan?.enabled||reserveContributionPlanErrors(plan).length)return base;
 return plan.periods.find(row=>year>=row.startYear&&year<=(row.endYear??Infinity))?.monthlyAmount??base;
}
