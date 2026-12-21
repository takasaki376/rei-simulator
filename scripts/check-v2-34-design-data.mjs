import fs from 'node:fs';import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),c=await m.load('calculator');
const p=normalizePortfolio(null,c.defaultProperty,2026,c.defaultProjection);p.properties[0].facts.repairUnits={aircon:2,unknown:7};p.properties[0].facts.repairWarranty={enabled:true,amount:1000,period:'month',coverage:[{targetId:'aircon',mode:'limited',limit:50000}]};p.repairTargets=[{id:'aircon',name:'エアコン交換',scope:'all',firstAge:10,interval:10,unitCost:150000.25},{id:'boiler',name:'給湯器交換',scope:'all',firstAge:12,interval:12,unitCost:180000},{id:'exterior',name:'外壁塗装',scope:'apartmentBuilding',firstAge:15,interval:15,unitCost:1800000}];
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.master34Seed){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});sessionStorage.master34Seed='1';}`});
 const go=async preview=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/settings/maintenance-master${preview?'?preview=design':''}`});await b.wait('document.querySelectorAll(".v2-master34 tbody tr").length===3','master');};
 const fill=(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(x=>x.getAttribute('aria-label')===${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)}).value`);
 await go(false);assert.equal(await value('1行目 単価'),'150000.25');
 for(const preview of [false,true]){
  await go(preview);const before=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));assert.equal(await b.evaluate('document.querySelectorAll(".v2-master34 thead th").length'),6);fs.writeFileSync(`tmp/master34-${preview?'design':'normal'}-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));}
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),before);
 }
 await go(false);await fill('1行目 単価','150001.75');await fill('1行目 以後の周期','0');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).repairTargets[0].interval===0`,'auto save');
 for(const scope of ['apartmentBuilding','all']){await b.evaluate(`(()=>{const e=document.querySelector('.v2-master34 tbody select');e.value=${JSON.stringify(scope)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).repairTargets[0].scope===${JSON.stringify(scope)}`,'scope save');}
 await b.evaluate(`document.querySelector('input[aria-label="1行目 メンテ対象名"]').focus()`);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});assert.equal(await b.evaluate('document.activeElement.getAttribute("aria-label")'),'2行目 メンテ対象名');
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent==='＋ メンテ対象を追加').click()`);await b.wait('document.querySelectorAll("tbody tr").length===4','add');await b.evaluate(`document.querySelector('button[aria-label^="4行目"]').click()`);await b.wait('document.querySelectorAll("tbody tr").length===3','delete');
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent==='共通設定を保存').click()`);const saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');assert.equal(saved.repairTargets[0].unitCost,150001.75);assert.equal(saved.repairTargets[0].id,'aircon');assert.deepEqual(saved.properties,JSON.parse(JSON.stringify(p.properties)));
 await go(false);assert.equal(await value('1行目 単価'),'150001.75');assert.equal(await value('1行目 以後の周期'),'0');
 console.log('PASS 34: six-column SVG layout normal/preview, 1440/480, no view writes, decimals/zero cycle, keyboard, add/delete/save/reload, stable target IDs and property units/coverage');
}finally{b.close();}
