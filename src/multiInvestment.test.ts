import {test,expect} from 'bun:test';
import {multiInvestment,inheritedRates} from './multiInvestment';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,payment,initialCash} from './calculator';
import {normalizePortfolio,addProperty,updatePropertyProjection} from './portfolio';
import {annualStatements} from './annualStatements';
import {normalizePurchasePlan,type PurchasePlan} from './purchasePlan';
import {loanRateWithAdjustment} from './loanRate';
import {repairPlan} from './repairPlan';
import {renderPurchasePlanReports} from './reportHtml';

const settings={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48,salePriceRatio:110,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:6,step:.25}]};
const property={...defaultProperty,name:'基準物件',rent:100000,price:1000,down:0,years:10,rate:1.8,vacancy:0,closing:10,acquisitionTax:15,depreciation:120000,depreciationMode:'manual' as const,reserveDeductible:true,
 propertyTaxAnnual:120000,insuranceBilling:{amount:1000,period:'month' as const,years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const fixture=()=>{const p=addProperty(normalizePortfolio(null,property,2026,settings),'second',true);p.finance={...p.finance,yearsMode:'manual'};return p;};
const plan:PurchasePlan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2099,month:11,initialCash:null},{propertyId:'second',year:2028,month:7,initialCash:null}]};

test('one property exactly references saved simulation cash, cumulative amounts and assets',()=>{
 const p=fixture(),before=JSON.stringify(p),single={...plan,items:[plan.items[0]]};
 const result=multiInvestment(p,defaultProfile,settings,single),rows=projectCashFlow(result.components[0].property,settings,defaultProfile,true);
 expect(result.rows.length).toBe(rows.length);
 rows.forEach((r,i)=>{expect(result.rows[i].investmentCashFlow).toBe(r.investmentCashFlow);expect(result.rows[i].cumulative).toBe(r.cumulativeInvestment);expect(result.rows[i].cumulativeWithTax).toBe(r.cumulativeAfterTax);expect(result.rows[i].assets).toBeCloseTo(annualStatements(result.components[0].property,r).assets);});
 expect(result.rows[0].initialPayment).toBe(initialCash(property));expect(JSON.stringify(p)).toBe(before);
});

test('July purchase starts rent, loan, depreciation and insurance only in July, fixed-tax installments start the following May',()=>{
 const result=multiInvestment(fixture(),defaultProfile,settings,plan);
 const child=result.components[1],row=child.years.get(2028)!;
 expect(child.property.rent).toBe(100000);expect(child.property.vacancy).toBe(0);
 expect(result.rows[0].parts[1].income).toBe(0);expect(result.rows[0].parts[1].assets).toBe(0);expect(result.rows[1].parts[1].balance).toBe(0);
 expect(row.income).toBe(600000);expect(row.ownedMonths).toBe(6);expect(row.depreciation).toBe(60000);
 expect(row.costs.insurance).toBe(60000);expect(row.costs.tax).toBe(0);expect(child.years.get(2029)!.costs.tax).toBe(90000);
 expect(row.acquisitionTaxExpense).toBe(150000);expect(child.saleYear).toBe(2032);expect(child.saleMonth).toBe(6);
});

test('inherited calendar-month rates include changes before the second purchase',()=>{
 const p=fixture();const result=multiInvestment(p,defaultProfile,settings,plan),row=result.components[1].years.get(2028)!;
 expect(row.rateMin).toBeCloseTo(3.05);expect(row.rateMax).toBeCloseTo(3.05);
 expect(row.interest+row.principal).toBeCloseTo(payment(10000000,3.05,10)*6);
 const source=projectCashFlow(result.components[0].property,settings,defaultProfile);
 const inherited=inheritedRates(result.components[0].property,settings,2030);
 for(const month of source.flatMap(r=>r.months))expect(inherited.get(month.calendarYear*12+month.month-1)).toBe(month.rate);
});

test('an initial-cash override changes purchase cash only, without changing loan or PL',()=>{
 const p=fixture(),normal=multiInvestment(p,defaultProfile,settings,plan),edited=multiInvestment(p,defaultProfile,settings,{...plan,items:[plan.items[0],{...plan.items[1],initialCash:1234567}]});
 const original=initialCash(normal.components[1].property);
 expect(edited.rows.find(r=>r.calendarYear===2028)!.initialPayment).toBe(1234567);
 expect(edited.rows.at(-1)!.cumulative-normal.rows.at(-1)!.cumulative).toBeCloseTo(-(1234567-original));
 expect(edited.rows.at(-1)!.assets).toBe(normal.rows.at(-1)!.assets);
 expect(edited.components[1].years.get(2028)!.balance).toBe(normal.components[1].years.get(2028)!.balance);
 expect(edited.rows[2].propertyIncome).toBe(normal.rows[2].propertyIncome);
});

test('personal tax is computed once from combined income rather than adding independent savings',()=>{
 let p=fixture();p={...p,properties:p.properties.map(e=>({...e,facts:{...e.facts,rent:1000000}}))};
 const profile={...defaultProfile,salary:1000,sideRevenue:0,sideCosts:0,deductions:0,residentDeductions:0};
 const result=multiInvestment(p,profile,settings,{...plan,items:[plan.items[0],{...plan.items[1],year:2026,month:1}]});
 const single=projectCashFlow(result.components[0].property,settings,profile,true)[0];
 expect(Math.round(result.rows[1].incomeTax)!==Math.round(single.incomeTaxIncrease*2)).toBe(true);
 expect(result.rows[1].incomeTax).toBe(-result.rows[0].tax.taxDifference);
 expect(result.rows[1].residentTax).toBeCloseTo(-result.rows[0].tax.residentDifference*.75);
});

test('sale stops rent and loan; capital-gain income tax and resident tax settle in the correct years',()=>{
 const result=multiInvestment(fixture(),defaultProfile,settings,plan),sale=result.components[1].years.get(2032)!;
 const next=result.rows.find(r=>r.calendarYear===2033)!.parts[1],last=result.rows.find(r=>r.calendarYear===2034)!.parts[1];
 expect(next.income).toBe(0);expect(next.interest).toBe(0);expect(next.balance).toBe(0);expect(next.propertyValue).toBe(0);
 expect(next.transferPayment).toBeCloseTo(sale.saleIncomeTax+sale.saleResidentTax*.75);expect(last.transferPayment).toBeCloseTo(sale.saleResidentTax*.25);
 expect(sale.saleIncomeTax).toBeGreaterThan(0);
});

test('rent reviews start two years after purchase and preserve calendar-year schedules and ceilings',()=>{
 let p=fixture();p=updatePropertyProjection(p,{...settings,rentPeriods:[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:null,mode:'percent',value:1,capEnabled:true,capPercent:0}]});
 let result=multiInvestment(p,defaultProfile,settings,plan);expect(result.components[1].years.get(2030)!.income).toBe(1200000);
 p=updatePropertyProjection(p,{...settings,rentPeriods:[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:null,mode:'percent',value:1}]});
 result=multiInvestment(p,defaultProfile,settings,plan);expect(result.components[1].years.get(2030)!.income).toBe(1206000);
});

test('repair saving starts at purchase month and keeps the actual planned repair date',()=>{
 const p={repairEvents:[{id:'paint',name:'塗装',year:2029,month:6,amount:120000}]};
 const repair=repairPlan(p,2028,2,24,7);expect(repair.initialMonthly).toBe(10000);
 expect(repair.months[11].year).toBe(2029);expect(repair.months[11].month).toBe(6);expect(repair.months[11].paid).toBe(120000);
});

test('a later used-building acquisition uses the actual purchase month for useful life and monthly depreciation',()=>{
 const p=fixture();p.properties=p.properties.map(e=>({...e,facts:{...e.facts,structure:'wood',constructionYear:2020,constructionMonth:7,depreciationMode:'auto'}}));p.finance.yearsMode='depreciation';
 const result=multiInvestment(p,defaultProfile,settings,plan),child=result.components[1];
 expect(child.property.years).toBe(15);expect(child.years.get(2028)!.depreciation).toBe(201000);
});

test('both purchase-plan forecasts and accounting details can be rendered without losing input amounts',()=>{
 const p=fixture(),good=multiInvestment(p,defaultProfile,settings,plan),bad=multiInvestment(p,defaultProfile,settings,{...plan,forecast:'pessimistic'});
 const html=renderPurchasePlanReports([good,bad],{scope:'selected',annualDetails:true,monthlyDetails:true});
 expect(html.includes('楽観的予測')).toBe(true);expect(html.includes('悲観的予測')).toBe(true);expect(html.includes('2028年7月')).toBe(true);expect(html.includes('BS／PL／CF')).toBe(true);expect(html.includes('NaN')).toBe(false);
});

test('purchase plans persist and reject missing, duplicate or earlier properties',()=>{
 const p={...fixture(),purchasePlan:plan};expect(normalizePortfolio(JSON.parse(JSON.stringify(p))).purchasePlan).toEqual(plan);
 expect(normalizePurchasePlan({...plan,items:[{...plan.items[0],month:13}]})).toBe(undefined);
 for(const items of [[plan.items[0],plan.items[0]],[plan.items[0],{...plan.items[1],year:2025}],[plan.items[0],{...plan.items[1],propertyId:'missing'}]]){
  let failed=false;try{multiInvestment(p,defaultProfile,settings,{...plan,items});}catch{failed=true;}expect(failed).toBe(true);
 }
});

test('a discount belongs only to its property and never changes the inherited base schedule',()=>{
 const p=fixture(),before=JSON.stringify(p),base=multiInvestment(p,defaultProfile,settings,plan);
 const first=multiInvestment(p,defaultProfile,settings,{...plan,items:[{...plan.items[0],rateAdjustment:-.7},plan.items[1]]});
 expect(first.rootRows[0].months[0].rate).toBeCloseTo(1.1);
 expect(first.components[1].years.get(2028)!.rateMin).toBeCloseTo(3.05);
 expect(first.components[1].years.get(2028)!.interest).toBe(base.components[1].years.get(2028)!.interest);
 expect(first.baseline.map(y=>y.cumulative)).toEqual(base.baseline.map(y=>y.cumulative));
 const second=multiInvestment(p,defaultProfile,settings,{...plan,items:[plan.items[0],{...plan.items[1],rateAdjustment:-.5}]});
 expect(second.components[1].years.get(2028)!.rateMin).toBeCloseTo(2.55);
 expect(second.components[1].years.get(2028)!.interest).toBeLessThan(base.components[1].years.get(2028)!.interest);
 expect(second.rootRows[0].interest).toBe(base.rootRows[0].interest);
 expect(JSON.stringify(p)).toBe(before);
});

test('zero-floor discounts use the original rate at every review rather than accumulating from zero',()=>{
 const p=fixture();p.finance.rate=.05;
 const result=multiInvestment(p,defaultProfile,settings,{...plan,items:[{...plan.items[0],rateAdjustment:-.4},plan.items[1]]});
 expect(result.rootRows[0].months[0].rate).toBe(0);expect(result.rootRows[0].months[6].rate).toBe(0);
 expect(result.rootRows[1].months[0].rate).toBeCloseTo(.15);
 expect(result.components[1].years.get(2028)!.rateMin).toBeCloseTo(1.3);
 expect(result.rootRows.every(r=>r.interest>=0)).toBe(true);
 expect(loanRateWithAdjustment(.05,-1)).toBe(0);
});

test('independent sale dates stop rent and settle balances and gain taxes at the chosen dates',()=>{
 const p=fixture(),before=JSON.stringify(p);
 const chosen={...plan,items:[{...plan.items[0],saleDate:{year:2027,month:6}},{...plan.items[1],saleDate:{year:2029,month:9}}]};
 const result=multiInvestment(p,defaultProfile,settings,chosen),first=result.components[0],second=result.components[1];
 expect(first.saleYear).toBe(2027);expect(first.saleMonth).toBe(6);expect(first.years.get(2027)!.ownedMonths).toBe(6);
 expect(first.years.get(2028)!.income).toBe(0);expect(first.years.get(2027)!.balance).toBe(0);
 expect(second.years.get(2029)!.income).toBe(900000);expect(second.years.get(2030)!.income).toBe(0);expect(second.years.get(2029)!.depreciation).toBe(90000);
 const sold=second.years.get(2029)!;expect(sold.saleRepayment).toBeGreaterThan(0);
 expect(result.rows.find(r=>r.calendarYear===2030)!.parts[1].transferPayment).toBeCloseTo(sold.saleIncomeTax+sold.saleResidentTax*.75);
 expect(JSON.stringify(p)).toBe(before);
});

test('later sale extends the plan horizon and resetting returns to the registered scenario',()=>{
 const p=fixture(),single={...plan,items:[{...plan.items[0],saleDate:{year:2033,month:12}}]};
 const result=multiInvestment(p,defaultProfile,settings,single);
 expect(result.components[0].settings.saleAfterMonths).toBe(96);expect(result.endYear).toBe(2035);expect(result.rootRows.length).toBe(8);
 expect(result.components[0].years.get(2033)!.saleIncome).toBe(11000000);
 const reset=multiInvestment(p,defaultProfile,settings,{...single,items:[{...single.items[0],saleDate:null,rateAdjustment:0}]});
 expect(reset.endYear).toBe(2029);expect(reset.rootRows.length).toBe(4);
 expect(reset.rootRows).toEqual(projectCashFlow(reset.components[0].property,settings,defaultProfile,true));
});

test('adjustments persist at 0.1-point increments and invalid offers or sale dates are rejected',()=>{
 for(let i=0;i<=10;i++)expect(normalizePurchasePlan({...plan,items:[{...plan.items[0],rateAdjustment:-i/10,saleDate:{year:2028,month:5}}]})!==undefined).toBe(true);
 for(const rateAdjustment of [.1,-1.1,-.15,NaN])expect(normalizePurchasePlan({...plan,items:[{...plan.items[0],rateAdjustment}]})).toBe(undefined);
 const value={...plan,items:[{...plan.items[0],rateAdjustment:-.3,saleDate:{year:2028,month:5}},plan.items[1]]};
 expect(normalizePortfolio(JSON.parse(JSON.stringify({...fixture(),purchasePlan:value}))).purchasePlan).toEqual(value);
 for(const date of [{year:2028,month:6},{year:2079,month:7}]){let blocked=false;try{multiInvestment(fixture(),defaultProfile,settings,{...plan,items:[plan.items[0],{...plan.items[1],saleDate:date}]});}catch{blocked=true;}expect(blocked).toBe(true);}
 const report=renderPurchasePlanReports([multiInvestment(fixture(),defaultProfile,settings,value)],{scope:'selected',annualDetails:false,monthlyDetails:false});
 expect(report.includes('優遇−0.3ポイント')).toBe(true);expect(report.includes('2028年5月末')).toBe(true);
});

test('first purchase initial cash changes outlay without changing loans in both engines',()=>{
 const portfolio=fixture(),snapshot=JSON.stringify(portfolio);
 const single={...plan,items:[plan.items[0]]};
 const ordinary=multiInvestment(portfolio,defaultProfile,settings,single);
 const changedPlan={...single,items:[{...single.items[0],initialCash:2250000}]};
 const changed=multiInvestment(portfolio,defaultProfile,settings,changedPlan);
 expect(changed.components[0].property.down).toBe(ordinary.components[0].property.down);
 expect(changed.initialTotal-ordinary.initialTotal).toBe(2000000);
 expect(changed.rows[0].interest).toBe(ordinary.rows[0].interest);
 expect(changed.rows[0].balance).toBe(ordinary.rows[0].balance);
 expect(changed.rows[0].cumulative).toBeCloseTo(ordinary.rows[0].cumulative-2000000,5);
 const joint=multiInvestment(portfolio,defaultProfile,settings,{...changedPlan,prepayments:[{id:'zero',funding:'owner',targetPropertyId:'initial-property',year:2026,month:12,amount:0}]});
 expect(joint.rows[0].interest).toBeCloseTo(changed.rows[0].interest,5);
 expect(joint.rows[0].balance).toBeCloseTo(changed.rows[0].balance,5);
 expect(joint.initialTotal).toBe(changed.initialTotal);
 expect(normalizePurchasePlan(JSON.parse(JSON.stringify(changedPlan)))!.items[0].initialCash).toBe(2250000);
 const paid=multiInvestment(portfolio,defaultProfile,settings,{...single,items:[{...single.items[0],initialCash:0}]});
 expect(paid.initialTotal).toBe(0);expect(paid.rows[0].interest).toBe(ordinary.rows[0].interest);expect(paid.rows[0].balance).toBe(ordinary.rows[0].balance);
 expect(JSON.stringify(portfolio)).toBe(snapshot);
 const report=renderPurchasePlanReports([changed],{scope:'selected',annualDetails:false,monthlyDetails:false});expect(report.includes('初期自己負担')).toBe(true);expect(report.includes('2,250,000')).toBe(true);
});
