import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio'),building=await m.load('building');
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'償却接続テスト',price:3000,buildingRatio:55,structure:'wood',constructionYear:2027,constructionMonth:1,acquisitionYear:2027,depreciationMode:'auto',buildingConsumptionTax:1000000});
const property=p.withSharedFinance(portfolio.properties[0].facts,portfolio.finance),expected=building.depreciationForYear(property,2027,2027);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.seed29){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});sessionStorage.seed29='1';}`});
 const go=async path=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/${path}`});await b.wait('!!document.querySelector("[data-connected-page]")','page');};
 const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)})?.value`);
 const choose=(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const fill=(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await go('depreciation');await b.wait(`document.body.innerText.includes('償却接続テスト')`,'property');
 assert.equal(await value('償却対象の取得価額'),Math.round(expected.basis).toLocaleString('ja-JP'));
 assert.equal(await value('初年度の償却額'),Math.round(expected.annual).toLocaleString('ja-JP'));
 assert.equal(await value('適用する取得・賃貸開始日'),'2027年1月1日');
 assert.equal(await value('建物割合'),String(1100/3000*100));
 await choose('建物割合の指定方法','manual');assert.equal(await value('建物割合'),'55');await fill('建物割合','60');
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.buildingRatio===60`,'ratio save');
 await choose('償却費の指定方法','manual');await fill('年間減価償却費','720000.25');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.depreciation===720000.25`,'manual depreciation save');
 await choose('償却費の指定方法','none');assert.equal(await value('初年度の償却額'),'0');
 await choose('償却費の指定方法','manual');assert.equal(await value('年間減価償却費'),'720,000.25');
 await go('conditions');assert.equal(await value('建物割合'),'60');await go('depreciation');assert.equal(await value('年間減価償却費'),'720,000.25');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));}
 console.log('PASS: 29 shared first-acquisition-year depreciation, building allocation, mode retention, save/reload, 02 synchronization, 1440/480');
}finally{b.close();}
