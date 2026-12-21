import {originalYieldReference} from './grossYield';
import {projectCashFlow,loanPrincipal,type Property,type ProjectionSettings,type Profile,defaultProfile} from './calculator';
import {createSaleTaxCalculator} from './saleTax';
import {saleRoi} from './saleRoi';
import {purchasedProperty,purchaseSettings} from './purchaseTerms';

export const saleTableRatios=[115,110,105,100,95,90,85,80,75,70];
export function applyLoanSaleScenario(settings:ProjectionSettings,elapsedMonths:number,ratio:number):ProjectionSettings {
 if(!Number.isInteger(elapsedMonths)||elapsedMonths<1||elapsedMonths>600||!Number.isFinite(ratio)||ratio<0||ratio>300)throw new Error('売却年月または価格の割合が範囲外です');
 return {...settings,horizon:Math.max(settings.horizon,Math.ceil(elapsedMonths/12)),saleAfterMonths:elapsedMonths,salePriceRatio:ratio};
}
export function loanSaleTable(property:Property,settings:ProjectionSettings,profile:Profile=defaultProfile){
 property=purchasedProperty(property);settings=purchaseSettings(property,settings);
 const maxMonth=Math.min(600,Math.round(property.years*12)+120);
 const years=Math.ceil(maxMonth/12);
 // Hold through every candidate month, independently of the currently selected sale.
 const projection=projectCashFlow(property,{...settings,horizon:years},profile,false);
 const months=projection.flatMap(y=>y.months).filter(m=>m.elapsedMonths>0).slice(0,maxMonth);
 const {initialGrossYield}=originalYieldReference(property.price*10000,property.rent,property.rent);
 const columns=[...saleTableRatios.map(ratio=>({id:`ratio-${ratio}`,label:`${ratio}%`,ratio})),{id:'land',label:'土地価格相当',ratio:Math.max(0,100-property.buildingRatio)}];
 const emptyRepayment=()=>({rateMin:Infinity,rateMax:-Infinity,paymentMin:Infinity,paymentMax:-Infinity,debt:0,interest:0,principal:0});
 let repaymentYear=emptyRepayment();
 const annualByYear=new Map<number,{year:number;calendarYear:number;balance:number}&ReturnType<typeof emptyRepayment>>();
 let operatingCosts=0,interest=0;
 const sales=months.map(m=>{
  operatingCosts+=m.operatingPayment;
  interest+=m.loanInterest;
  if(m.month===1)repaymentYear=emptyRepayment();
  const payment=m.loanPrincipal+m.loanInterest;
  repaymentYear={rateMin:Math.min(repaymentYear.rateMin,m.rate),rateMax:Math.max(repaymentYear.rateMax,m.rate),paymentMin:Math.min(repaymentYear.paymentMin,payment),paymentMax:Math.max(repaymentYear.paymentMax,payment),debt:repaymentYear.debt+m.loanPrincipal+m.loanInterest,interest:repaymentYear.interest+m.loanInterest,principal:repaymentYear.principal+m.loanPrincipal};
  const repayment={...repaymentYear};
  if(m.elapsedMonths<=Math.round(property.years*12))annualByYear.set(m.calendarYear,{year:Math.ceil(m.elapsedMonths/12),calendarYear:m.calendarYear,...repayment,balance:m.balance});
  const taxAtPrice=createSaleTaxCalculator(property,m.calendarYear,m.month,settings.startYear??2026,property.purchaseTerms?m.transferTax.accumulatedDepreciation:undefined);
  const monthlyRent=m.contractRent;
  const salePriceAtOriginalYield=originalYieldReference(property.price*10000,property.rent,monthlyRent).price;
  return {monthlyRent,salePriceAtOriginalYield,repayment,elapsedMonths:m.elapsedMonths,calendarYear:m.calendarYear,month:m.month,year:Math.ceil(m.elapsedMonths/12),balance:m.balance,cells:columns.map(column=>{
  const salePrice=property.price*10000*column.ratio/100;
  const tax=taxAtPrice(salePrice,m.saleCosts);
  const net=salePrice-m.balance-m.saleCosts-tax.total;
  const result=saleRoi(property,{...m,salePrice,transferTax:tax,saleNetAfterTransferTax:net,saleProfitAfterTransferTax:m.cumulative+m.repairFund.balance+net-m.propertyTaxOutstanding},operatingCosts,interest);
  return {...column,salePrice,balance:m.balance,gross:salePrice-m.balance,costs:m.saleCosts,transferTax:tax.total,net,profit:result.profit,roi:result.roi};
 })};});
 const annual=[...annualByYear.values()];
 return {annual,sales,columns,maxMonth,initialGrossYield,initialBalance:loanPrincipal(property)};
}
