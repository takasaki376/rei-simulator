import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 const go=async path=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/${path}`});await b.wait('!!document.querySelector("[data-connected-page]")','connected');};
 const input=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('input[aria-label=${JSON.stringify(label)}]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const click=async text=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===${JSON.stringify(text)});if(!e)throw Error('button missing');e.click();})()`);
 const select=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('select[aria-label=${JSON.stringify(label)}]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await go('settings');await click('路線・駅');
 await input('追加する路線名','試験A線');await click('路線を追加');await input('追加する駅名','一駅');await click('駅を追加');assert.equal(await b.evaluate('document.activeElement?.getAttribute("aria-label")'),'追加する駅名');
 await input('追加する駅名','二駅');
 const enter=async extra=>b.evaluate("document.querySelector('input[aria-label=\"追加する駅名\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,"+(extra??"")+"}))");
 await enter('isComposing:true');
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-railway-settings table")[1].querySelectorAll("tbody tr").length'),1);
 await enter('keyCode:229');
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-railway-settings table")[1].querySelectorAll("tbody tr").length'),1);
 await enter();
 assert.equal(await b.evaluate('document.activeElement?.getAttribute("aria-label")'),'追加する駅名');
 assert.equal(await b.evaluate('document.activeElement.value'),'');
 await enter();
 await input('追加する駅名','   ');await enter();
 await input('追加する駅名','二駅');await enter();
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-railway-settings table")[1].querySelectorAll("tbody tr").length'),2);
 await b.evaluate('document.querySelector("button[aria-label=二駅を上へ]").click()');
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')||'{}').railwayCatalog?.[0]?.stations[0]?.name==='二駅'`,'saved order');
 await go('conditions');await select('路線 任意','試験A線');await select('駅名 任意','二駅');
 assert.deepEqual(await b.evaluate(`[...[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')==='駅名 任意').options].map(x=>x.value)`),['','二駅','一駅','__custom']);
 await select('駅名 任意','__custom');await input('駅名を入力','三駅');await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(x=>x.getAttribute('aria-label')==='駅名を入力');e.focus();e.blur();})()`);
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')||'{}').railwayCatalog?.[0]?.stations.some(x=>x.name==='三駅')`,'manual station persisted');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-basic-monthly-costs")).gridTemplateColumns.split(" ").length'),width===1440?3:1);assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));}
 await go('conditions');assert.equal(await b.evaluate(`[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')==='路線 任意').value`),'試験A線');
 await go('settings');await click('路線・駅');await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await input('路線名 試験A線','改称A線');await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(x=>x.getAttribute('aria-label')==='路線名 試験A線');e.focus();e.blur();})()`);
 await b.wait(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2')||'{}');return p.railwayCatalog?.[0]?.name==='改称A線'&&p.properties[0].facts.railwayLine==='改称A線';})()`,'rename and property reference saved');
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:480,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 fs.writeFileSync('tmp/railway-settings.png',Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
 // Removal keeps the property snapshot, while dropdown options disappear.
 await b.evaluate('window.confirm=()=>true');await click('駅を削除');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')||'{}').railwayCatalog?.[0]?.stations.length===2`,'delete persisted');
 console.log('PASS: route-filtered dropdown, manual registration, saved order/reload, deletion, three/one-column fees at 1440/480');
}finally{b.close();}



