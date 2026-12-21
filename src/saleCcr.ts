import {initialCash,type Property,type recoverySummary} from './calculator';
type Sale=ReturnType<typeof recoverySummary>['selected'];
// Rental surplus stays in the investment account and funds later shortfalls.
export function saleCcr(property:Property,sale:Sale,holdingCashFlows:readonly number[]){
 let reserve=0,holdingContribution=0;
 for(const cash of holdingCashFlows){
  reserve+=cash;
  if(reserve<0){holdingContribution-=reserve;reserve=0;}
 }
 const saleContribution=Math.max(0,-(reserve+sale.repairFund.balance+sale.saleNetAfterTransferTax-(sale.propertyTaxOutstanding??0)));
 const initial=initialCash(property);
 const investment=initial+holdingContribution+saleContribution;
 return {initial,holdingContribution,saleContribution,investment,
  monthlyCashFlow:sale.cashFlow,
  ccr:investment>0?sale.cashFlow/investment*100:null};
}
