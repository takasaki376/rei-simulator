import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio'),m=await modules.load('management');
const settings={...c.defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[]};
const company=m.newManagementCompany('renewal','更新テスト会社');
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,rent:100000,vacancy:0},2026,settings);portfolio.finance.yearsMode='manual';portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const seed=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('.renewal-fields')`,'renewal input');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed.identifier});
 const set=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(String(value))});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await set('[aria-label="更新料（新家賃の月数）"]',1.1);await set('[aria-label="更新間隔（月数）"]',12);
 await evaluate(`document.querySelector('#view-tab-finance').click()`);await wait(`!!document.querySelector('.company-fields')`,'company fields');
 await evaluate(`(()=>{const e=Array.from(document.querySelectorAll('.company-fields label')).find(e=>e.textContent.includes('更新料のオーナー受取割合')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'50');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).managementCompanies[0].renewalOwnerPercent===50`,'saved share');
 await cdp('Page.reload');await wait(`!!document.querySelector('#view-tab-results')`,'reload');
 assert.equal(await evaluate(`document.querySelector('[aria-label="更新料（新家賃の月数）"]').value`),'1.1');
 assert.equal(await evaluate(`document.querySelector('[aria-label="更新間隔（月数）"]').value`),'12');
 await evaluate(`document.querySelector('#view-tab-results').click()`);await wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__renewalCopy=text;}}});document.querySelector('.monthly-breakdown-copy button').click()`);await wait(`!!window.__renewalCopy`,'copy');
 const copy=await evaluate('window.__renewalCopy');assert.ok(copy.includes('2027/01\t更新料収入（オーナー受取分・空室反映）\t\t55000\t'));assert.ok(!copy.includes('2026/01\t更新料収入'));
 await evaluate(`document.querySelector('#view-tab-property').click();const s=document.querySelector('.renewal-fields select');s.value='fixed';s.dispatchEvent(new Event('change',{bubbles:true}));`);await wait(`!!document.querySelector('[aria-label="更新料（固定金額）"]')`,'fixed mode');await set('[aria-label="更新料（固定金額）"]',30000);
 await evaluate(`document.querySelector('#view-tab-results').click()`);await wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'fixed computed');
 await evaluate(`window.__renewalCopy='';document.querySelector('.monthly-breakdown-copy button').click()`);await wait(`!!window.__renewalCopy`,'fixed copy');assert.ok((await evaluate('window.__renewalCopy')).includes('2027/01\t更新料収入（オーナー受取分・空室反映）\t\t15000\t'));
 console.log('Renewal browser checks passed: decimal/months and fixed inputs, company share, persistence/reload, interval, Excel amounts.');
}finally{close();}
