import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await m.load('calculator');
const projection={...defaultProjection,horizon:5,startYear:2026,saleAfterMonths:48},portfolio=normalizePortfolio(null,{...defaultProperty,name:'01表示検証物件',rent:107500,acquisitionYear:2027},2026,projection);portfolio.finance.vacancy=1.5;
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2`});await b.wait(`document.body?.innerText?.includes('105,887円')`,'actual income');
 await b.evaluate(`document.querySelector('.v2-results01-tax-details summary').click()`);
 const text=await b.evaluate('document.body.innerText');assert.match(text,/2027年分/);assert.match(text,/2028年分/);assert.match(text,/売却手取りの内訳/);
 await b.evaluate(`document.querySelector('.v2-results01-tax-details summary').click()`);
 fs.mkdirSync('tmp/v2-01-check',{recursive:true});
 for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+width);if(width===1440){const geometry=await b.evaluate(`(()=>{const r=s=>Array.from(document.querySelectorAll(s)).map(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width};});return {metrics:r('.v2-results01 .v2-metrics>.v2-metric'),details:r('.v2-results01 .result-details>.v2-card'),sale:r('.v2-results01 .v2-sale-cards>.v2-card'),green:!!document.querySelector('.v2-results01 .v2-metrics>.green'),yields:document.querySelectorAll('.v2-results01 .v2-yields>span').length,toolbar:document.querySelector('.v2-data-toolbar')?.closest('details')?.open};})()`);assert.ok(geometry.green);assert.equal(geometry.yields,4);assert.equal(geometry.metrics.length,3);assert.ok(geometry.metrics.every(r=>r.y===geometry.metrics[0].y));assert.ok(geometry.details.every(r=>r.y===geometry.details[0].y));assert.ok(geometry.sale.every(r=>r.y===geometry.sale[0].y));assert.equal(geometry.toolbar,false);}const height=await b.evaluate('document.documentElement.scrollHeight'),shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync('tmp/v2-01-check/restored-'+width+'.png',Buffer.from(shot.data,'base64'));}
 assert.equal(await b.evaluate(`document.querySelectorAll('.v2-results01-integrated polyline[data-series]').length`),3);assert.ok(await b.evaluate(`!!document.querySelector('.v2-results01-integrated rect[data-series="cumulative-cf"]')`));
 await b.evaluate(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent==='悲観').click()`);await b.wait(`Array.from(document.querySelectorAll('button')).some(e=>e.textContent==='悲観'&&e.getAttribute('aria-pressed')==='true')`,'scenario');
 // Client-side navigation retains the provider's cleared validation entries.
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/conditions`});await b.wait(`!!document.querySelector('input[data-saved-path]')`,'conditions');
 await b.evaluate('new Promise(r=>setTimeout(r,200))');
 await b.evaluate(`Array.from(document.querySelectorAll('a')).find(e=>e.textContent.trim()==='シミュレーション結果').click()`);
 await b.wait(`document.body?.innerText?.includes('105,887円')`,'result after condition-tab navigation');
 assert.ok(!(await b.evaluate('document.body.innerText')).includes('入力エラーがあります。'));
 assert.deepEqual(await b.evaluate('window.__errors'),[]);console.log('PASS screen01 actual rounded income, two acquisition years, scenario, graph and three widths');
}finally{b.close();}



