export function payment(principal:number,rate:number,years:number){
 const n=years*12,r=rate/1200;
 if(principal<=0)return 0;
 if(n<=0)return 0;
 return r===0?principal/n:(principal*r)/(1-Math.pow(1+r,-n));
}

// Call only while the loan is active. The caller decides when to recalculate:
// individual projections use review dates; purchase plans use actual rate changes.
export function repayLoanMonth(balance:number,repayment:number,rate:number,loanMonths:number,elapsed:number,recalculate:boolean){
 if(recalculate)repayment=payment(balance,rate,(loanMonths-elapsed)/12);
 const interest=balance*rate/1200;
 let paid=Math.min(repayment,balance+interest);
 balance=Math.max(0,balance+interest-paid);
 if(elapsed===loanMonths-1){paid+=balance;balance=0;}
 return {balance,repayment,paid,interest};
}
// Keep the current instalment and reduce the number of remaining payments.
export function shortenedLoanMonths(balance:number,repayment:number,annualRate:number){
 if(balance<=.000001)return 0;
 const rate=annualRate/1200;
 if(repayment<=balance*rate||repayment<=0)return Infinity;
 return Math.ceil((rate===0?balance/repayment:-Math.log1p(-balance*rate/repayment)/Math.log1p(rate))-1e-9);
}
