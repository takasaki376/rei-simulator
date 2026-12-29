import fs from 'node:fs';
import {skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
import path from 'node:path';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const phase=process.argv[2]??'before',folder=`tmp/v2-reload-audit/${phase}`;fs.mkdirSync(folder,{recursive:true});
const screens=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens;
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProfile,defaultProjection}=await m.load('calculator');
const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:120},p=normalizePortfolio(null,{...defaultProperty,name:'レイアウト比較物件',rent:107500,nearestStation:'比較駅',constructionYear:2017,constructionMonth:3},2026,projection),plan={forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2027,month:6,initialCash:300000,saleDate:{year:2035,month:9}}],prepayments:[]};p.purchasePlans=[{id:'audit-plan',name:'レイアウト比較プラン',plan}];p.selectedPurchasePlanId='audit-plan';p.purchasePlan=plan;
const b=await startBrowserCheck(),results=[];try{
 await b.cdp('Page.enable');await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`try{if(!sessionStorage.getItem('audit-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('audit-seed','1');}}catch{}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 for(const [i,s]of screens.entries()){
  if(skipMissingExternalSvg(s.archive))continue;
  const base=String(i+1).padStart(2,'0');await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${s.route}`});await b.wait(`!!document.querySelector('[data-connected-page]')&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'page '+s.route);await b.evaluate('new Promise(r=>setTimeout(r,60))');
  const info=await b.evaluate(`(()=>{const heading=document.querySelector('main h1'),h=heading?.getBoundingClientRect();const visible=e=>!e.closest('details:not([open])')&&e.getBoundingClientRect().width>0;const buttons=Array.from(document.querySelectorAll('main button')).filter(e=>/再読込|再読み込/.test(e.textContent)&&visible(e));return {title:heading?.textContent??'',headingY:h?.y??null,topGenericToolbar:Array.from(document.querySelectorAll('main .v2-data-toolbar')).some(e=>visible(e)&&(!h||e.getBoundingClientRect().top<h.top)),reloads:buttons.map(e=>({text:e.textContent,y:e.getBoundingClientRect().y})),placeholder:document.querySelector('main')?.innerText.includes('保存済みの物件情報'),errors:window.__errors};})()`);
  const actual=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${folder}/${base}-actual.png`,Buffer.from(actual.data,'base64'));
  const svg=fs.readFileSync(s.archive),hash=crypto.createHash('sha256').update(svg).digest('hex');if(hash!==s.sha256)throw Error('SVG changed '+s.archive);
  await b.cdp('Page.navigate',{url:'about:blank'});await b.wait('!!document.body','blank');await b.evaluate(`document.body.style.margin='0';document.body.innerHTML='<img src="data:image/svg+xml;base64,${svg.toString('base64')}" width="1440"/>';new Promise(r=>{const i=document.querySelector('img');i.onload=r;if(i.complete)r();})`);
  const source=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${folder}/${base}-svg.png`,Buffer.from(source.data,'base64'));
  results.push({route:s.route,source:s.archive,sha256:hash,...info,actualImage:`${folder}/${base}-actual.png`,svgImage:`${folder}/${base}-svg.png`});
 }
 fs.writeFileSync(`${folder}/audit.json`,JSON.stringify(results,null,2)+'\n');
 for(let i=0;i<results.length;i+=8){const batch=results.slice(i,i+8),html=batch.map(r=>`<section><h3>${r.route}</h3><div style="display:flex">${[r.svgImage,r.actualImage].map((f,j)=>`<div><b>${j?'React':'SVG'}</b><img style="display:block;width:430px;height:auto" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"/></div>`).join('')}</div></section>`).join('');await b.cdp('Emulation.setDeviceMetricsOverride',{width:880,height:batch.length*315,deviceScaleFactor:1,mobile:false});await b.evaluate(`document.body.innerHTML=${JSON.stringify('<style>body{margin:0;font:12px sans-serif}section{height:315px;overflow:hidden}h3{margin:4px}</style>'+html)};new Promise(r=>setTimeout(r,100))`);const shot=await b.cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${folder}/comparison-${Math.floor(i/8)+1}.png`,Buffer.from(shot.data,'base64'));}
 console.log(JSON.stringify({phase,pages:results.length,topGenericToolbars:results.filter(r=>r.topGenericToolbar).length,visibleReloadPages:results.filter(r=>r.reloads.length).length,errors:results.filter(r=>r.errors.length),folder}));
}finally{b.close();}
