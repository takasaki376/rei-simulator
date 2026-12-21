import {test,expect} from 'bun:test';
import {multiInvestment} from './multiInvestment';
import {defaultProperty,defaultProjection,defaultProfile,payment} from './calculator';
import {normalizePortfolio,addProperty} from './portfolio';
import {normalizePurchasePlan,normalizedPurchasePlans} from './purchasePlan';
import {shortenedLoanMonths} from './loan';
import {renderPurchasePlanReports} from './reportHtml';

const settings={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:0,years:10,rent:100000,vacancy:0,depreciation:0,depreciationMode:'manual' as const,propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month' as const,years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const fixture=()=>{let p=addProperty(normalizePortfolio(null,property,2026,settings),'source',true);p.finance={...p.finance,yearsMode:'manual'};p.properties[1].facts.name='資金元';return p;};
const items=[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null}];
const event={id:'prepay',targetPropertyId:'initial-property',funding:'owner' as const,year:2026,month:12,amount:1000000};
const plan={forecast:'optimistic' as const,items};

test('third sale-funded instruction uses net sale proceeds after historical deficits, and distinguishes a sold target from zero source proceeds',()=>{
 const p=addProperty(fixture(),'third',true);p.finance.years=35;
 p.properties[0].facts.price=10000;p.properties[0].facts.rent=0;p.properties[0].facts.costs={...property.costs,other:50000};
 p.properties[2].facts.price=10000;
 const selected={...plan,items:[{...items[0],saleDate:{year:2060,month:12}},{...items[1],year:2027,month:1,saleDate:{year:2044,month:12}},{propertyId:'third',year:2040,month:1,initialCash:null,saleDate:{year:2070,month:12}}],prepayments:[{...event,id:'first',funding:'property' as const,sourcePropertyId:'source',propertySource:'sale' as const,amount:null},{...event,id:'second',targetPropertyId:'third',year:2040,amount:0},{...event,id:'third',funding:'property' as const,sourcePropertyId:'initial-property',targetPropertyId:'third',propertySource:'sale' as const,amount:null}]};
 const r=multiInvestment(p,defaultProfile,settings,selected),log=r.prepayments.find(e=>e.eventId==='third')!;
 expect(log.year).toBe(2061);expect(log.month).toBe(1);expect(log.amount).toBeGreaterThan(0);
 const source=r.components[0].years.get(2060)!;
 expect(log.available!).toBeCloseTo(source.saleIncome-source.saleExpenses-source.saleRepayment-source.saleIncomeTax-source.saleResidentTax);
 const sold=multiInvestment(p,defaultProfile,settings,{...selected,items:[selected.items[0],selected.items[1],{...selected.items[2],saleDate:{year:2050,month:12}}]});
 const skipped=sold.prepayments.find(e=>e.eventId==='third')!;
 expect(skipped.amount).toBe(0);expect(skipped.reason).toBe('売却済み（売却月を含む）');
 expect(skipped.available!).toBeGreaterThan(0);
 expect(skipped.saleBreakdown!.price).toBe(source.saleIncome);
 expect(skipped.targetSaleDate).toEqual({year:2050,month:12});
});

test('18-year sale funding ignores historic holding losses and initial owner cash and executes in January 2045',()=>{
 const p=fixture();p.finance.years=35;p.properties[0].facts.price=10000;
 p.properties[1].facts.rent=0;p.properties[1].facts.costs={...property.costs,other:50000};
 const selected={...plan,items:[{...items[0],saleDate:{year:2060,month:12}},{...items[1],year:2027,month:1,saleDate:{year:2044,month:12},initialCash:300000}],prepayments:[{...event,funding:'property' as const,sourcePropertyId:'source',propertySource:'sale' as const,amount:null}]};
 const r=multiInvestment(p,defaultProfile,settings,selected),log=r.prepayments[0];
 const source=r.components[1].years.get(2044)!;
 expect(r.withoutPrepayment.find(row=>row.calendarYear===2044)!.parts[1].deposits).toBeLessThan(0);
 expect(log.year).toBe(2045);expect(log.month).toBe(1);
 expect(log.amount).toBeGreaterThan(0);
 expect(log.amount).toBeCloseTo(source.saleIncome-source.saleExpenses-source.saleRepayment-source.saleIncomeTax-source.saleResidentTax);
 expect(log.saleBreakdown!.loan).toBe(source.saleRepayment);
 const largerInitial=multiInvestment(p,defaultProfile,settings,{...selected,items:[selected.items[0],{...selected.items[1],initialCash:99999999}]});
 expect(largerInitial.prepayments[0].amount).toBeCloseTo(log.amount);
 const duplicate=multiInvestment(p,defaultProfile,settings,{...selected,prepayments:[selected.prepayments[0],{...selected.prepayments[0],id:'second-sale'}]});
 expect(duplicate.prepayments[1].amount).toBe(0);
});

test('automatic sale funding ignores saved fixed amounts and uses the entire net sale proceeds after transfer tax',()=>{
 const p=fixture();p.properties[1].facts.rent=200000;p.properties[1].facts.depreciation=1000000;
 const taxFree={...defaultProfile,salary:0,sideRevenue:0,sideCosts:0,deductions:10000,residentDeductions:10000};
 const r=multiInvestment(p,taxFree,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2026,month:12}}],prepayments:[{...event,funding:'property',sourcePropertyId:'source',propertySource:'sale',amount:100000}]});
 const sale=r.components[1].years.get(2026)!,log=r.prepayments[0];
 expect(sale.saleIncomeTax+sale.saleResidentTax).toBeGreaterThan(0);
 expect(log.amount).toBeCloseTo(sale.saleIncome-sale.saleExpenses-sale.saleRepayment-sale.saleIncomeTax-sale.saleResidentTax);
 expect(log.amount).toBeGreaterThan(100000);
});
test('automatic rent funding uses all monthly cash remaining after management and reserve payments',()=>{
 const p=fixture();p.properties[1].facts.rent=200000;p.properties[1].facts.costs={...property.costs,management:10000,reserve:20000,other:5000};
 const taxFree={...defaultProfile,salary:0,sideRevenue:0,sideCosts:0,deductions:10000,residentDeductions:10000};
 const r=multiInvestment(p,taxFree,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2027,month:4}}],prepayments:[{...event,id:'payoff',targetPropertyId:'source',amount:99999999},{...event,id:'rent',funding:'property',sourcePropertyId:'source',propertySource:'rent',amount:100000}]});
 const logs=r.prepayments.filter(e=>e.eventId==='rent');
 expect(logs.length).toBe(3);
 for(const log of logs)expect(log.amount).toBeCloseTo(200000-10000-20000-5000);
});

test('sale funding executes once in the following January regardless of manual date or repeat',()=>{
 const r=multiInvestment(fixture(),defaultProfile,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2026,month:12}}],prepayments:[{...event,funding:'property',sourcePropertyId:'source',propertySource:'sale',year:2025,repeat:true,amount:null}]});
 expect(r.prepayments.length).toBe(1);
 expect(r.prepayments[0].year).toBe(2027);expect(r.prepayments[0].month).toBe(1);
 expect(r.prepayments[0].amount).toBeGreaterThan(0);
 const source=r.components[1].years.get(2026)!;
 expect(r.prepayments[0].amount).toBeLessThan(source.saleIncome-source.saleRepayment-source.saleIncomeTax-source.saleResidentTax+1);
});
test('rent funding begins the month after early payoff and stops before source sale',()=>{
 const r=multiInvestment(fixture(),{...defaultProfile,salary:0,sideRevenue:0,sideCosts:0,deductions:10000,residentDeductions:10000},settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2027,month:5}}],prepayments:[{...event,id:'payoff-source',targetPropertyId:'source',month:12,amount:99999999},{...event,id:'rent',funding:'property',sourcePropertyId:'source',propertySource:'rent',year:2025,repeat:false,amount:null}]});
 const logs=r.prepayments.filter(e=>e.eventId==='rent');
 expect(logs.map(e=>[e.year,e.month])).toEqual([[2027,1],[2027,2],[2027,3],[2027,4]]);
 expect(logs.every(e=>e.amount>0&&e.amount<=100000)).toBe(true);
});
test('rent funding waits for ordinary payoff and never uses sale payoff as loan completion',()=>{
 const r=multiInvestment(fixture(),defaultProfile,settings,{...plan,prepayments:[{...event,funding:'property',sourcePropertyId:'source',propertySource:'rent',amount:null}]});
 expect(r.prepayments[0].year).toBe(2036);expect(r.prepayments[0].month).toBe(1);
 const sold=multiInvestment(fixture(),defaultProfile,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2026,month:12}}],prepayments:[{...event,funding:'property',sourcePropertyId:'source',propertySource:'rent',amount:null}]});
 expect(sold.prepayments.length).toBe(0);
});
test('automatic source selection survives purchase-plan persistence',()=>{
 const p={...plan,prepayments:[{...event,funding:'property' as const,sourcePropertyId:'source',propertySource:'rent' as const}]};
 expect(normalizePurchasePlan(JSON.parse(JSON.stringify(p)))!.prepayments![0].propertySource).toBe('rent');
});
test('multiple rent instructions share one monthly surplus rather than spending accumulated rent twice',()=>{
 const p=fixture();p.properties[1].facts.rent=200000;
 const taxFree={...defaultProfile,salary:0,sideRevenue:0,sideCosts:0,deductions:10000,residentDeductions:10000};
 const rent={...event,id:'rent-1',funding:'property' as const,sourcePropertyId:'source',propertySource:'rent' as const,amount:150000};
 const r=multiInvestment(p,taxFree,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2027,month:5}}],prepayments:[{...event,id:'payoff-source',targetPropertyId:'source',amount:99999999},rent,{...rent,id:'rent-2'}]});
 const totals=new Map<string,number>();
 for(const log of r.prepayments.filter(e=>e.eventId.startsWith('rent-')))totals.set(`${log.year}-${log.month}`,(totals.get(`${log.year}-${log.month}`)??0)+log.amount);
 expect([...totals.values()].some(n=>n>150000)).toBe(true);
 expect([...totals.values()].every(n=>n<=200000)).toBe(true);
});
test('shortening formula keeps the monthly instalment and handles zero interest/full payoff',()=>{
 expect(shortenedLoanMonths(9000000,100000,0)).toBe(90);expect(shortenedLoanMonths(0,100000,2)).toBe(0);
 expect(shortenedLoanMonths(10000000,payment(10000000,2,10),2)).toBe(120);
});
test('empty prepayments retain every existing annual result',()=>{
 const p=fixture();expect(multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[]}).rows).toEqual(multiInvestment(p,defaultProfile,settings,plan).rows);
});
test('zero prepayment joint engine matches ordinary cash, loan, tax and assets',()=>{
 const p=fixture(),a=multiInvestment(p,defaultProfile,settings,plan),b=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{...event,amount:0}]});
 a.rows.forEach((r,i)=>{for(const k of ['income','interest','principal','depreciation','propertyIncome','balance','assets','cashFlow','cumulative'] as const)expect(b.rows[i][k]).toBeCloseTo(r[k]);});
});
test('owner prepayment reduces monthly repayment without changing maturity or PL expense',()=>{
 const p=fixture(),base=multiInvestment(p,defaultProfile,settings,plan),r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[event]});
 const log=r.prepayments[0];expect(log.amount).toBe(1000000);expect(log.monthsBefore).toBe(108);expect(log.monthsAfter).toBe(108);
 expect(r.rows[1].parts[0].principal).toBeCloseTo(8000000/108*12); expect(r.rows[1].parts[0].principal).toBeLessThan(base.rows[1].parts[0].principal);
 expect(r.rows[0].propertyIncome).toBeCloseTo(base.rows[0].propertyIncome);
 expect(r.rows.at(-1)!.cumulative).toBeCloseTo(base.rows.at(-1)!.cumulative);
 expect(r.rows.at(-1)!.assets-base.rows.at(-1)!.assets).toBeCloseTo(1000000);
});
test('positive interest is saved and rate reviews preserve the original remaining term',()=>{
 const p=fixture();p.finance.rate=3;
 const r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[event]});expect(r.interestSaved).toBeGreaterThan(0);
 expect(r.prepayments[0].monthsAfter).toBe(108);expect(r.rows[1].interest).toBeLessThan(r.withoutPrepayment[1].interest);
 const log=r.prepayments[0],year=r.rows[1].parts[0];
 expect(year.principal+year.interest).toBeCloseTo(payment(log.balanceAfter,3,108/12)*12);
 expect(r.rows.find(y=>y.calendarYear===2034)!.parts[0].balance).toBeGreaterThan(0);
 expect(r.rows.find(y=>y.calendarYear===2035)!.parts[0].balance).toBeCloseTo(0);
});
test('other-property funding is capped and transfers cancel without duplicate PL income',()=>{
 const p=fixture();p.properties[1].facts.rent=200000;const r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{...event,funding:'property',propertySource:'scheduled',sourcePropertyId:'source',amount:99999999}]});
 const log=r.prepayments[0];expect(log.amount).toBeGreaterThan(0);expect(log.amount).toBeLessThan(1400001);expect(log.amount).toBeCloseTo(log.available!);
 expect(r.rows[0].transferIn).toBe(r.rows[0].transferOut);expect(r.rows[0].ownerPrepayment).toBe(0);
 expect(r.rows[0].propertyIncome).toBeCloseTo(r.withoutPrepayment[0].propertyIncome);
 expect(r.rows[0].parts[1].deposits).toBeCloseTo(log.reserved);
});
test('two instructions cannot spend the same source balance twice',()=>{
 const p=fixture();p.properties[1].facts.rent=200000;const e={...event,funding:'property' as const,propertySource:'scheduled' as const,sourcePropertyId:'source',amount:null};
 const r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[e,{...e,id:'again'}]});expect(r.prepayments[0].amount).toBeGreaterThan(0);expect(r.prepayments[1].amount).toBe(0);
});
test('sale proceeds can fund another loan in the same month after payoff and tax reserves',()=>{
 const p=fixture(),r=multiInvestment(p,defaultProfile,settings,{...plan,items:[items[0],{...items[1],saleDate:{year:2026,month:12}}],prepayments:[{...event,funding:'property',propertySource:'scheduled',sourcePropertyId:'source',amount:null}]});
 const log=r.prepayments[0];expect(log.amount).toBeGreaterThan(0);expect(log.amount).toBeLessThan(1200001);expect(log.reserved).toBeGreaterThan(0);
 expect(r.rows[0].parts[1].balance).toBe(0);expect(r.rows[0].parts[1].deposits).toBeCloseTo(log.reserved);
});
test('recurring monthly funding stops at the end date and caps at target payoff',()=>{
 const p=fixture(),r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{...event,year:2027,month:1,repeat:true,endYear:2027,endMonth:3,amount:99999999}]});
 expect(r.prepayments.filter(e=>e.amount>0).length).toBe(1);expect(r.prepayments[0].balanceAfter).toBe(0);expect(r.rows[1].parts[0].interest).toBe(0);
 expect(r.prepayments.every(e=>e.year===2027&&e.month<=3)).toBe(true);
});
test('prepayment at sold target is skipped and source loss does not create owner funding',()=>{
 const p=fixture();p.properties[1].facts.rent=0;
 let r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{...event,funding:'property',propertySource:'scheduled',sourcePropertyId:'source',amount:null}]});expect(r.prepayments[0].amount).toBe(0);expect(r.rows[0].ownerPrepayment).toBe(0);
 r=multiInvestment(p,defaultProfile,settings,{...plan,items:[{...items[0],saleDate:{year:2026,month:12}},items[1]],prepayments:[event]});expect(r.prepayments[0].amount).toBe(0);
});
test('named plan persistence retains independent prepayment settings and rejects self funding',()=>{
 const a={...plan,prepayments:[event]},b={...plan,prepayments:[]};const saved=normalizedPurchasePlans({purchasePlans:[{id:'a',name:'A',plan:a},{id:'b',name:'B',plan:b}],selectedPurchasePlanId:'a'});
 expect(saved.purchasePlans![0].plan.prepayments).toEqual([event]);expect(saved.purchasePlans![1].plan.prepayments).toEqual([]);
 expect(normalizePurchasePlan({...plan,prepayments:[{...event,funding:'property',propertySource:'scheduled',sourcePropertyId:event.targetPropertyId}]})).toBe(undefined);
});
test('baseline remains identical for realistic scheduled rates, taxes, repairs and a July acquisition',()=>{
 const p=addProperty(normalizePortfolio(null,{...defaultProperty,constructionYear:2020,repairUnits:{aircon:1}},2026,defaultProjection),'source',true);
 const selected={...plan,items:[items[0],{...items[1],year:2028,month:7}]},base=multiInvestment(p,defaultProfile,defaultProjection,selected),r=multiInvestment(p,defaultProfile,defaultProjection,{...selected,prepayments:[{...event,amount:0}]});
 base.rows.forEach((y,i)=>{for(const key of ['income','interest','principal','depreciation','balance','assets','cashFlow','cumulative','incomeTax','residentTax'] as const)expect(r.rows[i][key]).toBeCloseTo(y[key]);});
});
test('rate rises after prepayment preserve the original maturity',()=>{
 const p=fixture();p.finance.rate=2;const variable={...settings,ratePeriods:[{startYear:2026,endYear:2028,intervalMonths:12,step:.1}]};
 const r=multiInvestment(p,defaultProfile,variable,{...plan,prepayments:[{...event,amount:5000000}]});
 expect(r.prepayments[0].monthsAfter).toBe(108);expect(r.rows.find(y=>y.calendarYear===2032)!.parts[0].balance).toBeGreaterThan(0); expect(r.rows.find(y=>y.calendarYear===2035)!.parts[0].balance).toBeCloseTo(0);
 expect(r.withoutPrepayment.find(y=>y.calendarYear===2032)!.parts[0].balance).toBeGreaterThan(0);
});
test('available funds exclude maintenance, insurance and outstanding property tax',()=>{
 const p=fixture();p.properties[1].facts={...p.properties[1].facts,rent:500000,propertyTaxAnnual:120999,insuranceBilling:{amount:60000,period:'multiYear',years:5},repairEvents:[{id:'future',name:'メンテ',year:2028,month:12,amount:360000}]};
 const r=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{...event,month:7,funding:'property',propertySource:'scheduled',sourcePropertyId:'source',amount:null}]});
 const log=r.prepayments[0];expect(log.amount).toBeGreaterThan(0);expect(log.reserved).toBeGreaterThan(100000);expect(log.amount).toBeCloseTo(log.available!);
});
test('missing property and out-of-range prepayment dates report an error',()=>{
 for(const patch of [{targetPropertyId:'missing'},{year:2025},{funding:'property' as const,propertySource:'scheduled' as const,sourcePropertyId:'missing'}]){let threw=false;try{multiInvestment(fixture(),defaultProfile,settings,{...plan,prepayments:[{...event,...patch}]});}catch{threw=true;}expect(threw).toBe(true);}
});
test('PDF contains both forecasts, repayment terms and transfer memos in PL and CF',()=>{
 const p=fixture(),pp={...plan,prepayments:[event]},a=multiInvestment(p,defaultProfile,settings,pp),b=multiInvestment(p,defaultProfile,settings,{...pp,forecast:'pessimistic'});
 const html=renderPurchasePlanReports([a,b],{scope:'selected',annualDetails:true,monthlyDetails:true},'返済プラン');
 expect(html.includes('返済額軽減型')).toBe(true);expect(html.includes('繰上返済（元金）')).toBe(true);expect(html.split('資金振替（収益・費用の合計対象外）').length).toBe(5);expect(html.includes('NaN')).toBe(false);
});
