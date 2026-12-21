import fs from 'node:fs';import assert from 'node:assert/strict';import {startBrowserCheck} from './lib/browser-check.mjs';
const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8'));const sources=manifest.screens.filter(s=>['/v2/scenario-settings','/v2/settings'].includes(s.route)).flatMap(s=>[s,...(s.variants??[])].map(a=>({...a,route:s.route,previewUrl:a.previewUrl??s.route}))),b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','schedule-test-sentinel');window.__scheduleErrors=[];window.addEventListener('error',e=>window.__scheduleErrors.push(e.message));`});fs.mkdirSync('tmp/v2-schedules',{recursive:true});
 const go=async url=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${url}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'&&!!document.querySelector('[data-schedule-kind]')`,'schedule page');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');};
 for(const [i,s] of sources.entries()){
  await go(s.previewUrl);const q=new URL(s.previewUrl,'http://a').searchParams;
  if(q.has('preview'))await b.wait(`!!document.querySelector('dialog[open]')`,'preview dialog');
  for(const width of [1440,960,480]){
   await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),s.source+' overflow '+width);
   if(width===480)assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.v2-schedule-editor .v2-grid.two')??document.querySelector('.v2-schedule-state')??document.querySelector('.v2-forecast-page .v2-grid.three')).gridTemplateColumns.split(' ').length`),1);
   if(width===(s.source.includes('480')?480:1440)){const height=q.has('preview')?1000:await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-schedules/${i}.png`,Buffer.from(shot.data,'base64'));}
  }
  if(q.get('schedule')?.endsWith('error')||q.get('state')==='error')assert.ok(await b.evaluate(`!!document.querySelector('.v2-schedule-error')`),'error state '+s.source);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'schedule-test-sentinel');assert.deepEqual(await b.evaluate('window.__scheduleErrors'),[]);
 }
 await go('/v2/scenario-settings?schedule=empty');await b.wait(`document.querySelectorAll('.v2-schedule-period').length===0`,'empty');
 await b.evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('家賃の期間を追加')).click()`);await b.wait(`document.querySelectorAll('[data-schedule-kind=rent] .v2-schedule-period').length===1`,'add');
 await b.evaluate(`document.querySelector('[aria-label="家賃の期間1 指定方法"]').value='amount';document.querySelector('[aria-label="家賃の期間1 指定方法"]').dispatchEvent(new Event('change',{bubbles:true}))`);await b.wait(`!!document.querySelector('[aria-label="２年ごとの月額家賃の上昇額（千円）"]')`,'mode');
 assert.equal(await b.evaluate(`document.querySelector('[aria-label="２年ごとの月額家賃の上昇額（千円）"]').value`),'0');
 await b.evaluate(`document.querySelector('.v2-schedule-period-bottom button').click()`);await b.wait(`!!document.querySelector('dialog[open]')`,'open');await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await b.wait(`!document.querySelector('dialog[open]')`,'escape');
 await b.evaluate(`document.querySelector('.v2-schedule-period-actions button').click()`);await b.wait(`!document.querySelector('.v2-schedule-period')`,'delete');
 await go('/v2/scenario-settings?schedule=rate-multiple');await b.wait(`document.querySelector('[aria-label="金利の期間2 見直し間隔"]')?.value==='18'`,'registered interval');
 await go('/v2/settings?preview=cost');await b.wait(`!!document.querySelector('dialog[open]')`,'cost');await b.cdp('Emulation.setDeviceMetricsOverride',{width:480,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate(`document.querySelector('.v2-schedule-preview-table').scrollWidth>document.querySelector('.v2-schedule-preview-table').clientWidth`));await b.evaluate(`document.querySelector('.v2-schedule-preview-table').scrollLeft=1000`);assert.ok(await b.evaluate(`document.querySelector('.v2-schedule-preview-table').scrollLeft>0`));
 console.log(`PASS: ${sources.length} supplied variants x 3 widths; add/delete, units, registered interval, errors, dialog/Escape, table scroll, storage unchanged.`);
}finally{b.close();}
