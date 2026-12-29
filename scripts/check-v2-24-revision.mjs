import {assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const route='/v2/scenario-settings',screen=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route===route),incoming=fs.readdirSync('ui').filter(f=>f.startsWith('24-')&&f.endsWith('.svg')),records=incoming.length?incoming.map(file=>({archive:'ui/'+file,previewUrl:route+'?state='+encodeURIComponent(file)})):[screen,...screen.variants];
assert.equal(records.length,48);
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('24-seed')){localStorage.setItem('rei-portfolio-v2','24-design-sentinel');sessionStorage.setItem('24-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async url=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${url}`});await b.wait(`!!document.querySelector('.v2-scenario24')&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'screen24');await b.evaluate('new Promise(r=>setTimeout(r,80))');};
 fs.mkdirSync('tmp/v2-24-check',{recursive:true});
 for(const r of records){if(r.sha256)assertArchiveHash(r.archive,r.sha256);const file=r.archive.split('/').at(-1),width=file.includes('480')?480:file.includes('850')?850:1440;await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await go(r.previewUrl);assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+file);assert.equal(await b.evaluate(`document.querySelector('input[aria-label="売却年月（月末）"]').type`),'month');assert.equal(await b.evaluate(`document.querySelector('input[aria-label="登録月額家賃"]').readOnly`),true);assert.ok(!(await b.evaluate('document.body.innerText')).includes('保存して切替'));assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'24-design-sentinel');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 if(file.includes('自動保存・通常')){const height=await b.evaluate('document.documentElement.scrollHeight'),s=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-24-check/normal-${width}.png`,Buffer.from(s.data,'base64'));}
 }
 const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await m.load('calculator');const projection={...defaultProjection,startYear:2026,horizon:10,saleAfterMonths:81,saleCosts:80},p=normalizePortfolio(null,{...defaultProperty,name:'24実物件'},2026,projection);
 await b.evaluate(`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});`);await go(route);
 assert.equal(await b.evaluate(`document.querySelector('input[aria-label="売却年月（月末）"]').value`),'2032-09');
 const change=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="${label}"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'${value}');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await change('売却諸費用','0');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].projection.saleCosts===0`,'zero sale costs saved');
 await change('売却年月（月末）','2033-06');await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].projection.saleAfterMonths===90`,'absolute date saved');
 await change('売却年月（月末）','2040-01');await b.evaluate('new Promise(r=>setTimeout(r,450))');assert.equal(JSON.parse(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`)).properties[0].projection.saleAfterMonths,90);assert.match(await b.evaluate('document.body.innerText'),/試算期間内/);
 assert.deepEqual(await b.evaluate('window.__errors'),[]);console.log('PASS screen24 48 states, 1440/850/480, readonly references, auto-save UI, saved sale date/zero costs and invalid date blocked');
}finally{b.close();}
