import {classifiedCashFlows,mergeClassifiedLines,classifiedCostLabels,type ClassifiedAmount} from './classifiedCashFlows';
import {fixedRateLoan,confirmedOperatingCosts,classifyMoneyMonth,emptyMoney,addMoney} from './moneyClassification';
import {displayedOperatingCosts} from './operatingCash';
import {operatingCostForecast} from './operatingCash';
import {purchaseOrigin,propertyPurchaseChoice,firstMonthFraction} from './purchaseTerms';
import {warrantyMonthly} from './repairWarranty';
import {cashFlowLedger} from './cashFlowLedger';
import {maintenanceCash} from './maintenanceCash';
import {renewalIncome} from './renewalIncome';
import {rentalIncome} from './rentalIncome';
import {operatingCostsForYear,monthlyOperatingCash,sumOperatingCosts as sumCosts,allocatedOperatingCosts} from './operatingCash';
import {emptyOwnerCosts,monthlyOwnerCosts,addOwnerCosts} from './ownerContributions';
import {projectCashFlow,ratePeriodErrors,initialCash,loanPrincipal,operatingCosts,combinedPropertyTaxEffect,normalizeProfile,type Property,type Profile,type ProjectionSettings} from './calculator';
import {propertyForecasts,selectedManagementCompany,withSharedFinance,type Portfolio} from './portfolio';
import {annualStatements,type AnnualProjectionRow} from './annualStatements';
import {depreciationForYear} from './building';
import {scheduledRent} from './rentSchedule';
import {propertyTaxOutstandingAt} from './periodCosts';
import {validPrepayments,type PlanPrepayment,type PrepaymentExecution} from './prepaymentTypes';
import {payment} from './loan';
import {repairPlan} from './repairPlan';
import {saleTax} from './saleTax';
import type {PurchasePlan,PurchaseChoice} from './purchasePlan';
import {purchaseSaleSettings,purchasePropertyFacts,registeredPurchaseSaleDate} from './purchasePlan';
import {repayLoanMonth} from './loan';
import {ratePeriodsFor,reviewBaseRate} from './rateSchedule';
import {loanRateWithAdjustment} from './loanRate';

type Costs=ReturnType<typeof operatingCosts>;
const zeroCosts=():Costs=>({management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0,repair:0,warranty:0});
export function blankInvestmentYear(calendarYear:number){return {calendarYear,money:emptyMoney(),moneyLines:[] as ClassifiedAmount[],managementIncreaseRisk:0,reserveIncreaseRisk:0,regularCashFlow:0,income:0,grossRent:0,vacancyLoss:0,renewalIncome:0,costs:zeroCosts(),plCosts:zeroCosts(),interest:0,principal:0,depreciation:0,acquisitionTaxExpense:0,propertyIncome:0,landInterest:0,
 cashFlow:0,ownerOperatingContribution:0,ownerCostBreakdown:emptyOwnerCosts(),prepayment:0,ownerPrepayment:0,transferIn:0,transferOut:0,initialPayment:0,saleIncome:0,saleExpenses:0,saleRepayment:0,saleIncomeTax:0,saleResidentTax:0,rateMin:0,rateMax:0,rentEnd:0,remaining:null as number|null,
 propertyValue:0,balance:0,repairBalance:0,repairTransfersNet:0,repairPaid:0,repairContribution:0,repairFundUsed:0,repairShortfall:0,repairReleased:0,ownedMonths:0};}
export type InvestmentYear=ReturnType<typeof blankInvestmentYear>;
export function inheritedRates(property:Property,settings:ProjectionSettings,endYear:number){
 const start=settings.startYear??2026;
 const periods=ratePeriodsFor(settings);
 const rates=new Map<number,number>();let rate=property.rate;
 for(let year=start;year<=endYear;year++)for(let month=1;month<=12;month++){
  const elapsed=(year-start)*12+month-1-(purchaseOrigin(property)?.acquisitionMonth??1)+1;
  if(elapsed>=0)rate=reviewBaseRate(rate,periods,year,month-1,elapsed,(purchaseOrigin(property)?.acquisitionMonth??1)-1).baseRate;
  rates.set(year*12+month-1,rate);
 }
 return rates;
}
function rootYears(property:Property,rows:AnnualProjectionRow[],initial=initialCash(property)){
 const ledger=cashFlowLedger(property,rows),classified=classifiedCashFlows(property,rows);
 const years=new Map(rows.map((row,i)=>{const s=annualStatements(property,row);const ownerCostBreakdown=emptyOwnerCosts();for(const m of row.months)addOwnerCosts(ownerCostBreakdown,monthlyOwnerCosts(m.rentalIncome+m.repairFund.released,m.loanPrincipal,m.loanInterest,{...displayedOperatingCosts(m.operatingCosts,m.managementIncreaseRisk,m.reserveIncreaseRisk),repair:m.repairFund.shortfall,internalSaving:m.repairFund.contribution}));return [row.calendarYear,{...blankInvestmentYear(row.calendarYear),money:row.money,moneyLines:mergeClassifiedLines([],classified.filter(m=>m.year===row.calendarYear).flatMap(m=>m.lines).filter(l=>!/購入時|売却代金|売却諸費用|売却時の残債|譲渡所得/.test(l.label))),managementIncreaseRisk:row.managementIncreaseRisk,reserveIncreaseRisk:row.reserveIncreaseRisk,regularCashFlow:ledger.filter(m=>m.year===row.calendarYear).reduce((n,m)=>n+m.regular,0),income:row.income,grossRent:s.grossRent,vacancyLoss:s.vacancyLoss,renewalIncome:row.months.reduce((n,m)=>n+m.renewalIncome,0),costs:s.costs,plCosts:s.plCosts,interest:row.interest,principal:s.principalRepaid,depreciation:row.depreciation,
  acquisitionTaxExpense:s.acquisitionTaxExpense,propertyIncome:row.propertyIncome,landInterest:row.landInterest,cashFlow:row.cashFlow,ownerCostBreakdown,ownerOperatingContribution:row.months.reduce((sum,m)=>sum+Math.max(0,-m.cashFlow),0),initialPayment:i===0?initial:0,
  saleIncome:row.saleIncome,saleExpenses:row.saleExpenses,saleRepayment:row.saleRepayment,saleIncomeTax:row.saleIncomeTax,saleResidentTax:row.saleResidentTax,rateMin:row.ownedMonths?row.rateMin:0,rateMax:row.ownedMonths?row.rateMax:0,
  rentEnd:s.propertyValue?row.rent:0,remaining:s.propertyValue?row.depreciationYearsLeft:0,propertyValue:s.propertyValue,balance:row.balance,repairBalance:row.repairFund.balance,repairTransfersNet:row.repairFund.cumulativeTransfersNet,
  repairPaid:row.repairFund.paid,repairContribution:row.repairFund.contribution,repairFundUsed:row.repairFund.fundUsed,repairShortfall:row.repairFund.shortfall,repairReleased:row.repairFund.released,ownedMonths:row.ownedMonths}];}));
 const last=rows.at(-1),pending=last?.months.at(-1)?.propertyTaxOutstanding??0;
 if(last&&pending>0){const y={...blankInvestmentYear(last.calendarYear+1),propertyIncome:-pending,cashFlow:-pending,ownerOperatingContribution:pending,repairTransfersNet:last.repairFund.cumulativeTransfersNet,repairBalance:last.repairFund.balance};y.ownerCostBreakdown.tax=pending;y.costs.tax=pending;y.plCosts.tax=pending;const known=confirmedOperatingCosts(property,y.costs,y.calendarYear,3).tax>0,kind=known?'confirmed':'simulation';y.money[kind]=-pending;y.moneyLines=[{kind,label:'固定資産税等'+(known?'':'のシミュレーション分（概算・増減）'),value:-pending}];years.set(y.calendarYear,y);}
 return years;
}
function laterYears(property:Property,settings:ProjectionSettings,choice:PurchaseChoice,rates:Map<number,number>){
 const simulation=investmentMonths(property,settings,choice,rates);let step=simulation.next();while(!step.done)step=simulation.next();return step.value;
}
// Yield after normal operations and sale, before the month-end loan snapshot.
// The portfolio coordinator can then use another property's same-month cash.
function* investmentMonths(property:Property,settings:ProjectionSettings,choice:PurchaseChoice,rates:Map<number,number>,throughYear?:number){
 const years=new Map<number,InvestmentYear>();
 const start=choice.year*12+choice.month-1;
 const duration=Math.min(600,Math.max(12,Math.round(settings.horizon)*12));
 const saleMonth=Math.min(duration,Math.max(1,settings.saleAfterMonths??duration));
 const repairs=repairPlan(property,choice.year,Math.ceil(duration/12),saleMonth,choice.month);
 const effectiveRates=property.purchaseTerms?inheritedRates(property,{...settings,startYear:choice.year},choice.year+Math.ceil(duration/12)+2):rates;
 const lastJanuary=Math.floor((start+saleMonth-1)/12)*12;
 const cashDuration=Math.max(lastJanuary>=start?Math.max(duration,lastJanuary+14-start+1):duration,throughYear?(throughYear+1)*12-start:0);
 const fixedLoan=fixedRateLoan(loanPrincipal(property),loanRateWithAdjustment(property.rate,choice.rateAdjustment??0),property.years);
 let balance=loanPrincipal(property),repayment=0,previousRate=NaN,accumulatedDepreciation=0,loanMonths=Math.max(1,Math.round(property.years*12));
 for(let elapsed=0;elapsed<cashDuration;elapsed++){
  const absolute=start+elapsed,calendarYear=Math.floor(absolute/12),month=absolute%12+1;
  const row=years.get(calendarYear)??blankInvestmentYear(calendarYear);years.set(calendarYear,row);
  const cashBefore=row.cashFlow;
  const owned=elapsed<saleMonth,rate=loanRateWithAdjustment(effectiveRates.get(absolute)??property.rate,choice.rateAdjustment??0);
  const virtualYear=choice.year+Math.floor(elapsed/12);
  const rent=owned?scheduledRent(property.rent,virtualYear,{...settings,startYear:choice.year}):0;
  const forecast=operatingCostForecast(operatingCosts({...property,rent}),calendarYear,choice.year,settings,property,elapsed),costs=forecast.costs;
  const renewal=owned?renewalIncome(property,rent,elapsed):0;
  const fraction=elapsed===0?firstMonthFraction(property):1;
  const rentFlow=rentalIncome(rent*fraction,property.vacancy,property.vacancyRiskEnabled!==false);
  const income=rentFlow.grossRent+renewal-rentFlow.vacancyLoss;
  let paid=0,interest=0;
  if(owned&&elapsed<loanMonths&&balance>0){
   const loan=repayLoanMonth(balance,repayment,rate,loanMonths,elapsed,elapsed===0||rate!==previousRate);
   balance=loan.balance;repayment=loan.repayment;paid=loan.paid;interest=loan.interest;
  }
  previousRate=rate;
  const plan=repairs.months[Math.min(elapsed,repairs.months.length-1)];
  const activeFund=elapsed<repairs.months.length?plan:{contribution:0,shortfall:0,released:0};
  const actual=monthlyOperatingCash(property,costs,elapsed,saleMonth,repairs.months[elapsed]?.expense??0,choice.month,choice.year);
  if(elapsed===0)for(const key of ['management','reserve','agency','accountant','other'] as const)actual[key]*=fraction;
  if(elapsed===0&&property.repairWarranty?.period==='month')actual.warranty*=fraction;
  const dep=depreciationForYear(property,property.purchaseTerms?calendarYear:virtualYear,choice.year);
  const depreciation=owned?dep.annual/12:0;
  if(owned){
   row.managementIncreaseRisk+=forecast.managementIncreaseRisk*fraction;row.reserveIncreaseRisk+=forecast.reserveIncreaseRisk*fraction;
   row.ownedMonths++;row.income+=income;row.grossRent+=rentFlow.grossRent;row.vacancyLoss+=rentFlow.vacancyLoss;row.renewalIncome+=renewal;row.interest+=interest;row.principal+=paid-interest;row.depreciation+=depreciation;accumulatedDepreciation+=depreciation;
   row.cashFlow+=income-sumCosts(actual)+actual.repair-paid+maintenanceCash(activeFund);
   const periodicWarranty=property.repairWarranty?.period==='year'?actual.warranty:0;
   row.regularCashFlow+=income-renewal-(sumCosts(actual)-actual.repair-actual.insurance-actual.tax-periodicWarranty)-paid-activeFund.contribution;
   row.rateMin=row.ownedMonths===1?rate:Math.min(row.rateMin,rate);row.rateMax=Math.max(row.rateMax,rate);
  }
  const knownForecast=operatingCostForecast(operatingCosts({...property,rent:property.rent}),calendarYear,choice.year,settings,{...property,managementIncreaseRiskEnabled:false,reserveIncreaseRiskEnabled:false},elapsed);
  const knownActual=monthlyOperatingCash(property,knownForecast.costs,elapsed,saleMonth,0,choice.month,choice.year);
  if(elapsed===0)for(const key of ['management','reserve','agency','accountant','other'] as const)knownActual[key]*=fraction;
  if(elapsed===0&&property.repairWarranty?.period==='month')knownActual.warranty*=fraction;
  const money=classifyMoneyMonth({total:owned?income-sumCosts(actual)+actual.repair-paid+maintenanceCash(activeFund):-sumCosts(actual),rent:owned?rentFlow.grossRent:0,registeredRent:owned?property.rent*fraction:0,renewal,registeredRenewal:owned?renewalIncome(property,property.rent,elapsed):0,vacancy:owned?rentFlow.vacancyLoss:0,principal:paid-interest,interest,fixedLoan:fixedLoan.next(owned),costs:actual,confirmedCosts:confirmedOperatingCosts(property,knownActual,calendarYear,month),contribution:activeFund.contribution,released:activeFund.released,shortfall:activeFund.shortfall});addMoney(row.money,money.totals);
  const moneyLines:ClassifiedAmount[]=[{kind:'confirmed',label:'家賃収入（登録家賃）',value:money.rentBase},{kind:'simulation',label:'家賃の予測増減',value:money.rentChange},{kind:'confirmed',label:'更新料収入（登録家賃基準）',value:money.renewalBase},{kind:'simulation',label:'更新料の予測増減',value:money.renewalChange},{kind:'simulation',label:'空室リスク（予測上の控除）',value:-rentFlow.vacancyLoss},{kind:'confirmed',label:'ローン元金（登録金利基準）',value:-money.principalBase},{kind:'confirmed',label:'ローン利息（登録金利基準）',value:-money.interestBase},{kind:'simulation',label:'金利予測による元金返済の増減',value:-money.principalChange},{kind:'simulation',label:'金利予測による利息の増減',value:-money.interestChange},{kind:'internal',label:'内部メンテ積立（BSへ振替）',value:-activeFund.contribution},{kind:'internal',label:'売却時の積立残高戻し',value:activeFund.released},{kind:'simulation',label:'メンテ不足分（予測による追加支払）',value:-activeFund.shortfall}];
  for(const [key,label] of Object.entries(classifiedCostLabels)){moneyLines.push({kind:'confirmed',label,value:-money.costsBase[key as keyof Costs]},{kind:'simulation',label:label+'のシミュレーション分（概算・増減）',value:-money.costsChange[key as keyof Costs]});}mergeClassifiedLines(row.moneyLines,moneyLines);
  const plCosts=allocatedOperatingCosts(actual,{...costs,warranty:warrantyMonthly(property,calendarYear,month)*(elapsed===0&&property.repairWarranty?.period==='month'?fraction:1)},owned?1:0,property.reserveDeductible);
  for(const key of Object.keys(costs) as (keyof Costs)[]){row.costs[key]+=actual[key];row.plCosts[key]+=plCosts[key];}
  if(!owned)row.cashFlow-=sumCosts(actual);
  if(elapsed===0){row.initialPayment=choice.initialCash??initialCash(property);row.acquisitionTaxExpense=(property.acquisitionTax??0)*10000;}
  if(elapsed+1===saleMonth){
   row.saleIncome=property.price*10000*(settings.salePriceRatio??100)/100;row.saleExpenses=(settings.saleCosts??0)*10000;row.saleRepayment=balance;
   const tax=saleTax(property,row.saleIncome,row.saleExpenses,calendarYear,month,choice.year,accumulatedDepreciation);
   row.saleIncomeTax=tax.incomeTax+tax.reconstructionTax;row.saleResidentTax=tax.residentTax;
   row.cashFlow+=row.saleIncome-row.saleExpenses-row.saleRepayment;balance=0;
  }
  addOwnerCosts(row.ownerCostBreakdown,monthlyOwnerCosts(owned?income+activeFund.released:0,owned?paid-interest:0,owned?interest:0,owned?{...displayedOperatingCosts(actual,forecast.managementIncreaseRisk*fraction,forecast.reserveIncreaseRisk*fraction),repair:activeFund.shortfall,internalSaving:activeFund.contribution}:{tax:actual.tax}));
  row.ownerOperatingContribution+=Math.max(0,-(row.cashFlow-cashBefore-(elapsed+1===saleMonth?row.saleIncome-row.saleExpenses-row.saleRepayment:0)));
  if(elapsed<repairs.months.length){row.repairContribution+=plan.contribution;row.repairPaid+=plan.paid;row.repairFundUsed+=plan.fundUsed;row.repairShortfall+=plan.shortfall;row.repairReleased+=plan.released;}
  row.landInterest=row.interest*(1-property.buildingRatio/100);
  row.propertyIncome=row.income-sumCosts(row.plCosts)-row.interest-row.depreciation-row.acquisitionTaxExpense;
  yield {absolute,row,owned:elapsed+1<saleMonth,balance,repayment,monthsLeft:Math.max(0,loanMonths-elapsed-1),fund:plan.cumulativeTransfersNet,
   cash:row.cashFlow-cashBefore,insurance:owned?costs.insurance:0,insurancePaid:owned?actual.insurance:0,warranty:owned?costs.warranty:0,warrantyPaid:owned?actual.warranty:0,
   fixedTax:propertyTaxOutstandingAt(costs.tax,elapsed,choice.month,saleMonth),prepay:(amount:number)=>{fixedLoan.prepay(amount);row.money.confirmed-=amount;mergeClassifiedLines(row.moneyLines,[{kind:'confirmed',label:'繰上返済（元金）',value:-amount}]);balance=Math.max(0,balance-amount);repayment=payment(balance,rate,Math.max(0,loanMonths-elapsed-1)/12);row.prepayment+=amount;row.cashFlow-=amount;return {balance,monthsLeft:balance>0?Math.max(0,loanMonths-elapsed-1):0};}};
  row.repairBalance=plan.balance;row.repairTransfersNet=plan.cumulativeTransfersNet;
  row.propertyValue=elapsed+1<saleMonth?property.price*10000:0;row.balance=balance;row.rentEnd=row.propertyValue?rent:0;
  row.remaining=row.propertyValue?(dep.yearsLeft===null?null:Math.max(0,dep.yearsLeft-(elapsed%12+1)/12)):0;
 }
 for(const row of years.values()){
  row.landInterest=row.interest*(1-property.buildingRatio/100);
  row.propertyIncome=row.income-sumCosts(row.plCosts)-row.interest-row.depreciation-row.acquisitionTaxExpense;
 }
 return years;
}
export type InvestmentComponent={id:string;name:string;property:Property;choice:PurchaseChoice;settings:ProjectionSettings;years:Map<number,InvestmentYear>;saleYear:number;saleMonth:number;initial:number};
function prepaidComponents(components:InvestmentComponent[],rates:Map<number,number>,events:PlanPrepayment[],profile:Profile,startYear:number,endYear:number){
 const logs:PrepaymentExecution[]=[],states=components.map(c=>({component:c,generator:investmentMonths(c.property,c.settings,c.choice,rates,endYear),cash:0,insurance:0,warranty:0,unpaidSaleTax:0,paidOffAt:null as number|null,saleTransferred:0,history:new Map<number,InvestmentYear>()}));
 const zeroReasons=new Map<string,string>();
 const completedReserves=states.map(()=>0);
 const taxReserves=(year:number)=>{
  const rows=states.map(s=>s.history.get(year)),income=rows.reduce((n,r)=>n+(r?.propertyIncome??0),0),land=rows.reduce((n,r)=>n+(r?.landInterest??0),0);
  const tax=combinedPropertyTaxEffect(profile,income,land),positive=rows.reduce((n,r)=>n+Math.max(0,r?.propertyIncome??0),0);
  const reserve=Math.max(0,-tax.taxDifference)+Math.max(0,-tax.residentDifference);
  return rows.map(r=>positive?reserve*Math.max(0,r?.propertyIncome??0)/positive:0);
 };
 for(let absolute=startYear*12;absolute<(endYear+1)*12;absolute++){
  const year=Math.floor(absolute/12),month=absolute%12+1;
  if(month===1&&year>startYear)taxReserves(year-1).forEach((n,i)=>completedReserves[i]+=n);
  const frames=states.map(state=>{
   const buy=state.component.choice.year*12+state.component.choice.month-1;
   if(absolute<buy)return null;
   const step=state.generator.next();if(step.done)return null;
   const f=step.value;state.history.set(year,f.row);state.cash+=f.cash;
   const sale=state.component.saleYear*12+state.component.saleMonth-1;
   if(absolute<sale&&f.balance<=.000001&&state.paidOffAt===null)state.paidOffAt=absolute;
   const previous=state.history.get(year-1),older=state.history.get(year-2);
   const paid=(month===3?(previous?.saleIncomeTax??0):0)+([6,8,10].includes(month)?(previous?.saleResidentTax??0)/4:month===1?(older?.saleResidentTax??0)/4:0);
   // The sale liability is reserved immediately, then released only as it is paid.
   if(year===state.component.saleYear&&month===state.component.saleMonth)state.unpaidSaleTax+=f.row.saleIncomeTax+f.row.saleResidentTax;
   state.cash-=paid;state.unpaidSaleTax=Math.max(0,state.unpaidSaleTax-paid);
   state.insurance=f.owned?Math.max(0,state.insurance-f.insurancePaid)+f.insurance:0;
   state.warranty=f.owned&&state.component.property.repairWarranty?.period==='year'?Math.max(0,state.warranty-f.warrantyPaid)+f.warranty:0;
   return f;
  });
  // Reserve positive personal-tax increases from the combined taxable income.
  // Refunds remain a reference benefit, never an extra source of investment cash.
  const personalReserves=taxReserves(year).map((n,i)=>n+completedReserves[i]);
  const rentTransferred=states.map(()=>0);
  for(const event of events){
   const targetIndex=states.findIndex(s=>s.component.id===event.targetPropertyId),sourceIndex=states.findIndex(s=>s.component.id===event.sourcePropertyId);
   const target=states[targetIndex],f=frames[targetIndex],source=states[sourceIndex],sf=frames[sourceIndex];
   const mode=event.funding==='property'?(event.propertySource??'sale'):'scheduled';
   const recurring=mode==='rent'||mode==='scheduled'&&!!event.repeat;
   if(mode==='sale'){
    if(!source||absolute!==source.component.saleYear*12+source.component.saleMonth)continue;
   }else if(mode==='rent'){
    if(!source||source.paidOffAt===null||absolute<=source.paidOffAt||absolute>=source.component.saleYear*12+source.component.saleMonth-1)continue;
   }else{
    const date=event.year*12+event.month-1,end=event.endYear===undefined?Infinity:event.endYear*12+(event.endMonth??12)-1;
    if(absolute<date||absolute>end||!event.repeat&&absolute!==date)continue;
   }
   const saleRow=source?.history.get(source.component.saleYear);
   const saleBreakdown=mode==='sale'&&saleRow?{price:saleRow.saleIncome,expenses:saleRow.saleExpenses,loan:saleRow.saleRepayment,tax:saleRow.saleIncomeTax+saleRow.saleResidentTax,alreadyApplied:source.saleTransferred}:undefined;
   const reserved=saleBreakdown?saleBreakdown.tax:source&&sf?sf.fixedTax+source.insurance+source.warranty+source.unpaidSaleTax+personalReserves[sourceIndex]:0;
   const fundingLimit=mode==='rent'?Math.max(0,(sf?.cash??0)-(sf?.insurance??0)-(sf?.warranty??0)-rentTransferred[sourceIndex]):mode==='sale'&&saleRow?Math.max(0,saleRow.saleIncome-saleRow.saleExpenses-saleRow.saleRepayment-saleRow.saleIncomeTax-saleRow.saleResidentTax-source.saleTransferred):Infinity;
   // Sale proceeds are a separate funding pool. Historic holding deficits and
   // initial owner contributions are recovered separately, not deducted again.
   const available=event.funding==='owner'?null:mode==='sale'?fundingLimit:Math.max(0,Math.min((source?.cash??0)-reserved,fundingLimit));
   const before=f?.balance??0,requested=mode==='sale'||mode==='rent'?available??0:event.amount??available??0;
   let reason=!f?'購入前':!f.owned?'売却済み（売却月を含む）':before<=.000001?'完済済み':event.funding==='property'&&!sf?'資金元が購入前':available!==null&&available<=.000001?'利用可能な残高なし':'';
   const amount=reason?0:Math.min(before,requested,available??Infinity);
   let after=before,monthsAfter=f?.monthsLeft??0;
   if(amount>0&&f){
    const result=f.prepay(amount);after=result.balance;monthsAfter=result.monthsLeft;f.balance=after;if(after<=.000001&&target.paidOffAt===null)target.paidOffAt=absolute;const monthsBefore=f.monthsLeft;f.monthsLeft=monthsAfter;
    if(event.funding==='property'&&source&&sf){source.cash-=amount;if(mode==='sale')source.saleTransferred+=amount;if(mode==='rent')rentTransferred[sourceIndex]+=amount;sf.row.transferOut+=amount;target.cash+=amount;f.row.transferIn+=amount;}
    else{target.cash+=amount;f.row.ownerPrepayment+=amount;}
    target.cash-=amount;zeroReasons.delete(event.id);
    logs.push({targetSaleDate:{year:target.component.saleYear,month:target.component.saleMonth},...(saleBreakdown?{saleBreakdown}:{}),eventId:event.id,year,month,targetId:target.component.id,targetName:target.component.name,sourceId:event.funding==='property'?source.component.id:null,sourceName:event.funding==='property'?source.component.name:'オーナー追加資金',funding:event.funding,requested,available,reserved,amount,balanceBefore:before,balanceAfter:after,monthsBefore,monthsAfter,reason:amount+1e-6<requested?'残高・利用可能資金の上限まで実行':'実行'});
   }else{
    reason=reason||'返済予定額が０円';if(!recurring||zeroReasons.get(event.id)!==reason)logs.push({targetSaleDate:{year:target.component.saleYear,month:target.component.saleMonth},...(saleBreakdown?{saleBreakdown}:{}),eventId:event.id,year,month,targetId:target.component.id,targetName:target.component.name,sourceId:event.funding==='property'?source.component.id:null,sourceName:event.funding==='property'?source.component.name:'オーナー追加資金',funding:event.funding,requested,available,reserved,amount:0,balanceBefore:before,balanceAfter:after,monthsBefore:f?.monthsLeft??0,monthsAfter,reason});zeroReasons.set(event.id,reason);
   }
  }
 }
 const adjusted=states.map(s=>{let step=s.generator.next();while(!step.done)step=s.generator.next();return {...s.component,years:step.value};});
 return {components:adjusted,logs};
}
function summarize(components:InvestmentComponent[],profile:Profile,startYear:number,endYear:number,rootRows?:AnnualProjectionRow[]){
 const states=components.map(()=>({cash:0,snapshot:blankInvestmentYear(startYear)}));let cumulative=0,cumulativeBonus=0,cumulativeTax=0;
 const history:{income:number;resident:number}[]=[];
 return Array.from({length:endYear-startYear+1},(_,index)=>{
  const calendarYear=startYear+index;
  const parts=components.map((component,i)=>{
   const raw=component.years.get(calendarYear)??blankInvestmentYear(calendarYear),state=states[i];
   if(component.years.has(calendarYear))state.snapshot=raw;
   const previous=component.years.get(calendarYear-1),older=component.years.get(calendarYear-2);
   const transferPayment=(previous?.saleIncomeTax??0)+(previous?.saleResidentTax??0)*3/4+(older?.saleResidentTax??0)/4;
   const investmentCashFlow=raw.cashFlow-transferPayment;state.cash+=investmentCashFlow+raw.ownerPrepayment+raw.transferIn-raw.transferOut;
   const snapshot=state.snapshot,deposits=state.cash;
   const simulation=raw.money.simulation+raw.saleIncome-raw.saleExpenses-raw.saleRepayment-transferPayment,internal=raw.money.internal;
   const moneyLines=mergeClassifiedLines([],raw.moneyLines);mergeClassifiedLines(moneyLines,[{kind:'confirmed',label:'購入時の初期自己負担',value:-raw.initialPayment},{kind:'simulation',label:'売却代金（想定）',value:raw.saleIncome},{kind:'simulation',label:'売却諸費用（想定）',value:-raw.saleExpenses},{kind:'simulation',label:'売却時の残債返済（想定）',value:-raw.saleRepayment},{kind:'simulation',label:'譲渡所得税の支払い（想定）',value:-transferPayment}]);
   return {...raw,moneyLines,money:{confirmed:investmentCashFlow-raw.initialPayment-internal-simulation,internal,simulation},id:component.id,name:component.name,property:component.property,transferPayment,investmentCashFlow,deposits,propertyValue:snapshot.propertyValue,balance:snapshot.balance,rentEnd:snapshot.rentEnd,remaining:snapshot.remaining,
    repairBalance:snapshot.repairBalance,assets:snapshot.propertyValue+deposits+snapshot.repairBalance};
  });
  const total=(key:keyof typeof parts[number])=>parts.reduce((s,p)=>s+Number(p[key]),0);
  const tax=combinedPropertyTaxEffect(profile,total('propertyIncome'),total('landInterest'));
  const incomeTax=history[index-1]?.income??0,residentTax=(history[index-1]?.resident??0)*3/4+(history[index-2]?.resident??0)/4;
  history.push({income:-tax.taxDifference,resident:-tax.residentDifference});
  const investmentCashFlow=total('investmentCashFlow'),initialPayment=total('initialPayment'),cashFlow=investmentCashFlow-initialPayment;
  cumulative+=cashFlow;cumulativeBonus+=cashFlow-incomeTax-residentTax;cumulativeTax+=Math.round(incomeTax)+Math.round(residentTax);
  const active=parts.filter(p=>p.ownedMonths>0),rates=active.flatMap(p=>[p.rateMin,p.rateMax]);
  const root=components.length===1?rootRows?.find(r=>r.calendarYear===calendarYear):undefined;
  return {calendarYear,money:parts.reduce((n,p)=>addMoney(n,p.money),emptyMoney()),parts,tax,incomeTax,residentTax,cumulativeTax,investmentCashFlow:root?.investmentCashFlow??investmentCashFlow,initialPayment,cashFlow,
   cumulative:root?.cumulativeInvestment??cumulative,cumulativeWithTax:root?.cumulativeAfterTax??cumulativeBonus,
   managementIncreaseRisk:total('managementIncreaseRisk'),reserveIncreaseRisk:total('reserveIncreaseRisk'),regularCashFlow:total('regularCashFlow'),temporaryCashFlow:cashFlow-total('regularCashFlow'),cashFlowWithTax:cashFlow-incomeTax-residentTax,assets:total('assets'),propertyValue:total('propertyValue'),deposits:total('deposits'),repairBalance:total('repairBalance'),balance:total('balance'),rentEnd:total('rentEnd'),
   income:total('income'),grossRent:total('grossRent'),vacancyLoss:total('vacancyLoss'),renewalIncome:total('renewalIncome'),repairContribution:total('repairContribution'),repairPaid:total('repairPaid'),repairFundUsed:total('repairFundUsed'),repairShortfall:total('repairShortfall'),repairReleased:total('repairReleased'),interest:total('interest'),principal:total('principal'),prepayment:total('prepayment'),ownerPrepayment:total('ownerPrepayment'),transferIn:total('transferIn'),transferOut:total('transferOut'),depreciation:total('depreciation'),propertyIncome:total('propertyIncome'),acquisitionTaxExpense:total('acquisitionTaxExpense'),
   transferPayment:total('transferPayment'),saleNet:total('saleIncome')-total('saleExpenses')-total('saleRepayment'),saleIncome:total('saleIncome'),saleExpenses:total('saleExpenses'),saleRepayment:total('saleRepayment'),
   operatingPayments:parts.reduce((s,p)=>s+sumCosts(p.costs),0),plCosts:Object.fromEntries(Object.keys(zeroCosts()).map(key=>[key,parts.reduce((s,p)=>s+p.plCosts[key as keyof Costs],0)])) as Costs,
   propertiesHeld:parts.filter(p=>p.propertyValue>0).length,rateMin:rates.length?Math.min(...rates):0,rateMax:rates.length?Math.max(...rates):0};
 });
}
export function multiInvestment(portfolio:Portfolio,profile:Profile,fallback:ProjectionSettings,plan:PurchasePlan,options:{respectFirstPurchaseDate?:boolean}={}){
 const events=plan.prepayments??[];
 if(!validPrepayments(events))throw new Error('繰上返済の年月・金額・原資を確認してください。');
 if(!plan.items.length)throw new Error('１件目の物件を選択してください。');
 if(new Set(plan.items.map(i=>i.propertyId)).size!==plan.items.length)throw new Error('同じ物件を重複して選択できません。');
 const entries=plan.items.map(i=>{const entry=portfolio.properties.find(p=>p.id===i.propertyId);if(!entry)throw new Error('登録から削除された物件が含まれています。購入計画から外してください。');return entry;});
 const rootEntry=entries[0],rootSettings=propertyForecasts(portfolio,rootEntry,fallback)[plan.forecast];
 const startYear=Math.min(rootSettings.startYear??2026,...entries.filter(e=>e.facts.purchaseTerms).map(e=>purchaseOrigin(e.facts)!.acquisitionYear!));
 const rootProperty=withSharedFinance(rootEntry.facts,portfolio.finance,selectedManagementCompany(portfolio,rootEntry.id),rootSettings.startYear??startYear,portfolio.repairTargets);
 const prepared=entries.map((entry,i)=>{
  const registeredSettings=i===0?rootSettings:propertyForecasts(portfolio,entry,fallback)[plan.forecast];const errors=ratePeriodErrors(i===0?registeredSettings:{...registeredSettings,ratePeriods:rootSettings.ratePeriods,rateEvery:rootSettings.rateEvery,rateStep:rootSettings.rateStep});
  if(errors.length)throw new Error(`${entry.facts.name}：${errors.join(' ')}`);
  const choice=propertyPurchaseChoice(entry.facts,i===0&&!options.respectFirstPurchaseDate?{...plan.items[0],propertyId:entry.id,year:startYear,month:1}:plan.items[i]);
  if(!Number.isInteger(choice.year)||choice.year<startYear||choice.year>2300||!Number.isInteger(choice.month)||choice.month<1||choice.month>12||choice.initialCash!==null&&(!Number.isFinite(choice.initialCash)||choice.initialCash<0))throw new Error(`${entry.facts.name}：購入年月・初期自己負担を確認してください。購入年は１件目の試算開始年以降を指定してください。`);
  let settings:ProjectionSettings;try{settings=purchaseSaleSettings(registeredSettings,choice,choice.year,choice.month);}catch(error){throw new Error(`${entry.facts.name}：${error instanceof Error?error.message:String(error)}`);}
  const facts=i===0&&!options.respectFirstPurchaseDate?entry.facts:purchasePropertyFacts(entry.facts,choice,startYear);
  const property=i===0&&!options.respectFirstPurchaseDate?rootProperty:withSharedFinance(facts,portfolio.finance,selectedManagementCompany(portfolio,entry.id),choice.year,portfolio.repairTargets);
  const sale=registeredPurchaseSaleDate(settings,choice);
  return {id:entry.id,name:entry.facts.name,property,choice,settings,saleYear:sale.year,saleMonth:sale.month,initial:choice.initialCash??initialCash(property)};
 });
 const endYear=Math.max(startYear+rootSettings.horizon-1,...prepared.map(p=>Math.floor((p.choice.year*12+p.choice.month-1+p.settings.horizon*12-1)/12)))+(events.length||prepared.length>1||prepared.some(p=>p.property.purchaseTerms||p.choice.saleDate||(p.choice.rateAdjustment??0)!==0)?2:0);
 for(const e of events)if(!prepared.some(p=>p.id===e.targetPropertyId)||e.funding==='property'&&!prepared.some(p=>p.id===e.sourcePropertyId)||(e.funding==='owner'||e.propertySource==='scheduled')&&(e.year<startYear||e.year>endYear))throw new Error('繰上返済の返済先・資金元はこの計画の物件を選び、実行年を試算期間内にしてください。');
 const rates=inheritedRates(rootProperty,rootSettings,endYear);
 const safeProfile=normalizeProfile(profile),registeredRootRows=projectCashFlow(rootProperty,rootSettings,safeProfile,true);
 const rootRows=!prepared[0].choice.saleDate&&!(prepared[0].choice.rateAdjustment??0)?registeredRootRows:projectCashFlow(prepared[0].property,prepared[0].settings,safeProfile,true,prepared[0].choice.rateAdjustment??0);
 const ordinary:InvestmentComponent[]=prepared.map((p,i)=>({...p,years:i===0&&!options.respectFirstPurchaseDate&&!p.property.purchaseTerms?rootYears(p.property,rootRows,p.initial):laterYears(p.property,p.settings,p.choice,rates)}));
 const prepaid=events.length?prepaidComponents(ordinary,rates,events,safeProfile,startYear,endYear):null,components=prepaid?.components??ordinary;
 const baselineComponent={...components[0],property:rootProperty,initial:initialCash(rootProperty),settings:rootSettings,years:rootYears(rootProperty,registeredRootRows)};
 const rows=summarize(components,safeProfile,startYear,endYear,options.respectFirstPurchaseDate||events.length||prepared[0].choice.initialCash!==null||prepared[0].property.purchaseTerms?undefined:rootRows),baseline=summarize([baselineComponent],safeProfile,startYear,endYear,registeredRootRows);
 const withoutPrepayment=summarize(ordinary,safeProfile,startYear,endYear,!options.respectFirstPurchaseDate&&prepared[0].choice.initialCash===null&&!prepared[0].property.purchaseTerms?rootRows:undefined),interestSaved=withoutPrepayment.reduce((n,r)=>n+r.interest,0)-rows.reduce((n,r)=>n+r.interest,0);
 return {rows,baseline,withoutPrepayment,interestSaved,prepaymentSettings:events,prepayments:prepaid?.logs??[],components,rootRows,startYear,endYear,initialTotal:components.reduce((s,c)=>s+c.initial,0),forecast:plan.forecast};
}
export type MultiInvestment=ReturnType<typeof multiInvestment>;
