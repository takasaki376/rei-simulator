import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

plan.prepayments=[{id:'owner',targetPropertyId:'initial-property',funding:'owner',year:2026,month:12,amount:1000000},{id:'sale',targetPropertyId:'initial-property',funding:'property',propertySource:'sale',sourcePropertyId:'source',year:2026,month:12,amount:null}];
const {multiInvestment}=await modules.load('multiInvestment'),expected=multiInvestment(portfolio,c.defaultProfile,settings,plan);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 assert.equal(await evaluate(`!!document.querySelector('.multi-investment-chart [data-series="first"]')`),false);assert.ok(await evaluate(`Array.from(document.querySelectorAll('.multi-investment-results > .projection-legend span')).some(e=>e.textContent.includes('繰上返済をしなかった場合'))`));
 for(const includeTax of [false,true]){
  if(includeTax)await evaluate(`document.querySelector('.multi-investment-results > .check-label input').click()`);
  for(const [mode,label] of [['cashFlow','年間CF（購入自己負担を含む）'],['investmentCashFlow','年間収支（③と同じ基準）'],['cumulative','累計収支']]){
   await evaluate(`Array.from(document.querySelectorAll('.multi-investment-results > .projection-toggle button')).find(e=>e.textContent===${JSON.stringify(label)}).click()`);
   const titles=await evaluate(`Array.from(document.querySelectorAll('.multi-investment-chart circle[data-series="without-prepayment-point"] title')).map(e=>e.textContent)`);
   assert.equal(titles.length,expected.withoutPrepayment.length);
   expected.withoutPrepayment.forEach((r,i)=>{const value=mode==='cumulative'?(includeTax?r.cumulativeWithTax:r.cumulative):mode==='cashFlow'?(includeTax?r.cashFlowWithTax:r.cashFlow):r.investmentCashFlow-(includeTax?r.incomeTax+r.residentTax:0);assert.equal(titles[i],r.calendarYear+'年：繰上返済なし '+Math.round(value).toLocaleString('ja-JP')+'円');});
  }
 }
 assert.notEqual(await evaluate(`document.querySelector('.multi-investment-chart [data-series="without-prepayment"]').getAttribute('points')`),await evaluate(`document.querySelector('.multi-investment-chart [data-series="total"]').getAttribute('points')`));
 console.log('Prepayment comparison chart passed: whole-portfolio no-prepayment baseline, all three modes and both tax settings match the engine.');
}finally{close();}
