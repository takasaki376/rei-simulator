import type {Property,recoverySummary} from './calculator';
type Sale=ReturnType<typeof recoverySummary>['selected'];
// Purchase price already contains the principal financed by the loan.
// Adding down payment/principal repayment/remaining debt again would double-count it.
export function saleRoi(property:Property,sale:Sale,rentalCosts:number,rentalInterest:number){
 const costs={
  purchase:property.price*10000,
  closing:property.closing*10000,
  acquisitionTax:(property.acquisitionTax??0)*10000,
  operating:rentalCosts+(sale.propertyTaxOutstanding??0),
  interest:rentalInterest,
  selling:sale.saleCosts,
  transferTax:sale.transferTax.total,
 };
 const investment=Object.values(costs).reduce((sum,v)=>sum+v,0);
 return {costs,investment,profit:sale.saleProfitAfterTransferTax,
  roi:investment>0?sale.saleProfitAfterTransferTax/investment*100:null};
}
