import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

plan.items[1].saleDate={year:2027,month:5};
plan.prepayments=[{id:'payoff',targetPropertyId:'source',funding:'owner',year:2026,month:12,amount:99999999},{id:'sale',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'sale',year:2026,month:12,amount:null},{id:'rent',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'rent',year:2026,month:12,amount:null}];
const {multiInvestment}=await modules.load('multiInvestment');
const expected=multiInvestment(portfolio,c.defaultProfile,settings,plan);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);
 const check=async(result)=>{for(const [index,id] of [[2,'sale'],[3,'rent']]){const amount=result.prepayments.filter(e=>e.eventId===id).reduce((sum,e)=>sum+e.amount,0);await wait(`document.querySelector('[aria-label="繰上返済${index}の充当額"]')?.textContent.startsWith(${JSON.stringify(Math.round(amount).toLocaleString('ja-JP')+' 円')})`,'actual amount');}}
 await check(expected);
 const rentLogs=expected.prepayments.filter(e=>e.eventId==='rent');assert.ok(rentLogs.some(e=>e.amount>0));assert.equal(await evaluate(`document.querySelectorAll('.prepayment-funding-amount details tbody tr').length`),rentLogs.length);
 await evaluate(`(()=>{const e=document.querySelector('[aria-label="2件目の売却年"]');e.value='2028';e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).purchasePlan.items[1].saleDate.year===2028`,'saved new sale year');
 await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'recalculation');
 const saved=await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`);await check(multiInvestment(saved,c.defaultProfile,settings,saved.purchasePlan));
 for(const width of [1400,600]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));}
 console.log('Prepayment amount preview passed: actual capped sale amount, recurring total and monthly details, updating sale year and responsive layout.');
}finally{close();}
