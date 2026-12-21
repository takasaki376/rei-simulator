import type {Property} from './calculator';

export type RenewalTerms={mode:'months'|'fixed';amount:number;intervalMonths:number};
export function validRenewalTerms(value:unknown):value is RenewalTerms{
 if(!value||typeof value!=='object')return false;
 const v=value as RenewalTerms;
 return ['months','fixed'].includes(v.mode)&&Number.isFinite(v.amount)&&v.amount>=0&&Number.isInteger(v.intervalMonths)&&v.intervalMonths>=1&&v.intervalMonths<=600;
}
// Acquisition/start is month zero. The first renewal follows a full interval.
// Round the owner's contractual share once; vacancy risk applies to rent only.
export function renewalIncome(property:Property,rent:number,elapsed:number){
 const terms=property.renewalTerms??{mode:"months",amount:1,intervalMonths:24},share=property.managementCompany?.renewalOwnerPercent??0;
 if(!terms||elapsed<=0||elapsed%terms.intervalMonths!==0||share<=0)return 0;
 const fee=terms.mode==='months'?rent*terms.amount:terms.amount;
 return Math.round(fee*share/100);
}
