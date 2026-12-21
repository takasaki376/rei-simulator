import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
let portfolio=p.normalizePortfolio(null,c.defaultProperty,2026,{...c.defaultProjection,horizon:2,saleAfterMonths:24});
for(let i=1;i<14;i++)portfolio=p.addProperty(portfolio,`property-${i}`,true);
portfolio.properties.forEach((entry,i)=>entry.facts.name=`物件${String(i+1).padStart(2,'0')} スクロール確認`);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('.property-toolbar')`,'page');
 await evaluate(`Array.from(document.querySelectorAll('.property-toolbar button')).find(b=>b.textContent.includes('登録物件一覧')).click()`);await wait(`document.querySelectorAll('.property-list-table tbody tr').length===14`,'list');
 const state=()=>evaluate(`(()=>{const e=document.querySelector('.property-list-scroll'),r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,viewport:innerHeight,height:e.clientHeight,scrollHeight:e.scrollHeight,width:e.clientWidth,scrollWidth:e.scrollWidth,overflowX:getComputedStyle(e).overflowX,header:e.querySelector('thead th').getBoundingClientRect().top,first:e.querySelector('tbody th').getBoundingClientRect().left,left:r.left};})()`);
 const before=await state();assert.equal(before.overflowX,'scroll');assert.ok(before.scrollHeight>before.height);assert.ok(before.scrollWidth>before.width);assert.ok(before.bottom<=before.viewport);
 await evaluate(`(()=>{const list=document.querySelector('.property-list-scroll');list.scrollTop=350;list.scrollLeft=500;})()`);await wait(`document.querySelector('.property-list-scroll').scrollTop===350`,'vertical scroll');
 const moved=await state();assert.ok(Math.abs(moved.header-before.header)<2);assert.ok(Math.abs(moved.first-(moved.left+1))<2);assert.equal(moved.bottom,before.bottom);
 await evaluate(`(()=>{const list=document.querySelector('.property-list-scroll');list.scrollTop=list.scrollHeight;})()`);await wait(`document.querySelector('.property-list-scroll').scrollTop>350`,'last rows');
 assert.ok(await evaluate(`(()=>{const e=document.querySelector('.property-list-scroll'),last=e.querySelector('tbody tr:last-child').getBoundingClientRect();return last.bottom<=e.getBoundingClientRect().bottom&&last.bottom>e.getBoundingClientRect().top;})()`));
 fs.mkdirSync('tmp',{recursive:true});const screenshot=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync('tmp/property-list-scroll.png',Buffer.from(screenshot.data,'base64'));
 await cdp('Emulation.setDeviceMetricsOverride',{width:480,height:900,deviceScaleFactor:1,mobile:false});await evaluate(`document.querySelector('.property-list-scroll').scrollIntoView()`);await wait(`document.querySelector('.property-list-scroll').getBoundingClientRect().bottom<=innerHeight`,'narrow list fit');assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));
 console.log('Property-list scroll checks passed: 14 properties, both axes inside viewport, always-scroll horizontal track, sticky header/name, final row reachable, 480px no page overflow.');
}finally{close();}
