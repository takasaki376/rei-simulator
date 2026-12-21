import assert from 'node:assert/strict';import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio'),results=await modules.load('v2PropertyResults');
const settings={...c.defaultProjection,startYear:2026,horizon:3,saleAfterMonths:30};
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'SVG比較物件',rent:98000,costs:{management:6000,reserve:7500,other:0,tax:2000,insurance:1000}},2026,settings);
portfolio.properties[0].forecasts={optimistic:settings,pessimistic:settings};portfolio.properties[0].selectedForecast='optimistic';
const snapshot=results.calculateV2PropertyResults({portfolio,profile:c.defaultProfile,projection:settings},false).result;assert.ok(snapshot);
const yen=v=>(Math.round(v)||0).toLocaleString('ja-JP')+'円';
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'&&!sessionStorage.getItem('metric-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});sessionStorage.setItem('metric-seed','1');}`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2`});await b.wait('!!document.querySelector("[data-monthly-available]")','monthly metric');await b.evaluate('document.fonts.ready');
 const before=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
 assert.equal(await b.evaluate('document.querySelector("[data-monthly-available-value]").textContent'),(snapshot.flow.available>0?'+':'')+yen(snapshot.flow.available));
 const expected={confirmed:yen(snapshot.money.confirmed),reserved:yen(snapshot.money.confirmed+snapshot.money.internal),forecast:yen(snapshot.money.confirmed+snapshot.money.internal+snapshot.money.simulation)};
 for(const [key,value]of Object.entries(expected))assert.ok(await b.evaluate(`document.querySelector('[data-monthly-step="${key}"]').textContent.endsWith(${JSON.stringify(value)})`));
 fs.mkdirSync('tmp/monthly-metric',{recursive:true});
 for(const width of [1440,480,360]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  const geometry=await b.evaluate(`(()=>{const card=document.querySelector('[data-monthly-available]'),guide=card.querySelector('small'),r=card.getBoundingClientRect();return {pageOverflow:document.documentElement.scrollWidth>innerWidth+1,cardOverflow:card.scrollWidth>card.clientWidth+1,display:getComputedStyle(guide.firstElementChild).display,font:getComputedStyle(guide).fontSize,height:r.height,x:r.x,y:r.y,width:r.width};})()`);
  assert.equal(geometry.pageOverflow,false,'page '+width);assert.equal(geometry.cardOverflow,false,'card '+width);assert.equal(geometry.display,'inline');assert.equal(geometry.font,'11px');
  await b.evaluate('document.querySelector("[data-monthly-available]").scrollIntoView({block:"center"})');
  fs.writeFileSync(`tmp/monthly-metric/${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
  console.log(width,JSON.stringify(geometry));
 }
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),before);
 console.log('PASS 01 metric matches snapshot, compact inline guide at 1440/480/360, no overflow or saved-data mutation.');
}finally{b.close();}
