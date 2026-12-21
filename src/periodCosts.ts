export type InsuranceBilling = {
  amount: number;
  period: "month" | "year" | "multiYear";
  years: number;
};
export function insuranceMonths(billing: InsuranceBilling) {
  return billing.period === "month"
    ? 1
    : billing.period === "year"
      ? 12
      : billing.years * 12;
}
export function insuranceMonthly(billing: InsuranceBilling) {
  return billing.amount / insuranceMonths(billing);
}
// Input period specifies a price unit; cash premiums are paid five years upfront.
export function insurancePaymentAt(billing:InsuranceBilling|undefined,elapsedMonth:number,monthlyFallback:number){
 const monthly=billing?insuranceMonthly(billing):monthlyFallback;
 return elapsedMonth%60===0?monthly*60:0;
}
export function propertyTaxInstallments(annual:number){
 const total=Math.max(0,Math.round(annual)),regular=Math.floor(total/4/100)*100;
 return {may:total-regular*3,june:regular,december:regular,march:regular,total};
}
// An assessment follows January ownership; installment dates remain payable after sale.
// elapsedMonth is zero-based from acquisition, whose month is startMonth.
export function propertyTaxPaymentAt(monthly:number,elapsedMonth:number,startMonth=1,ownedMonths=Infinity){
 const month=(elapsedMonth+startMonth-1)%12+1;
 const january=elapsedMonth-(month-1)-(month===3?12:0);
 if(january<0||january>=ownedMonths)return 0;
 const amounts=propertyTaxInstallments(monthly*12);
 return month===5?amounts.may:month===6?amounts.june:month===12?amounts.december:month===3?amounts.march:0;
}
export function propertyTaxOutstandingAt(monthly:number,elapsedMonth:number,startMonth=1,ownedMonths=Infinity){
 const month=(elapsedMonth+startMonth-1)%12+1,january=elapsedMonth-(month-1),a=propertyTaxInstallments(monthly*12);
 let pending=0;
 for(const assessment of [january-12,january])if(assessment>=0&&assessment<ownedMonths){
  for(const [offset,amount] of [[4,a.may],[5,a.june],[11,a.december],[14,a.march]])if(assessment+offset>elapsedMonth)pending+=amount;
 }
 return pending;
}
export function monthlyMoneyFlow(cashFlow:number,tax:number,insurance:number,repair:number){
 const periodicSaving=tax+insurance;
 return {cashBeforeSaving:cashFlow+periodicSaving,propertyTaxSaving:tax,insuranceSaving:insurance,periodicSaving,repairSaving:repair,available:cashFlow-repair};
}
export function changeInsurancePeriod(
  billing: InsuranceBilling,
  period: InsuranceBilling["period"],
): InsuranceBilling {
  const next = { ...billing, period };
  return { ...next, amount: insuranceMonthly(billing) * insuranceMonths(next) };
}
