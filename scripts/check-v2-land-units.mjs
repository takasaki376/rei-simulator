import {archiveDirectoryEntries} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','land-units-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const filesAt=dir=>archiveDirectoryEntries(dir).filter(f=>/^(02|29)-土地建物-.*\.svg$/.test(f));const pending=filesAt('ui'),files=pending.length?pending:filesAt('ui/finish');
 const go=async route=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration');await b.evaluate('new Promise(r=>setTimeout(r,60))');};
 const field=label=>`document.querySelector('[data-land-allocation] input[aria-label=${JSON.stringify(label)}]')`;
 const read=label=>b.evaluate(`${field(label)}.value`);
 const change=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('[data-land-allocation] [aria-label=${JSON.stringify(label)}]');if(e.tagName==='SELECT'){e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
 fs.mkdirSync('tmp/v2-land-units',{recursive:true});
 for(const [i,f] of files.entries()){
  await go((f.startsWith('02')?'/v2/conditions':'/v2/depreciation')+'?units='+encodeURIComponent(f));
  for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),f+' overflow '+width);if(width===480)assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.v2-land-editor fieldset .v2-grid')).gridTemplateColumns.split(' ').length`),1);if(width===(f.includes('480')?480:1440)){const height=await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-land-units/${i}.png`,Buffer.from(shot.data,'base64'));}}
  assert.equal(await b.evaluate(`${field('土地の平均単価')}.parentElement.querySelector('em').textContent`),'円／㎡');assert.equal(await b.evaluate(`${field('建物の消費税額（地方消費税を含む）')}.parentElement.querySelector('em').textContent`),'円');
  if(f.includes('分母0')){assert.equal(await read('共有持分（分母）'),'0');assert.equal(await b.evaluate(`${field('共有持分（分母）')}.getAttribute('aria-invalid')`),'true');}
  if(f.includes('分子0'))assert.equal(await read('共有持分（分子）'),'0');
  if(f.includes('1を超える'))assert.ok(await b.evaluate(`document.querySelector('[data-land-allocation]').innerText.includes('共有持分は1以下')`));
  if(f.includes('未登録'))for(const l of ['共有持分（分子）','共有持分（分母）','土地の平均単価','建物の消費税額（地方消費税を含む）'])assert.equal(await read(l),'');
  if(f.includes('小数入力')){assert.equal(await read('共有持分（分子）'),'3.5');assert.equal(await read('共有持分（分母）'),'100.5');assert.equal(await read('土地の平均単価'),'800000.25');assert.equal(await read('建物の消費税額（地方消費税を含む）'),'50000.5');}
  if(f.includes('範囲外'))assert.equal(await read('土地の平均単価'),'9999999999999999');
  if(f.includes('建物消費税額0円'))assert.equal(await read('建物の消費税額（地方消費税を含む）'),'0');
  if(f.includes('平均単価0円'))assert.equal(await read('土地の平均単価'),'0');
  if(f.includes('手入力')){assert.equal(await read('建物割合'),'62.5');assert.equal(await b.evaluate(`${field('建物割合')}.readOnly`),false);}else assert.equal(await b.evaluate(`${field('建物割合')}.readOnly`),true);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'land-units-sentinel');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 for(const route of ['/v2/conditions','/v2/depreciation']){await go(route);await change('建物割合の指定方法','manual');await change('建物割合','47.125');await change('建物割合の指定方法','auto');assert.equal(await read('建物割合'),'—');await change('建物割合の指定方法','manual');assert.equal(await read('建物割合'),'47.125');await change('共有持分（分母）','0');await change('共有持分（分母）','100.5');assert.equal(await b.evaluate(`${field('共有持分（分母）')}.getAttribute('aria-invalid')`),null);await change('建物割合の指定方法','auto');await change('建物の消費税額（地方消費税を含む）','0');assert.ok(await b.evaluate(`document.querySelector('.v2-land-status').textContent.includes('消費税額')`));await change('建物割合の指定方法','auto');await change('建物の消費税額（地方消費税を含む）','');assert.equal(await read('建物の消費税額（地方消費税を含む）'),'');}
 console.log(`PASS: ${files.length} states x 3 widths; split fractional inputs, units, blanks/zero/decimals/raw out-of-range, error correction, readonly results, ratio mode retention, no JS errors or portfolio writes.`);
}finally{b.close();}
