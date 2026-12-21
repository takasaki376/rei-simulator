import type {Property} from './calculator';
import {depreciationForYear} from './building';

// Acquisition is assumed to occur in January, as in the rental projection.
export function createSaleTaxCalculator(p:Property,year:number,month:number,startYear:number,actualDepreciation?:number) {
 const info=depreciationForYear(p,year,startYear);
 const residual=Math.min(1,info.basis);
 const accumulatedDepreciation=year<info.acquisitionYear?0:info.mode==='none'
  ?Math.max(0,info.basis-residual)
  :Math.min(Math.max(0,info.basis-residual),actualDepreciation??(Math.max(0,info.basis-info.bookValue-info.annual)+info.annual*month/12));
 const acquisitionCost=Math.max(0,p.price*10000-accumulatedDepreciation);
 const longTerm=year-info.acquisitionYear>5;
 const incomeRate=longTerm?.15:.30,residentRate=longTerm?.05:.09;
 const reconstructionRate=year>=2013&&year<=2037?.021:0;
 return (salePrice:number,saleCosts:number)=>{
 const gain=salePrice-acquisitionCost-saleCosts;
 const taxableGain=Math.floor(Math.max(0,gain)/1000)*1000;
 const incomeTax=Math.floor(taxableGain*incomeRate);
 const reconstructionTax=Math.floor(incomeTax*reconstructionRate);
 const residentTax=Math.floor(taxableGain*residentRate);
 return {accumulatedDepreciation,acquisitionCost,gain,taxableGain,longTerm,
  acquisitionYear:info.acquisitionYear,available:info.available,mode:info.mode,
  incomeTax,reconstructionTax,residentTax,rate:incomeRate*(1+reconstructionRate)+residentRate,
  total:incomeTax+reconstructionTax+residentTax};
 };
}

export function saleTax(p:Property,salePrice:number,saleCosts:number,year:number,month:number,startYear:number,actualDepreciation?:number){
 return createSaleTaxCalculator(p,year,month,startYear,actualDepreciation)(salePrice,saleCosts);
}
