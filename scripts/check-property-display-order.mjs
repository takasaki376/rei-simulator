import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio'),m=await modules.load('management'),o=await modules.load('propertyDisplayOrder');
const settings={...c.defaultProjection,startYear:2026,horizon:2,saleAfterMonths:24};
let portfolio=p.normalizePortfolio(null,c.defaultProperty,2026,settings);portfolio.finance.yearsMode='manual';
for(const id of ['second','third','fourth','fifth'])portfolio=p.addProperty(portfolio,id,true);
portfolio.managementCompanies=[m.newManagementCompany('b','B社'),m.newManagementCompany('a','A社')];
const names=['B先登録','A先登録','B後登録','未選択','A後登録'],companies=['b','a','b',null,'a'];
portfolio.properties.forEach((entry,i)=>{entry.facts.name=names[i];entry.managementCompanyId=companies[i];});portfolio.selectedId='initial-property';
const ids=portfolio.properties.map(e=>e.id),expected=['A先登録','A後登録','B先登録','B後登録','未選択'];
assert.deepEqual(o.propertyDisplayOrder(portfolio).map(e=>e.facts.name),expected);assert.deepEqual(portfolio.properties.map(e=>e.id),ids);
const plan={forecast:'optimistic',items:portfolio.properties.map((entry,index)=>({propertyId:entry.id,year:2026+index,month:1,initialCash:null})),prepayments:[{id:'one',funding:'property',propertySource:'sale',targetPropertyId:'initial-property',sourcePropertyId:'second',year:2026,month:12,amount:null}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'order',name:'表示順テスト',plan}];portfolio.selectedPurchasePlanId='order';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('.property-toolbar select')`,'page');
 assert.deepEqual(await evaluate(`Array.from(document.querySelector('.property-toolbar select').options).map(o=>o.textContent)`),expected);
 assert.equal(await evaluate(`document.querySelector('.property-toolbar select').value`),'initial-property');
 await evaluate(`Array.from(document.querySelectorAll('.property-toolbar button')).find(b=>b.textContent.includes('登録物件一覧')).click()`);await wait(`document.querySelectorAll('.property-list-table tbody tr').length===5`,'list');
 assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('.property-list-table .property-name-link')).map(e=>e.textContent)`),expected);
 await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`!!document.querySelector('[aria-label="1件目の物件"]')`,'purchase');
 assert.deepEqual(await evaluate(`Array.from(document.querySelector('[aria-label="1件目の物件"]').options).map(o=>o.textContent)`),expected);
 assert.equal(await evaluate(`document.querySelector('[aria-label="1件目の物件"]').value`),'initial-property');
 assert.deepEqual(await evaluate(`Array.from(document.querySelector('[aria-label="繰上返済1の返済先"]').options).map(o=>o.textContent)`),expected);
 assert.deepEqual(await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties.map(p=>p.id)`),ids);
 console.log('Property order checks passed: company name order, original within-company order, unassigned last, toolbar/list/purchase/prepayment, unchanged storage and root selection.');
}finally{close();}
