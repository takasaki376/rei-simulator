import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 const states=['normal','purchase','sale','tax','deficit','maintenance'];
 fs.mkdirSync('tmp/v2-statements',{recursive:true});
 for(const route of ['bs','pl','cf','purchase-plan/statements'])for(const state of states){
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/${route}?state=${state}`});
  await b.wait(`document.querySelector('[data-statement-state]')?.dataset.statementState==='${state}'&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'state hydration');
  await b.evaluate('document.fonts.ready');
  assert.equal(await b.evaluate(`document.querySelectorAll('.v2-statement-states button').length`),6);
  assert.equal(await b.evaluate(`document.querySelectorAll('.v2-financial-page input[type=number]').length`),0);
  for(const width of [1440,960,480]){
   await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),`${route} ${state} overflow ${width}`);
   if(width===1440){const height=await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-statements/${route.replaceAll('/','-')}-${state}.png`,Buffer.from(shot.data,'base64'));}
  }
  if(route==='cf')assert.ok(await b.evaluate(`document.querySelector('[data-amount="unavailable"]')?.textContent.includes('算定不可')`));
  if(route==='bs'&&state==='deficit')assert.ok(await b.evaluate(`document.querySelector('.v2-statement-balances').textContent.includes('−500,000')`));
  if(route==='pl')assert.ok(await b.evaluate(`document.querySelector('.v2-financial-page').textContent.includes('不動産取得税（初年度の必要経費）')`));
 }
 await b.evaluate(`document.querySelectorAll('.v2-statement-states button')[1].click()`);await b.wait(`document.querySelector('[data-statement-state]').dataset.statementState==='purchase'`,'state tab');
 await b.evaluate(`document.querySelector('input[name=statement-view][type=radio]').nextElementSibling`);
 await b.evaluate(`document.querySelectorAll('input[name=statement-view]')[1].click()`);
 assert.equal(await b.evaluate(`document.querySelector('.v2-statement-summary')===null`),true);
 await b.evaluate(`document.querySelectorAll('.v2-statement-property > summary')[1].click()`);
 await b.wait(`document.querySelectorAll('.v2-statement-property')[1].textContent.includes('算定不可')`,'second property expanded');
 await b.evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.startsWith('0円の項目を表示')).click()`);
 await b.wait(`Array.from(document.querySelectorAll('tr[data-amount]')).every(r=>r.dataset.amount!=='0'||r.classList.contains('total')||r.classList.contains('subtotal'))`,'zero detail filter');
 console.log('PASS: 24 financial states x 3 widths; readonly amounts, unknown and negative values, state switch and property accordion.');
}finally{b.close();}


