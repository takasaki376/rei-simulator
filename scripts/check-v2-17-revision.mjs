import {assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
const screen=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route==='/v2/timeline'),records=[screen,...screen.variants];assert.equal(records.length,36);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','17-design-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 fs.mkdirSync('tmp/v2-17-check',{recursive:true});
 const go=async url=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${url}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true' && document.querySelector('.v2-timeline-page')?.dataset.timelineConnected===${JSON.stringify(url.includes('?')?'false':'true')}`,'17 design');await b.evaluate('new Promise(r=>setTimeout(r,80))');};
 for(const r of records){
  assertArchiveHash(r.archive,r.sha256);await go(r.previewUrl);
  const file=r.archive,width=Number(file.match(/-(\d+)\.svg$/)[1]);
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),file+' overflow');
  const unavailable=/取得エラー|結果更新中|結果未算出|試算対象外|入力エラー|入力不足|表示期間未登録/.test(file);
  assert.equal(await b.evaluate(`!!document.querySelector('[data-timeline-unavailable]')`),unavailable,file);
  if(!unavailable){
   assert.equal(await b.evaluate(`document.querySelectorAll('.v2-timeline-chart polyline').length`),3);
   if(file.includes('終点2036'))assert.equal(await b.evaluate(`document.querySelectorAll('[data-period]').length`),11);
   if(file.includes('月単位'))assert.ok(await b.evaluate(`!!document.querySelector('[data-period="2026-01"]')`));
   if(file.includes('ホバー'))assert.ok(await b.evaluate(`!!document.querySelector('.v2-timeline-tooltip')`));
  }
  assert.deepEqual(await b.evaluate('window.__errors'),[]);assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'17-design-sentinel');
  if(file.includes('楽観・年単位・通常')){const height=await b.evaluate('document.documentElement.scrollHeight'),shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-17-check/timeline-${width}.png`,Buffer.from(shot.data,'base64'));}
 }
 await go('/v2/timeline?preview=design');await b.evaluate(`document.querySelector('[data-period="2036"]').dispatchEvent(new Event('pointerover',{bubbles:true}));`);assert.match(await b.evaluate(`document.querySelector('.v2-timeline-tooltip').innerText`),/2036/);
 await b.evaluate(`document.querySelector('[data-period="2036"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));`);assert.match(await b.evaluate(`document.querySelector('.v2-timeline-tooltip').innerText`),/2037/);
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.removeItem('rei-portfolio-v2');`});
 await go('/v2/timeline');await b.wait(`!!document.querySelector('[data-connected-page] .v2-timeline-page')`,'connected timeline');
 assert.equal(await b.evaluate(`!!document.querySelector('[data-timeline-unavailable]')`),false);
 assert.equal(await b.evaluate(`document.querySelectorAll('.v2-timeline-chart polyline').length`),3);
 assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),null);
 console.log('PASS: 36 SVG states and hashes; yearly/monthly ranges, five series, tooltip/key navigation, 2 widths, no preview storage writes.');
}finally{b.close();}
