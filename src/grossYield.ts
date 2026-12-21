export type YieldPreview={price:number;rent:number;target:number;listedPrice:number;listedRent:number};
export function originalYieldReference(purchasePrice:number,initialRent:number,currentRent:number){
 const initialGrossYield=purchasePrice>0&&initialRent>0?initialRent*1200/purchasePrice:null;
 const price=initialGrossYield===null?null:priceAtYield(currentRent,initialGrossYield);
 return {initialGrossYield,price,ratio:price===null?null:price/purchasePrice*100};
}
export function rentAtYield(priceYen: number, yieldPercent: number) {
  return (priceYen * yieldPercent) / 1200;
}
export function yieldPriceRows(listedPriceYen:number,yieldPercent:number){
 if(!Number.isFinite(listedPriceYen)||listedPriceYen<=0||!Number.isFinite(yieldPercent)||yieldPercent<=0)return [];
 const step=1000000;
 const min=Math.ceil(listedPriceYen*.5/step)*step;
 const max=Math.floor(listedPriceYen*2/step)*step;
 return Array.from({length:Math.max(0,Math.floor((max-min)/step)+1)},(_,i)=>{
  const price=max-i*step;
  return {price,rent:rentAtYield(price,yieldPercent)};
 });
}
export function priceAtYield(monthlyRent: number, yieldPercent: number) {
  return yieldPercent > 0 ? (monthlyRent * 1200) / yieldPercent : 0;
}
export function yieldBounds(
  listedPriceYen: number,
  listedRent: number,
  yieldPercent: number,
) {
  const priceMin = listedPriceYen * 0.5,
    priceMax = listedPriceYen * 2;
  const rentMin = listedRent * 0.5,
    rentMax = listedRent * 2;
  const feasibleMin = Math.max(priceMin, priceAtYield(rentMin, yieldPercent));
  const feasibleMax = Math.min(priceMax, priceAtYield(rentMax, yieldPercent));
  const feasible =
    listedPriceYen > 0 &&
    listedRent > 0 &&
    yieldPercent > 0 &&
    feasibleMin <= feasibleMax + 1e-6;
  return {
    priceMin,
    priceMax,
    rentMin,
    rentMax,
    feasibleMin,
    feasibleMax,
    feasible,
  };
}
export function linkedYieldPrice(
  priceYen: number,
  listedPriceYen: number,
  listedRent: number,
  yieldPercent: number,
) {
  const bounds = yieldBounds(listedPriceYen, listedRent, yieldPercent);
  return bounds.feasible
    ? Math.max(bounds.feasibleMin, Math.min(bounds.feasibleMax, priceYen))
    : null;
}
