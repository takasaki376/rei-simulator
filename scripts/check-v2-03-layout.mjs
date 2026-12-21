import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProjection}=await m.load('calculator');
const portfolio=normalizePortfolio(null,{...defaultProperty,name:'比較対象01'},2026,defaultProjection),base=structuredClone(portfolio.properties[0]);
portfolio.properties=Array.from({length:18},(_,i)=>({...structuredClone(base),id:'p'+i,facts:{...structuredClone(base.facts),name:'比較対象'+String(i+1).padStart(2,'0')}}));portfolio.selectedPropertyId='p0';
const b=await startBrowserCheck();try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/compare`});await b.wait(`document.querySelectorAll('[data-property-id]').length===18`,'18 rows');
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));assert.ok(await b.evaluate(`(()=>{const t=document.querySelector('.v2-compare-ledger .v2-table-scroll'),y=scrollY;t.scrollTop=100;return t.scrollHeight>t.clientHeight&&t.scrollTop>0&&scrollY===y;})()`));await b.evaluate(`document.querySelector('.v2-table-scroll').scrollTop=0`);const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.mkdirSync('tmp/compare03',{recursive:true});fs.writeFileSync('tmp/compare03/'+width+'.png',Buffer.from(shot.data,'base64'));}
await b.evaluate(`document.querySelector('[data-property-id] input').click()`);await b.wait(`document.querySelector('.v2-selection-bar').innerText.includes('17件')`,'selection count');assert.equal(await b.evaluate(`document.querySelectorAll('.v2-compare03-filters select').length`),3);assert.equal(await b.evaluate(`document.querySelector('thead input').indeterminate`),true);
await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="物件名・駅名"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'比較対象01');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
await b.wait(`document.querySelectorAll('[data-property-id]').length===1`,'filter one');
await b.evaluate(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent==='表示中をすべて選択').click()`);
await b.wait(`document.querySelector('thead input').checked`,'select visible');
await b.evaluate(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent==='表示中の選択を解除').click()`);
await b.wait(`!document.querySelector('thead input').checked`,'clear visible');
await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="物件名・駅名"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
await b.wait(`document.querySelectorAll('[data-property-id]').length===18&&document.querySelector('.v2-selection-bar').innerText.includes('17件')`,'hidden selection retained');
await b.evaluate(`document.querySelector('thead input').click()`);await b.wait(`document.querySelector('.v2-selection-bar').innerText.includes('18件')`,'mixed header selects all');
await b.evaluate(`document.querySelector('thead input').click()`);await b.wait(`document.querySelector('.v2-selection-bar').innerText.includes('0件')`,'header clears');
assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),JSON.stringify(portfolio));console.log('PASS layout, bulk select/clear, mixed header, hidden selection retention and no property writes');}finally{b.close();}
