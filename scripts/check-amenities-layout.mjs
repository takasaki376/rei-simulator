import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),{defaultProperty}=await modules.load('calculator'),{normalizePortfolio}=await modules.load('portfolio'),{amenityItems,assessmentChecks}=await modules.load('propertyAssessment');
const portfolio=normalizePortfolio(null,{...defaultProperty,assessment:{amenities:{[amenityItems[0][0]]:'some'},checks:{[assessmentChecks[0].id]:{status:'good',note:'既存の確認資料'}},notes:'既存の購入判断メモ'}});
const before=portfolio.properties[0].facts.assessment;
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('.property-amenities')`,'amenities');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
 await cdp('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});
 const bounds=await evaluate(`Object.fromEntries(['.property-card','.expenses-card','.property-tax-facts','.property-amenities'].map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return [selector,{left:r.left,top:r.top,bottom:r.bottom,width:r.width}]}))`);
 assert.equal(bounds['.property-tax-facts'].left,bounds['.property-card'].left);assert.equal(bounds['.property-amenities'].left,bounds['.expenses-card'].left);assert.ok(bounds['.property-amenities'].left>bounds['.property-tax-facts'].left);assert.ok(Math.abs(bounds['.property-amenities'].top-bounds['.expenses-card'].bottom-24)<1);
 assert.equal(await evaluate(`document.querySelectorAll('.property-amenities select').length`),amenityItems.length);assert.equal(await evaluate(`Array.from(document.querySelectorAll('.property-assessment summary')).some(e=>e.textContent.includes('賃貸検索'))`),false);
 assert.equal(await evaluate(`document.querySelector('.property-amenities select').value`),'some');const score=await evaluate(`document.querySelector('.property-assessment .assessment-badge').textContent`);
 await evaluate(`(()=>{const e=document.querySelector('.property-amenities select');e.value='yes';e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.assessment.amenities[${JSON.stringify(amenityItems[0][0])}]==='yes'`,'saved amenity');assert.equal(await evaluate(`document.querySelector('.property-assessment .assessment-badge').textContent`),score);
 const saved=await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.assessment`);assert.deepEqual(saved.checks,before.checks);assert.equal(saved.notes,before.notes);
 for(const width of [900,520,390]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));const tops=await evaluate(`['.property-card','.expenses-card','.property-tax-facts','.property-amenities','.property-assessment'].map(selector=>document.querySelector(selector).getBoundingClientRect().top)`);assert.ok(tops.every((top,i)=>i===0||top>tops[i-1]),'single-column order '+width);}
 await cdp('Page.reload');await wait(`document.querySelector('.property-amenities select')?.value==='yes'`,'reloaded values');
 console.log('Amenity layout passed: under operating expenses in independent right column, single-column order at narrow widths, saved amenities and unchanged assessment score/checks/notes.');
}finally{close();}
