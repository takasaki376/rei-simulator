import assert from 'node:assert/strict';import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio'),portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'修繕計画テスト',costs:{...c.defaultProperty.costs,reserve:5000}}),b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.reservePlanSeed){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});sessionStorage.reservePlanSeed='1';}`});
 const go=async path=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${path}`});await b.wait('!!document.querySelector(".reserve-contribution-editor")','editor');};
 const fill=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('.reserve-contribution-editor input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 const add=()=>b.evaluate(`[...document.querySelectorAll('.reserve-contribution-editor button')].find(b=>b.textContent.includes('期間を追加')).click()`);
 await go('/');assert.equal(await b.evaluate('document.querySelector(".reserve-contribution-editor").open'),false);await b.evaluate('document.querySelector(".reserve-contribution-editor summary").click();document.querySelector(".reserve-contribution-toggle input").click()');
 await add();for(const [label,v] of [['開始年','2026'],['終了年','2030'],['月額','10000']])await fill('修繕積立金計画 1 '+label,v);
 await add();for(const [label,v] of [['開始年','2031'],['月額','20000']])await fill('修繕積立金計画 2 '+label,v);
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.reserveContributionPlan?.periods.length===2`,'legacy save');
 assert.equal(await b.evaluate('document.querySelector("#reserve").value'),'5000');
 await fill('修繕積立金計画 2 開始年','2029');assert.ok(await b.evaluate('document.querySelector(".reserve-contribution-editor [role=alert]").textContent.includes("重な")'));
 assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.reserveContributionPlan.periods[1].startYear`),2031);await fill('修繕積立金計画 2 開始年','2031');
 await go('/v2/conditions');assert.equal(await b.evaluate('document.querySelector(".reserve-contribution-editor").open'),false);await b.evaluate('document.querySelector(".reserve-contribution-editor summary").click()');
 assert.equal(await b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='修繕積立金計画 2 月額').value`),'20000');
 await b.evaluate('document.querySelector(".reserve-contribution-toggle input").click()');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.reserveContributionPlan.enabled===false`,'disable save');
 assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.reserveContributionPlan.periods.length`),2);await b.evaluate('document.querySelector(".reserve-contribution-toggle input").click()');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await b.evaluate('document.querySelector(".reserve-contribution-editor").scrollIntoView()');assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));fs.writeFileSync(`tmp/reserve-plan-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));}
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.reserveContributionPlan.enabled===true`,'enable persisted');await go('/');await b.evaluate('document.querySelector(".reserve-contribution-editor summary").click()');assert.equal(await b.evaluate('document.querySelector(".reserve-contribution-toggle input").checked'),true);
 console.log('PASS: collapsed legacy/v2 editor, two calendar periods, invalid overlap rejected, shared save/reload, flat amount retained, disable retains plan, 1440/480');
}finally{b.close();}
