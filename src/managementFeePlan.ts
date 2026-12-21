export type ManagementFeePeriod={id:string;startMonth:string;endMonth:string|null;monthlyAmount:number};
export type ManagementFeePlan={enabled:boolean;periods:ManagementFeePeriod[]};
export function validPlanMonth(value:unknown):value is string{return typeof value==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(value)&&Number(value.slice(0,4))>=1900&&Number(value.slice(0,4))<=2300;}
export function managementFeePlanErrors(value:unknown):string[]{
 if(value===undefined)return [];const p=value as ManagementFeePlan;
 if(!p||typeof p.enabled!=='boolean'||!Array.isArray(p.periods)||p.periods.length>100)return ['管理費の計画は100期間以内で設定してください。'];const errors:string[]=[];
 p.periods.forEach((r,i)=>{if(!r||typeof r.id!=='string'||!r.id||p.periods.slice(0,i).some(x=>x?.id===r.id)||!validPlanMonth(r.startMonth)||(r.endMonth!==null&&(!validPlanMonth(r.endMonth)||r.endMonth<r.startMonth))||!Number.isFinite(r.monthlyAmount)||r.monthlyAmount<0||r.monthlyAmount>1e7)errors.push(`管理費の期間${i+1}の年月・月額を確認してください。`);if(r&&p.periods.slice(0,i).some(x=>x&&r.startMonth<=(x.endMonth??'9999-12')&&x.startMonth<=(r.endMonth??'9999-12')))errors.push(`管理費の期間${i+1}が他の期間と重なっています。`);});return errors;
}
export function managementFeePeriodAt(year:number,month:number,plan?:ManagementFeePlan){if(!plan?.enabled||managementFeePlanErrors(plan).length)return undefined;const date=`${year}-${String(month).padStart(2,'0')}`;return plan.periods.find(r=>date>=r.startMonth&&date<=(r.endMonth??'9999-12'));}
export function plannedManagementAmount(base:number,year:number,month:number,plan?:ManagementFeePlan){return managementFeePeriodAt(year,month,plan)?.monthlyAmount??base;}
