import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProfile}=await m.load('calculator');
const p=normalizePortfolio(null,{...defaultProperty,name:'上部配置検証',structure:'other',statutoryLife:20});
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('header-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});sessionStorage.setItem('header-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});fs.mkdirSync('tmp/v2-02-14-check',{recursive:true});
 for(const route of ['/v2/conditions','/v2/assessment']){await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});await b.wait(`!!document.querySelector('[data-connected-page] .v2-page-heading')`,'header');
 const top=await b.evaluate(`(()=>{const heading=document.querySelector('.v2-page-heading');const controls=document.querySelector('.v2-data-toolbar');return {header:heading.getBoundingClientRect().top,title:heading.querySelector('h1').textContent,controlsClosed:controls.closest('details')?.open===false,firstCard:document.querySelector('[data-connected-page] .v2-card')?.innerText};})()`);assert.ok(top.controlsClosed);assert.ok(top.header<220,'header begins at SVG position');
 if(route.includes('conditions')){assert.equal(top.title,'物件の条件を入力');assert.ok(await b.evaluate(`!!document.querySelector('.conditions-layout .v2-preview-green')`));assert.equal(await b.evaluate(`document.querySelector('input[aria-label="法定耐用年数（その他の構造用）"]').value`),'20');}
 else{assert.equal(top.title,'物件評価・書類');assert.match(top.firstCard,/選択中の物件/);assert.match(top.firstCard,/上部配置検証/);assert.equal(await b.evaluate(`document.querySelectorAll('[data-connected-page] [data-assessment-section] select[aria-label]').length>9`),true);}
 for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+route+'/'+width);const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/v2-02-14-check/${route.split('/').at(-1)}-${width}.png`,Buffer.from(shot.data,'base64'));}
 assert.deepEqual(await b.evaluate('window.__errors'),[]);assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),JSON.stringify(p));
 }
 console.log('PASS 02/14 SVG headers, no top property selector/reload, 02 summary/other structure, 14 property card, 3 widths, no writes');
}finally{b.close();}
