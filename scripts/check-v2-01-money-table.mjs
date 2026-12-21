import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio'),v=await m.load('v2PropertyResults');
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,rent:107500,costs:{management:6000,reserve:7500,other:1000}});
const data={portfolio,profile:c.defaultProfile,projection:c.defaultProjection},r=v.calculateV2PropertyResults(data).result;
assert.ok(r);for(const key of ['confirmed','internal','simulation'])assert.ok(Math.abs(r.moneyRows.reduce((n,row)=>n+(row[key]??0),0)-r.money[key])<1e-6,key);
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2`});await b.wait(`!!document.querySelector('[data-monthly-money]')`,'monthly table');
 const saved=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
 for(const width of [1440,480,360]){
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
 assert.equal(await b.evaluate(`document.querySelectorAll('[data-monthly-money] thead th').length`),5);
 assert.equal(await b.evaluate(`!!document.querySelector('.v2-results01 [data-money-classification]')`),false);
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
 if(width<960){assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.v2-sidebar')).display`),'none');await b.evaluate(`document.getElementById('v2-menu-toggle').click()`);assert.equal(await b.evaluate(`document.querySelector('.v2-sidebar').dataset.menuOpen`),'true');assert.equal(await b.evaluate(`document.querySelectorAll('.v2-sidebar nav a').length`),5);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await b.evaluate(`document.getElementById('v2-menu-toggle').getAttribute('aria-expanded')`),'false');assert.ok(await b.evaluate(`(()=>{const s=document.querySelector('.v2-monthly-money-scroll');s.scrollLeft=s.scrollWidth;return s.scrollLeft>0})()`));}
 }
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),saved);
 console.log('PASS monthly classification totals, five columns, summary removal, 1440/480/360, menu/Escape, table scrolling, saved data unchanged');
}finally{b.close();}
