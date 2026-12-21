import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

for(const entry of portfolio.properties)Object.assign(entry.facts,{constructionYear:2016,constructionMonth:1,structure:'wood',depreciationMode:'auto'});portfolio.finance.yearsMode='depreciation';Object.assign(plan.items[1],{year:2036,month:7,saleDate:null});
const original=JSON.parse(JSON.stringify(portfolio.properties));
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);
 const computed=()=>wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'calculation');await computed();
 const choose=async(label,value)=>evaluate(`(()=>{const e=document.querySelector('[aria-label="${label}"]');e.value='${value}';e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 assert.equal(await evaluate(`document.querySelector('[aria-label="2件目の購入時点の建物"]').value`),'registered');
 await choose('2件目の購入時点の建物','sameAge');await computed();await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).purchasePlan.items[1].buildingAtPurchase==='sameAge'`,'persisted new building');
 assert.ok(await evaluate(`document.querySelector('.purchase-plan-card').textContent.includes('10年0か月')`));
 await choose('2件目の売却時期の指定方法','custom');await computed();
 assert.ok(await evaluate(`document.querySelector('[aria-label="2件目の売却年"]').selectedOptions[0].textContent.includes('築21年11か月')`));
 assert.deepEqual(await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties`),original);
 await cdp('Page.reload');await wait(`!!document.querySelector('#nav-multi-purchase')`,'reload');await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await computed();assert.equal(await evaluate(`document.querySelector('[aria-label="2件目の購入時点の建物"]').value`),'sameAge');
 await choose('2件目の購入時点の建物','registered');await computed();assert.ok(await evaluate(`document.querySelector('[aria-label="2件目の売却年"]').selectedOptions[0].textContent.includes('築32年5か月')`));
 console.log('Future-new purchase browser check passed: optional new assumption, 10-year future purchase, sale age update, independent facts, persistence and restore registered age.');
}finally{close();}
