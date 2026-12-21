// Preserve contractual rent; vacancy risk is an independent forecast adjustment.
// effectiveRent is the compatibility subtotal after risk, never a changed rent.
// Round risk once. Missing per-property switch means enabled for legacy data.
export function rentalIncome(rent:number,vacancy:number,riskEnabled=true){
 const vacancyLoss=riskEnabled?Math.round(rent*vacancy/100):0;
 return {grossRent:rent,vacancyLoss,effectiveRent:rent-vacancyLoss};
}
