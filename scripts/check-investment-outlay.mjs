import fs from 'node:fs';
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
const engine=await modules.load('multiInvestment'),{investmentOutlay}=await modules.load('investmentOutlay');
const expected=investmentOutlay(engine.multiInvestment(portfolio,c.defaultProfile,settings,plan).rows);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 assert.equal(await evaluate(`document.querySelectorAll('.investment-outlay-chart polyline').length`),2);
 assert.equal(await evaluate(`document.querySelectorAll('.investment-outlay-chart rect[data-series="loan-balance"]').length`),expected.length);
 const firstLine=await evaluate(`document.querySelector('[data-series="owner-outlay"]').getAttribute('points')`),secondLine=await evaluate(`document.querySelector('[data-series="outlay-with-transfers"]').getAttribute('points')`);assert.notEqual(firstLine,secondLine);
 const finalText=await evaluate(`document.querySelector('.investment-outlay-chart .projection-summary').innerText`);for(const value of [expected.at(-1).owner,expected.at(-1).withTransfers,expected.at(-1).balance])assert.ok(finalText.includes(Math.round(value).toLocaleString('ja-JP')+'円'));
 await evaluate(`(()=>{const e=document.querySelector('[aria-label="支出累計の内訳を見る年"]');e.value=e.options[0].value;e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const firstText=await evaluate(`document.querySelector('.investment-outlay-chart .projection-summary').innerText`);assert.ok(firstText.includes(Math.round(expected[0].owner).toLocaleString('ja-JP')+'円'));
 await evaluate(`document.querySelector('.multi-investment-results > .check-label input').click()`);assert.equal(await evaluate(`document.querySelector('[data-series="owner-outlay"]').getAttribute('points')`),firstLine);
 for(const width of [1400,900,600]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));}
 await cdp('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});
 const clip=await evaluate(`(()=>{const r=document.querySelector('.investment-outlay-chart').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync('tmp/investment-outlay-chart.png',Buffer.from(shot.data,'base64'));
 console.log('Investment outlay browser check passed: two cumulative lines, debt bars, engine values, year selection, unchanged tax toggle and responsive layout.');
}finally{close();}
