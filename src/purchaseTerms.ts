import type {Property,ProjectionSettings} from './calculator';
import {parseAcquisitionDate} from './acquisitionDate';
export type PurchaseTerms={date:string;rate?:number;initialCash?:number};
export function validPurchaseTerms(v:unknown):v is PurchaseTerms{if(!v||typeof v!=='object')return false;const t=v as PurchaseTerms,d=parseAcquisitionDate(t.date);return !!d&&!!d.acquisitionYear&&d.acquisitionYear>=1900&&d.acquisitionYear<=2200&&[t.rate,t.initialCash].every(n=>n===undefined||Number.isFinite(n)&&n>=0)&& (t.rate===undefined||t.rate<=20)&&(t.initialCash===undefined||t.initialCash<=1e15);}
export function purchaseOrigin(p:Pick<Property,'purchaseTerms'>){return p.purchaseTerms?parseAcquisitionDate(p.purchaseTerms.date)!:null;}
export function purchasedProperty(p:Property):Property{const d=purchaseOrigin(p);return d?{...p,...d,...(p.purchaseTerms?.rate!==undefined?{rate:p.purchaseTerms.rate}:{})}:p;}
export function purchaseSettings(p:Pick<Property,'purchaseTerms'>,s:ProjectionSettings):ProjectionSettings{const d=purchaseOrigin(p);return d?{...s,startYear:d.acquisitionYear}:s;}
export function firstMonthFraction(p:Pick<Property,'purchaseTerms'>){const d=purchaseOrigin(p);if(!d)return 1;const days=new Date(d.acquisitionYear!,d.acquisitionMonth!,0).getDate();return (days-(d.acquisitionDay??1)+1)/days;}
export function purchaseDateText(p:Pick<Property,'purchaseTerms'>){return p.purchaseTerms?.date??'';}
export function propertyPurchaseChoice<T extends {year:number;month:number;initialCash:number|null;rateAdjustment?:number;buildingAtPurchase?:string}>(p:Pick<Property,'purchaseTerms'>,choice:T):T{const d=purchaseOrigin(p);return d?{...choice,year:d.acquisitionYear!,month:d.acquisitionMonth!,initialCash:p.purchaseTerms?.initialCash??choice.initialCash,rateAdjustment:0,buildingAtPurchase:'registered'}:choice;}
