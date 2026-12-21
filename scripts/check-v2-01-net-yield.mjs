import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio');
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,price:2400,rent:107500,costs:{management:6000,reserve:7500,other:1000}});
const expected=c.calculate(p.withSharedFinance(portfolio.properties[0].facts,portfolio.finance),c.defaultProfile).fullOccupancyNetYield.toFixed(2);
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2`});await b.wait(`!!document.querySelector('[data-yield="full-occupancy-net"] strong')`,'NET metric');
 assert.equal(await b.evaluate(`document.querySelector('[data-yield="full-occupancy-net"] strong').textContent`),expected+'％');
 assert.equal(await b.evaluate(`document.querySelectorAll('.v2-yields-five>span').length`),5);
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));}
 console.log('PASS: screen01 NET yield equals shared legacy calculation, five metrics, 1440/480 without overflow');
}finally{b.close();}
