import type {Property} from './calculator';

export const ownerCostLabels={initialDown:'頭金',initialClosing:'購入諸費用（自己負担）',initialTax:'不動産取得税',initialOther:'初期自己負担（その他）',loanPrincipal:'ローン元金返済',loanInterest:'ローン利息',prepayment:'繰上返済（自己資金）',internalSaving:'内部メンテ積立',management:'管理費（管理組合）',managementIncreaseRisk:'管理費の上昇リスク（未確定）',reserve:'修繕積立金（管理組合）',reserveIncreaseRisk:'修繕積立金の上昇リスク（未確定）',agency:'管理委託費',accountant:'税理士費用',tax:'固定資産税等',insurance:'火災・地震保険',repair:'メンテ費（実費）',warranty:'設備故障の保証料',other:'その他の運営費'};
export type OwnerCostKey=keyof typeof ownerCostLabels;
export type OwnerCostBreakdown=Record<OwnerCostKey,number>;
export const operatingOwnerKeys=['internalSaving','management','managementIncreaseRisk','reserve','reserveIncreaseRisk','agency','accountant','tax','insurance','repair','warranty','other'] as const;
export function emptyOwnerCosts():OwnerCostBreakdown{return Object.fromEntries(Object.keys(ownerCostLabels).map(key=>[key,0])) as OwnerCostBreakdown;}
export function addOwnerCosts(target:OwnerCostBreakdown,source:OwnerCostBreakdown){for(const key of Object.keys(target) as OwnerCostKey[])target[key]+=source[key];}

export function monthlyOwnerCosts(income:number,principal:number,interest:number,costs:Partial<OwnerCostBreakdown>){
 const result=emptyOwnerCosts();let remaining=Math.max(0,income);
 for(const [key,value] of [['loanPrincipal',principal],['loanInterest',interest]] as const){const paid=Math.min(remaining,Math.max(0,value));remaining-=paid;result[key]=Math.max(0,value)-paid;}
 const total=operatingOwnerKeys.reduce((sum,key)=>sum+Math.max(0,costs[key]??0),0);
 const ownerShare=total>0?Math.max(0,total-remaining)/total:0;
 for(const key of operatingOwnerKeys)result[key]=Math.max(0,costs[key]??0)*ownerShare;
 return result;
}
export function initialOwnerCosts(property:Property,amount:number){
 const result=emptyOwnerCosts();
 const down=property.down*10000,closing=property.financeClosing?0:property.closing*10000,tax=(property.acquisitionTax??0)*10000,total=down+closing+tax;
 if(total>0){result.initialDown=amount*down/total;result.initialClosing=amount*closing/total;result.initialTax=amount-result.initialDown-result.initialClosing;}
 else result.initialOther=amount;
 return result;
}
