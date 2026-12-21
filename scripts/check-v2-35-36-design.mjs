import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 for(const preview of [false,true])for(const [id,route,titles] of [['35','cashflow',['収支と売却条件','累計CFとの照合']],['36','financing',['融資条件と評価','設備・入居条件の確認']]]){
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/compare/${route}${preview?'?preview=design':''}`});await b.wait('!!document.querySelector(".v2-comparison-detail table")','tables');
  assert.deepEqual(await b.evaluate('[...document.querySelectorAll(".v2-comparison-detail .v2-card h2")].map(x=>x.textContent)'),titles);
  assert.equal(await b.evaluate('document.querySelectorAll(".v2-comparison-detail table").length'),2);
  assert.equal(await b.evaluate('document.querySelector(".v2-comparison-detail nav [aria-current=page]").textContent'),id==='35'?'収支・売却':'融資・評価');
  const saved=await b.evaluate('JSON.stringify({...localStorage})');
  for(const width of [1440,480]){
   await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1600,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
   assert.equal(await b.evaluate('Math.round(document.querySelector(".v2-comparison-detail th").getBoundingClientRect().height)'),60);
   fs.writeFileSync(`tmp/compare-${id}-${preview?'design':'normal'}-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }
  assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),saved);
 }
 console.log('PASS: 35/36 two SVG tables, active navigation, fixed table geometry, normal/preview, 1440/480, no data writes');
}finally{b.close();}
