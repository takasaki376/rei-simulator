import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 fs.mkdirSync('tmp/result-spacing',{recursive:true});
 for(const width of [1690,1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  let reference;
  for(const route of ['timeline','annual','pl','cf','income-details','scenario-settings','sale-basis','monthly','bs','nisa','operating-basis']){
   await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/${route}`});
   await b.wait('!!document.querySelector("[data-connected-page] .v2-property-result-tabs")',route);
   await b.evaluate('document.fonts.ready');
   await b.evaluate('scrollTo(0,0);new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
   const result=await b.evaluate(`(()=>{const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};return {heading:rect('.v2-page-heading h1'),tabs:rect('.v2-property-result-tabs'),nav:rect('.v2-result-tabs'),overflow:document.documentElement.scrollWidth>innerWidth+1}})()`);
   reference??=result;
   // Mobile headings wrap according to title length; compare horizontal bounds and navigation styling there.
   for(const key of ['heading','tabs','nav'])for(const i of (key==='heading'?(width===480?[0]:[0,1,3]):width===480?[0,2]:[0,1,2,3]))assert.ok(Math.abs(result[key][i]-reference[key][i])<1,`${width} ${route} ${key}[${i}]: ${result[key]} vs ${reference[key]}`);
   assert.equal(result.overflow,false,`${width} ${route} overflow`);
   const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/result-spacing/${route}-${width}.png`,Buffer.from(shot.data,'base64'));
  }
 }
 console.log('PASS: 11 result screens at 1690/1440/480; desktop header and two-tier tab bounds match screen 17, mobile horizontal bounds match, no page overflow.');
}finally{b.close()}

