import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

portfolio.finance.years=35;portfolio.properties[0].facts.price=10000;portfolio.properties[1].facts.rent=0;portfolio.properties[1].facts.costs={...property.costs,other:50000};
plan.items[0].saleDate={year:2037,month:12};Object.assign(plan.items[1],{year:2027,month:1,saleDate:{year:2044,month:12},initialCash:300000});plan.prepayments=[{id:'sale',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'sale',year:2026,month:12,amount:null}];
const {multiInvestment}=await modules.load('multiInvestment'),expected=multiInvestment(portfolio,c.defaultProfile,settings,plan),log=expected.prepayments[0];assert.equal(log.amount,0);assert.ok(log.available>0);assert.ok(expected.withoutPrepayment.find(r=>r.calendarYear===2044).parts[1].deposits<0);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);
 await wait(`document.querySelector('[aria-label="繰上返済1の充当額"]')?.textContent===${JSON.stringify(Math.round(log.amount).toLocaleString('ja-JP')+' 円')}`,'positive sale funding');
 assert.ok(await evaluate(`document.querySelector('.prepayment-funding-amount').textContent.includes('充当予定：2045年1月')`));
 await evaluate(`document.querySelector('.prepayment-funding-amount details summary').click()`);
 const text=await evaluate(`document.querySelector('.prepayment-funding-amount details').textContent`);for(const amount of [log.saleBreakdown.price,-log.saleBreakdown.loan,-log.saleBreakdown.tax])assert.ok(text.includes(Math.round(amount).toLocaleString('ja-JP')+' 円'));assert.ok(text.includes('初期自己負担と過去の毎月の持ち出しは差し引きません'));
 assert.ok(await evaluate(`document.querySelector('.prepayment-funding-amount').textContent.includes('2037年12月に売却予定')`));
 assert.ok(await evaluate(`document.querySelector('.prepayment-funding-amount').textContent.includes('資金元の売却手取り（未充当分）')`));
 console.log('Sold target check passed: zero executed amount, positive source proceeds, planned execution month, target sale date and preserved sale breakdown.');
}finally{close();}
