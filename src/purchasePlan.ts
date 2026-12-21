import {purchaseOrigin,propertyPurchaseChoice} from './purchaseTerms';
import type {ForecastKey} from './forecasts';
import {validPrepayments,type PlanPrepayment} from './prepaymentTypes';
import type {PropertyFacts} from './portfolio';
export type PurchaseChoice={propertyId:string;year:number;month:number;initialCash:number|null;downPayment?:number|null;rateAdjustment?:number;buildingAtPurchase?:'registered'|'sameAge'|'new';saleDate?:{year:number;month:number}|null};
export function registeredPurchaseSaleDate(settings:import('./calculator').ProjectionSettings,choice:PurchaseChoice){
 const months=Math.min(settings.horizon*12,Math.max(1,settings.saleAfterMonths??settings.horizon*12));
 const absolute=choice.year*12+choice.month-1+months-1;
 return {year:Math.floor(absolute/12),month:absolute%12+1};
}
export function purchasePropertyFacts(facts:PropertyFacts,choice:PurchaseChoice,referenceYear=2026):PropertyFacts{
 if(facts.purchaseTerms)return {...facts,...purchaseOrigin(facts)};
 const result={...facts,acquisitionYear:choice.year,acquisitionMonth:choice.month,acquisitionDay:1};
 if(!['sameAge','new'].includes(choice.buildingAtPurchase??'')||facts.constructionYear===undefined)return result;
 // Preserve the registered building's age at the simulation's January baseline.
 // 'new' is the legacy name for this assumption and migrates to 'sameAge'.
 const ageMonths=Math.max(0,referenceYear*12-(facts.constructionYear*12+(facts.constructionMonth??1)-1));
 const built=choice.year*12+choice.month-1-ageMonths;
 return {...result,constructionYear:Math.floor(built/12),constructionMonth:built%12+1};
}
export function validPurchaseAdjustment(item:PurchaseChoice){
 const rate=item.rateAdjustment??0,date=item.saleDate;
 return (item.buildingAtPurchase===undefined||['registered','sameAge','new'].includes(item.buildingAtPurchase))&&Number.isFinite(rate)&&rate>=-1&&rate<=0&&Math.abs(rate*10-Math.round(rate*10))<1e-8&&(!date||Number.isInteger(date.year)&&date.year>=1900&&date.year<=2350&&Number.isInteger(date.month)&&date.month>=1&&date.month<=12);
}
export function purchaseSaleSettings(settings:import('./calculator').ProjectionSettings,choice:PurchaseChoice,buyYear:number,buyMonth:number){
 if(!validPurchaseAdjustment(choice))throw new Error('金利調整は調整なし、または−0.1〜−1.0ポイントを0.1単位で指定し、売却年月を確認してください。');
 if(!choice.saleDate)return settings;
 const months=(choice.saleDate.year-buyYear)*12+choice.saleDate.month-buyMonth+1;
 if(months<1||months>600)throw new Error('売却年月は購入月から50年以内の月末を指定してください。');
 return {...settings,saleAfterMonths:months,horizon:Math.max(settings.horizon,Math.ceil(months/12))};
}
export type PurchasePlan={forecast:ForecastKey;items:PurchaseChoice[];prepayments?:PlanPrepayment[]};
export type NamedPurchasePlan={id:string;name:string;plan:PurchasePlan};
export type PurchasePlanState={purchasePlan?:PurchasePlan;purchasePlans?:NamedPurchasePlan[];selectedPurchasePlanId?:string};
export function normalizedPurchasePlans(state:PurchasePlanState):PurchasePlanState{
 const plans=Array.isArray(state.purchasePlans)?state.purchasePlans.filter(p=>p&&typeof p.id==='string'&&p.id.length>0&&typeof p.name==='string'&&p.name.length<=200&&normalizePurchasePlan(p.plan)).filter((p,i,a)=>a.findIndex(q=>q.id===p.id)===i).slice(0,100).map(p=>({...p,plan:normalizePurchasePlan(p.plan)!})):[];
 if(!plans.length){const legacy=normalizePurchasePlan(state.purchasePlan);if(!legacy)return {};plans.push({id:'initial-purchase-plan',name:'購入プラン1',plan:legacy});}
 const selected=plans.find(p=>p.id===state.selectedPurchasePlanId)??plans[0];
 return {purchasePlans:plans,selectedPurchasePlanId:selected.id,purchasePlan:structuredClone(selected.plan)};
}
export function purchasePlansFor(state:PurchasePlanState,fallback:PurchasePlan):NamedPurchasePlan[]{return normalizedPurchasePlans(state).purchasePlans??[{id:'initial-purchase-plan',name:'購入プラン1',plan:structuredClone(fallback)}];}
export function selectedPurchasePlan(state:PurchasePlanState,fallback:PurchasePlan){const plans=purchasePlansFor(state,fallback);return plans.find(p=>p.id===state.selectedPurchasePlanId)??plans[0];}
export function storePurchasePlans<T extends PurchasePlanState>(state:T,plans:NamedPurchasePlan[],selectedId:string):T&PurchasePlanState{
 const selected=plans.find(p=>p.id===selectedId)??plans[0];
 return {...state,purchasePlans:plans,selectedPurchasePlanId:selected.id,purchasePlan:structuredClone(selected.plan)};
}
export function normalizePurchasePlan(value:unknown):PurchasePlan|undefined{
 if(!value||typeof value!=='object')return undefined;const p=value as PurchasePlan;
 if(p.prepayments!==undefined&&!validPrepayments(p.prepayments))return undefined;
 if(!['optimistic','pessimistic'].includes(p.forecast)||!Array.isArray(p.items)||p.items.length>50||!p.items.every(i=>i&&typeof i.propertyId==='string'&&Number.isInteger(i.year)&&i.year>=1900&&i.year<=2300&&Number.isInteger(i.month)&&i.month>=1&&i.month<=12&&(i.initialCash===null||Number.isFinite(i.initialCash)&&i.initialCash>=0)&&validPurchaseAdjustment(i)))return undefined;
 return structuredClone({...p,items:p.items.map(item=>{const {downPayment,...saved}=item;return saved.buildingAtPurchase==='new'?{...saved,buildingAtPurchase:'sameAge' as const}:saved;})});
}
