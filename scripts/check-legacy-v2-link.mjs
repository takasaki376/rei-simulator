import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/`});
 await b.wait('!!document.querySelector(".property-v2-link")','legacy link');
 assert.deepEqual(await b.evaluate(`(()=>{const a=document.querySelector('.property-v2-link');return [a.getAttribute('href'),a.target,a.rel,a.closest('.section-title').querySelector('h2').textContent];})()`),['/v2/conditions','_blank','noopener noreferrer','物件の基本情報']);
 // Edit and open in the same turn, before the 350ms debounced save.
 await b.evaluate(`(()=>{const e=document.querySelector('.property-name input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'別タブ比較テスト');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await b.evaluate(`document.querySelector('.property-v2-link').click()`);
 assert.equal(await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));return p.properties.find(x=>x.id===p.selectedId).facts.name;})()`),'別タブ比較テスト');
 const targets=(await b.cdp('Target.getTargets')).targetInfos;assert.ok(targets.some(x=>x.url.endsWith('/v2/conditions')));assert.equal(await b.evaluate('location.pathname'),'/');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate(`(()=>{const r=document.querySelector('.property-v2-link').getBoundingClientRect();return r.width>0&&r.right<=innerWidth;})()`));}
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/conditions`});await b.wait(`document.querySelector('[data-saved-path="facts.name"]')?.value==='別タブ比較テスト'`,'same saved property');
 console.log('PASS: new-tab link, legacy page retained, immediate edit flushed, same property in v2, 1440/480 layout');
}finally{b.close();}
