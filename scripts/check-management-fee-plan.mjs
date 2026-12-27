import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
let portfolio=p.addProperty(p.normalizePortfolio(null,{...c.defaultProperty,name:'管理費確認',costs:{management:6000,reserve:7500,other:0},purchaseTerms:{date:'2027-06-16'}},2027),'other',true);portfolio.selectedId=portfolio.properties[0].id;
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'&&!sessionStorage.getItem('management-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});sessionStorage.setItem('management-seed','1');}`});
 const go=async()=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-conditions`});await b.wait('!!document.querySelector("[data-purchase-conditions]")','page');};
 const input=async(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await go();await b.evaluate(`document.querySelector('.management-fee-plan-editor').open=true;[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='期間別の管理費を使う').click()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan?.enabled','enabled');
 assert.equal(await b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='管理費計画 1 開始年月').value`),'2027-06');
 await input('管理費計画 1 月額','6500');
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.innerText.includes('管理費の変更期間を追加')).click()`);
 await input('管理費計画 2 開始年月','2029-09');await input('管理費計画 2 月額','8000');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan?.periods.length===2','second period saved');
 await b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='管理費の上昇リスクを計上する').click()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementIncreaseRiskEnabled===false','switch saved');
 const saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');assert.equal(saved.properties[0].facts.managementFeePlan.periods[0].endMonth,'2029-08');assert.equal(saved.properties[0].facts.managementFeePlan.periods[1].monthlyAmount,8000);assert.equal(saved.properties[1].facts.managementFeePlan,undefined);assert.deepEqual(saved.finance,portfolio.finance);
 await go();await b.evaluate(`document.querySelector('.management-fee-plan-editor').open=true`);assert.equal(await b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='管理費計画 2 月額').value`),'8,000');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.evaluate(`document.querySelector('.management-fee-plan-editor').scrollIntoView({block:'center'})`);assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+width);fs.writeFileSync(`tmp/management-plan-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));}
 console.log('PASS management initial purchase month, period change, automatic previous end, amounts and risk switch saved/reloaded, other property/company preserved, 1440/480');
}finally{b.close();}
