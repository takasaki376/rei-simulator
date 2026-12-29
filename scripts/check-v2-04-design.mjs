import {assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
const screen=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route==='/v2/purchase-plan'),records=[screen,...screen.variants];
assert.equal(records.length,52);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','04-design-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 fs.mkdirSync('tmp/v2-04-design',{recursive:true});
 for(const r of records){
  assertArchiveHash(r.archive,r.sha256);
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${r.previewUrl}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true' && !!document.querySelector('.v2-purchase04')`,'04 design');await b.evaluate('new Promise(r=>setTimeout(r,80))');
  const file=r.archive,width=Number(file.match(/-(\d+)\.svg$/)[1]);
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+file);
  if(file.includes('結果未算出')||file.includes('結果更新中')||file.includes('計算エラー')||file.includes('結果なし')||file.includes('入力不足')||file.includes('入力エラー'))assert.equal(await b.evaluate(`!!document.querySelector('[data-calculation=ready]')`),false,file);
  else assert.ok(await b.evaluate(`!!document.querySelector('[data-calculation=ready]')`),file+' result');
  if(file.includes('累計収支'))assert.equal(await b.evaluate(`!!Array.from(document.querySelectorAll('.v2-check-row')).find(e=>e.textContent.includes('通常年'))`),false);
  if(file.includes('拡大OFF'))assert.equal(await b.evaluate(`document.querySelector('.v2-plan-results input[type=checkbox]')?.checked`),false);
  if(file.includes('全額0円')){assert.match(await b.evaluate(`document.querySelector('.owner-contribution-breakdown').innerText`),/オーナー拠出はありません/);}
  if(file.includes('折りたたみ'))assert.equal(await b.evaluate(`document.querySelectorAll('.v2-purchase04-property[open]').length`),0);
  if(file.includes('３物件'))assert.equal(await b.evaluate(`document.querySelectorAll('.v2-purchase04-property[open]').length`),3);
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'04-design-sentinel');
  if(file.includes('通常・')){const height=await b.evaluate('document.documentElement.scrollHeight'),shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-04-design/preview-${width}.png`,Buffer.from(shot.data,'base64'));}
 }
 console.log('PASS: 52 archived designs; desktop/mobile, computed/zero/unavailable states, accordion, charts, no preview storage writes.');
}finally{b.close();}
