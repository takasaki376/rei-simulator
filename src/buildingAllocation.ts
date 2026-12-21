import type {Property} from './calculator';

export function buildingAllocation(p:Property){
 const price=p.price*10000;
 const fallback={ratio:p.buildingRatio,automatic:false,source:'manual' as string,error:'',landPrice:null as number|null,landPerArea:null as number|null};
 if(!Number.isFinite(price)||price<=0)return {...fallback,error:'販売価格を入力してください。'};
 if(p.buildingAllocationMode==='manual')return fallback;
 if(p.buildingConsumptionTax!==undefined){
  const building=p.buildingConsumptionTax*11;
  if(!Number.isFinite(building)||building<0||building>price)return {...fallback,error:'消費税額から求めた税込建物価格が販売価格を超えています。入力額を確認してください。'};
  return {...fallback,ratio:building/price*100,automatic:true,source:'tax',landPrice:price-building};
 }
 const {siteArea,landShareNumerator:n,landShareDenominator:d,landUnitPrice:unit}=p;
 if(siteArea===undefined||n===undefined||d===undefined||unit===undefined)return fallback;
 if(![siteArea,n,d,unit,p.area].every(Number.isFinite)||siteArea<=0||n<=0||d<=0||n>d||unit<0||p.area<=0)return {...fallback,error:'敷地面積・専有面積は正数、共有持分は０より大きく１以下で入力してください。'};
 // Exclusive-area unit cost is for checking; do not allocate by area twice.
 const landPerArea=siteArea*(n/d)*unit/p.area;
 const landPrice=landPerArea*p.area;
 if(landPrice>price)return {...fallback,error:'土地価格の概算が販売価格を超えています。面積・共有持分・土地単価を確認してください。'};
 return {...fallback,ratio:(price-landPrice)/price*100,automatic:true,source:'land',landPrice,landPerArea};
}
