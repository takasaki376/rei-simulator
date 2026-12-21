import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection}=await m.load('calculator'),p=normalizePortfolio(null);p.properties[0].projection={...defaultProjection,startYear:2030};p.properties[0].facts.acquisitionYear=2027;delete p.properties[0].facts.acquisitionMonth;delete p.properties[0].facts.acquisitionDay;
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.acqDateSeed){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});sessionStorage.acqDateSeed='1';}`});
 const go=async path=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${path}`});await b.wait('!!document.querySelector("[data-acquisition-date]")','date input');};
 const value=()=>b.evaluate('document.querySelector("[data-acquisition-date]").value');
 const fill=date=>b.evaluate(`(()=>{const e=document.querySelector('[data-acquisition-date]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(date)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await go('/');assert.equal(await value(),'2027-01-01');assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.acquisitionDay??null`),null);
 await fill('2028-02-29');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.acquisitionDay===29`,'legacy day saved');
 await go('/v2/depreciation');assert.equal(await value(),'2028-02-29');await fill('2029-06-15');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.acquisitionDay===15`,'v2 saved');
 await go('/v2/conditions');assert.equal(await value(),'2029-06-15');await go('/');assert.equal(await value(),'2029-06-15');
 await fill('');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.acquisitionYear===undefined`,'clear date');
 await go('/v2/conditions');assert.ok(await b.evaluate('document.querySelector(".acquisition-date-field").innerText.includes("2030年1月1日")'));await go('/v2/depreciation');assert.equal(await value(),'');assert.ok(await b.evaluate('document.body.innerText.includes("適用する取得・賃貸開始日")'));
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));assert.equal(await b.evaluate('document.querySelector("[data-acquisition-date]").type'),'date');}
 await go('/v2/depreciation?preview=design');assert.equal(await b.evaluate('document.querySelector("[data-acquisition-date]").type'),'date');
 console.log('PASS: year-only January 1 without migration, leap-date old→new→old save, 02/29, clearing, normal/preview and 1440/480');
}finally{b.close();}
