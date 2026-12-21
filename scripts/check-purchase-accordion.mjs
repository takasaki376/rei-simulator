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

for(const entry of portfolio.properties)Object.assign(entry.facts,{constructionYear:2016,constructionMonth:1,structure:'wood',depreciationMode:'auto'});portfolio.finance.yearsMode='depreciation';Object.assign(plan.items[1],{year:2036,month:7,saleDate:null});

plan.items[1].buildingAtPurchase='sameAge';const original=JSON.parse(JSON.stringify(portfolio.properties));
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'calculation');
 assert.equal(await evaluate(`document.querySelectorAll('.purchase-property-accordion').length`),2);
 const summary=await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary')[1].innerText`);for(const text of ['資金元','購入時期','2036年7月','築10年0か月','売却時期','2048年6月末','築21年11か月'])assert.ok(summary.includes(text),text);
 await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary')[1].click()`);assert.equal(await evaluate(`document.querySelectorAll('.purchase-property-accordion')[1].open`),false);
 assert.equal(await evaluate(`document.querySelectorAll('.purchase-property-results-link')[1].checkVisibility()`),false);
 assert.equal(await evaluate(`document.querySelectorAll('.purchase-property-accordion')[0].open`),true);
 await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary')[1].focus()`);await cdp('Page.bringToFront');await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});await wait(`document.querySelectorAll('.purchase-property-accordion')[1].open`,'keyboard expand');
 const choose=async(label,value)=>evaluate(`(()=>{const e=document.querySelector('[aria-label="${label}"]');e.value='${value}';e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await choose('2件目の売却時期の指定方法','custom');await choose('2件目の売却年','2038');await choose('2件目の売却月','3');await wait(`document.querySelectorAll('.purchase-property-accordion > summary')[1].textContent.includes('2038年3月末')`,'updated summary');assert.ok(await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary')[1].textContent.includes('築11年8か月')`));
 await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary').forEach(e=>{if(e.parentElement.open)e.click()})`);
 for(const width of [1400,900,600,390]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),'No overflow '+width);}
 await cdp('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});
 const clip=await evaluate(`(()=>{const r=document.querySelectorAll('.purchase-property-accordion')[1].getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync('tmp/purchase-accordion.png',Buffer.from(shot.data,'base64'));
 await evaluate(`document.querySelectorAll('.purchase-property-accordion > summary')[1].click();document.querySelectorAll('.purchase-property-results-link')[1].click()`);
 await wait(`document.querySelector('#view-tab-results')?.getAttribute('aria-selected')==='true'&&document.querySelector('.property-toolbar select')?.value==='source'`,'individual property results');
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).selectedId==='source'&&JSON.parse(localStorage.getItem('rei-portfolio-v2')).purchasePlan.items[1].saleDate?.year===2038`,'persisted selected property');const saved=await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`);assert.deepEqual(saved.properties,original);assert.equal(saved.purchasePlan.items[1].saleDate.year,2038);assert.equal(saved.purchasePlan.items[1].buildingAtPurchase,'sameAge');
 console.log('Purchase accordion passed: collapsed summary with purchase/sale ages, independent keyboard toggles, reactive dates, responsive layout and direct navigation to selected property results without altering facts or plan.');
}finally{close();}
