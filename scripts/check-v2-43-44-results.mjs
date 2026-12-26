import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),{normalizePortfolio}=await modules.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await modules.load('calculator'),{calculateV2PurchaseResults}=await modules.load('v2PurchaseResults');
const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144},p=normalizePortfolio(null,{...defaultProperty,name:'04実物件A',acquisitionYear:2027,constructionYear:2017,constructionMonth:3,price:2400,rent:100000},2026,projection);
p.finance.yearsMode='manual';
p.properties.push({...structuredClone(p.properties[0]),id:'second',facts:{...structuredClone(p.properties[0].facts),name:'04実物件B'}});
const plan={forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2035,month:9}},{propertyId:'second',year:2028,month:4,initialCash:500000,saleDate:{year:2038,month:4}}],prepayments:[{id:'owner-payment',targetPropertyId:p.properties[0].id,funding:'owner',year:2030,month:6,amount:1000000}]};
p.purchasePlans=[{id:'plan',name:'実計画04',plan}];p.selectedPurchasePlanId='plan';p.purchasePlan=plan;
const data={portfolio:p,profile:defaultProfile,projection},expected=calculateV2PurchaseResults(data,plan);assert(expected.result,expected.error);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('fixture')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('fixture','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async(route,id)=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});await b.wait(`!!document.querySelector('[data-plan-results="${id}"]')`,'result '+id);};
 const select=async(label,value)=>b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="${label}"]');s.value='${value}';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const money=n=>Math.round(n).toLocaleString('ja-JP')+'円';
 await go('/v2/purchase-plan/repayment-comparison','43');await select('表示年',2030);
 const row=expected.result.rows.find(r=>r.calendarYear===2030),without=expected.result.withoutPrepayment.find(r=>r.calendarYear===2030);
 const metrics=await b.evaluate(`Array.from(document.querySelectorAll('[data-plan-results="43"] .v2-compare43-metrics .v2-metric strong')).map(e=>e.textContent)`);const delta=row.balance-without.balance,rounded=Math.round(Math.abs(delta)/1000)/10;assert.equal(metrics[0],(delta<0&&rounded>0?'−':delta>0&&rounded>0?'+':'')+rounded.toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'万円');
 assert.equal(await b.evaluate(`document.querySelectorAll('[data-plan-results="43"] [data-balance-case]').length`),2);assert.equal(await b.evaluate(`document.querySelectorAll('[data-plan-results="43"] .v2-compare43-table tbody tr').length`),5);const heights=await b.evaluate(`Array.from(document.querySelectorAll('[data-balance-case] i')).map(e=>parseFloat(e.style.height))`);assert.ok(Math.abs(heights[1]-row.balance/Math.max(1,row.balance,without.balance)*150)<.001);assert.equal(await b.evaluate(`document.querySelectorAll('[data-plan-results="43"] [data-series]').length`),0);
 for(const [route,id] of [['/v2/purchase-plan/repayment-comparison','43'],['/v2/purchase-plan/statements','44']]){await go(route,id);if(id==='43')await select('表示年',2030);for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+id+'/'+width);if(id==='43'&&width!==960){const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.mkdirSync('tmp/compare43',{recursive:true});fs.writeFileSync(`tmp/compare43/${width}.png`,Buffer.from(shot.data,'base64'));}}}
 await select('表示年',2030);await select('表示区分','PL');
 const labels=await b.evaluate(`Array.from(document.querySelectorAll('[data-plan-results="44"] [data-statement-property] tbody tr')).map(r=>r.dataset.category)`);assert.ok(labels.length);assert.ok(labels.every(t=>t==='PL'));
 await select('表示区分','CF');await select('表示年',2027);assert.match(await b.evaluate(`document.querySelector('[data-plan-results="44"]').innerText`),/購入時の初期自己負担/);
 assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),JSON.stringify(p));
 assert.deepEqual(await b.evaluate('window.__errors'),[]);
 console.log('PASS 43 calculated prepayment difference/graphs; 44 year and BS/PL/CF filters; 3 widths; no storage writes');
}finally{b.close();}

