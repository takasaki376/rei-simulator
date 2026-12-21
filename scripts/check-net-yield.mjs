import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const property={...c.defaultProperty,price:2000,closing:80,acquisitionTax:20,rent:107500,vacancy:1.5},portfolio=p.normalizePortfolio(null,property);portfolio.finance.yearsMode='manual';
const expected=c.calculate(p.withSharedFinance(portfolio.properties[0].facts,portfolio.finance),c.defaultProfile).netYield.toFixed(2);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('.net-yield strong')`,'net yield');
 assert.equal(await evaluate(`document.querySelector('.net-yield strong').textContent`),expected+'%');
 assert.equal(await evaluate(`document.querySelectorAll('.property-yields .yield-strip').length`),3);
 const netExpected=c.calculate(property,c.defaultProfile).fullOccupancyNetYield.toFixed(2)+'%';
 assert.equal(await evaluate(`document.querySelector('.full-occupancy-net-yield strong').textContent`),netExpected);
 await cdp('Emulation.setDeviceMetricsOverride',{width:480,height:900,deviceScaleFactor:1,mobile:false});
 assert.equal(await evaluate(`getComputedStyle(document.querySelector('.property-yields')).gridTemplateColumns.split(' ').length`),1);
 assert.ok(await evaluate(`document.documentElement.scrollWidth<=window.innerWidth+1`));
 await evaluate(`Array.from(document.querySelectorAll('.property-toolbar button')).find(b=>b.textContent.includes('登録物件一覧')).click()`);await wait(`!!document.querySelector('[data-yield="net"]')`,'list yields');
 assert.equal(await evaluate(`document.querySelector('[data-yield="net"]').textContent`),expected+'%');
 assert.equal(await evaluate(`document.querySelector('[data-yield="gross"]').textContent`),c.calculate(property,c.defaultProfile).yield.toFixed(2)+'%');
 console.log('Net yield browser check passed: shared calculation matches display, gross yield retained, 480px single-column without page overflow.');
}finally{close();}
