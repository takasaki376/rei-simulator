import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,horizon:3,saleAfterMonths:36};
const portfolio=p.normalizePortfolio(null,c.defaultProperty,2026,settings);portfolio.finance.yearsMode='manual';
const registered=c.initialCash(p.withSharedFinance(portfolio.properties[0].facts,portfolio.finance))/10000,amount=registered+200;
portfolio.purchasePlan={forecast:'optimistic',items:[{propertyId:portfolio.selectedId,year:2026,month:1,initialCash:null}]};
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const seed=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`!!document.querySelector('.purchase-plan-card')`,'plan');
 const field=`Array.from(document.querySelectorAll('.purchase-plan-card label')).find(e=>e.textContent.includes('１件目の初期自己負担（万円）')).querySelector('input')`;
 assert.equal(await evaluate(`Number((${field}).value)`),registered);
 await evaluate(`(()=>{const input=${field};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'${amount}');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).purchasePlan.items[0].initialCash===${amount*10000}`,'saved down');
 assert.equal(await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).finance.down`),portfolio.finance.down);
 await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 await cdp('Page.reload');await wait(`!!document.querySelector('#nav-multi-purchase')`,'reload');await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`!!document.querySelector('.purchase-plan-card')`,'reloaded plan');assert.equal(await evaluate(`Number((${field}).value)`),amount);
 await evaluate(`Array.from(document.querySelectorAll('.purchase-plan-card button')).find(e=>e.textContent==='登録値に戻す').click()`);await wait(`(${field}).value==='${registered}'`,'reset');
 console.log('First initial-cash browser check passed: initial registered value, independent override, saved/reloaded plan, reset to registration; registered finance unchanged.');
}finally{close();}
