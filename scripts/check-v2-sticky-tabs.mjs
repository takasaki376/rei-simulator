import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio');
const p=normalizePortfolio(undefined);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'&&!sessionStorage.getItem('sticky-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});sessionStorage.setItem('sticky-seed','1');}`});
 const routes=['/v2','/v2/conditions','/v2/assessment','/v2/finance-conditions','/v2/maintenance','/v2/depreciation','/v2/renewal-costs','/v2?preview=design','/v2/conditions?preview=design'];
 let docked=0,secondary=0;
 for(const width of [1440,480])for(const route of routes){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
  const old=await b.evaluate('performance.timeOrigin');
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});
  await b.wait(`performance.timeOrigin!==${old}&&!!document.querySelector('.v2-property-tabs')`,route);
  await b.evaluate('document.fonts.ready');
  const result=await b.evaluate(`(async()=>{const t=document.querySelector('.v2-property-tabs'),s=t.parentElement.querySelector('.v2-scenario,.v2-step-card');const y=t.getBoundingClientRect().top+scrollY;scrollTo(0,y+180);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const rect=t.getBoundingClientRect();const hit=document.elementFromPoint(rect.left+20,rect.top+20);return {position:getComputedStyle(t).position,top:rect.top,height:rect.height,scroll:scrollY,original:y,hit:t.contains(hit),secondary:s?{position:getComputedStyle(s).position,top:s.getBoundingClientRect().top}:null,overflow:document.documentElement.scrollWidth>innerWidth+1};})()`);
  assert.equal(result.position,'sticky',route);assert.equal(result.overflow,false,route+' overflow');
  if(result.scroll>=result.original){assert.ok(Math.abs(result.top)<1,JSON.stringify({width,route,result}));assert.ok(result.hit,route+' hit');docked++;if(result.secondary){assert.equal(result.secondary.position,'sticky');assert.ok(result.secondary.top>=result.height-1,JSON.stringify({route,result}));if(result.scroll>=result.original+150){assert.ok(Math.abs(result.secondary.top-result.height)<1,JSON.stringify({route,result}));secondary++;}}}
  if(route==='/v2/conditions'){fs.mkdirSync('tmp/sticky-tabs',{recursive:true});const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/sticky-tabs/${width}.png`,Buffer.from(shot.data,'base64'));}
 }
 assert.ok(docked>=12);assert.ok(secondary>=6);
 console.log(`PASS sticky tabs: ${routes.length*2} route/width states, ${docked} docked, ${secondary} stacked; 1440/480; no horizontal overflow`);
}finally{b.close();}

