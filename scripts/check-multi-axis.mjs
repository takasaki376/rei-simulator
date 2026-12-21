import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

portfolio.properties[1].facts.price=9000;plan.items[1].saleDate={year:2037,month:12};plan.items[1].initialCash=1000000;
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'calculation');
 await wait(`document.querySelector('.multi-investment-chart')?.dataset.axisMode==='broken'`,'zoom enabled');
 assert.ok(await evaluate(`!!document.querySelector('.multi-investment-chart .annual-axis-break')`));
 const zoomed=await evaluate(`document.querySelector('.multi-investment-chart [data-series="total"]').getAttribute('points')`);
 const toggle=()=>evaluate(`Array.from(document.querySelectorAll('.multi-investment-results > label')).find(e=>e.textContent.includes('通常年を見やすく拡大')).querySelector('input').click()`);
 await toggle();await wait(`document.querySelector('.multi-investment-chart')?.dataset.axisMode==='linear'`,'zoom disabled');assert.notEqual(await evaluate(`document.querySelector('.multi-investment-chart [data-series="total"]').getAttribute('points')`),zoomed);
 await toggle();await wait(`document.querySelector('.multi-investment-chart')?.dataset.axisMode==='broken'`,'zoom restored');assert.equal(await evaluate(`document.querySelector('.multi-investment-chart [data-series="total"]').getAttribute('points')`),zoomed);
 await evaluate(`Array.from(document.querySelectorAll('.multi-investment-results .projection-toggle button')).find(b=>b.textContent==='累計収支').click()`);assert.equal(await evaluate(`document.querySelector('.multi-investment-chart').dataset.axisMode`),'linear');
 console.log('Multi-property axis browser check passed: purchase loss and multiple sale peaks, zoom ON/OFF changes geometry, gap visible, cumulative remains linear.');
}finally{close();}
