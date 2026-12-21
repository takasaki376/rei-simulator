import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const screen=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route==='/v2/tax-effects');
const files=[screen,...screen.variants].map(s=>s.archive.split('/').at(-1));
assert.equal(files.length,28);
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','27-design-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 fs.mkdirSync('tmp/v2-27-check',{recursive:true});
 for(const file of files){const width=file.includes('480')?480:1440;await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/tax-effects?state=${encodeURIComponent(file)}`});await b.wait(`!!document.querySelector('.v2-tax27')&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'27');await b.evaluate('new Promise(r=>setTimeout(r,80))');
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+file);
 assert.equal(await b.evaluate(`document.querySelectorAll('.v2-tax27 input').length`),0);
 assert.match(await b.evaluate('document.body.innerText'),/土地利息の損益通算調整/);
 if(file.includes('未算出')||file.includes('更新中')||file.includes('取得エラー'))assert.ok(!(await b.evaluate(`document.querySelector('.v2-tax27').innerText`)).includes('60,840'));
 if(file.includes('通常')){const height=await b.evaluate('document.documentElement.scrollHeight'),s=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-27-check/normal-${width}.png`,Buffer.from(s.data,'base64'));await b.evaluate(`document.querySelector('.v2-tax27 details summary').click()`);assert.equal(await b.evaluate(`document.querySelector('.v2-tax27 details').open`),true);}
 assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'27-design-sentinel');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 console.log('PASS screen27 28 design states, read-only, error/zero separation, disclosure, 1440/480 and no storage writes');
}finally{b.close();}
