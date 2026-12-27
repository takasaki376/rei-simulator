import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await m.load('calculator'),{export47Copy}=await m.load('v2Export47'),{calculateV2PropertyResults}=await m.load('v2PropertyResults');
const projection={...defaultProjection,startYear:2027,horizon:10,saleAfterMonths:120},portfolio=normalizePortfolio(null,{...defaultProperty,name:'47出力検証',rent:107500},2027,projection),profile={...defaultProfile,salary:1000,withheld:751500},data={portfolio,profile,projection};
const folder='tmp/export47-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck();let reportSocket;
const select=async(label,value)=>{await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="${label}"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(value)});s.dispatchEvent(new Event('change',{bubbles:true}));})()`);await delay(150);};
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('47-align-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(profile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('47-align-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/export?from=%2Fv2%2Fpl`});
 await b.wait('!!document.querySelector(\'[data-export47-connected="true"]\')','47 normal');
 const before=await b.evaluate('JSON.stringify({...localStorage})');
 const records=[];
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await b.evaluate('scrollTo(0,0)');await delay(100);
  const d=await b.evaluate(`(()=>{const root=document.querySelector('.v2-export47');const r=s=>root.querySelector(s);const rect=s=>{const e=r(s);if(!e)return null;const b=e.getBoundingClientRect();return{top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height}};
   const check=label=>{const e=[...root.querySelectorAll('label')].find(e=>e.textContent.trim()===label)?.querySelector('input');return e?{checked:e.checked,disabled:e.disabled}:null};
   return{text:root.innerText,bodyText:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,innerWidth,
   heading:rect('.v2-page-heading'),layout:rect('.v2-document-layout'),
   cards:[...root.querySelectorAll('.v2-document-layout>.v2-card')].map(e=>{const b=e.getBoundingClientRect();return{title:e.querySelector('h2')?.textContent.trim(),x:b.x,y:b.y,width:b.width}}),
   selects:[...root.querySelectorAll('select')].map(e=>({label:e.getAttribute('aria-label'),value:e.value,options:[...e.options].map(o=>o.textContent)})),
   unit:check('見出しと単位を含める'),details:check('年次・月次明細を含める'),
   pdf:['投資判断サマリー','計算前提と売却条件','グラフ・年次明細','税務情報の入力値','NISA比較','各年のBS/PL/CFのすべてを収録する'].map(label=>{const e=root.querySelector('input[aria-label="'+label+'"]');return{label,checked:e?.checked,disabled:e?.disabled}}),
   chartTexts:[...root.querySelectorAll('.v2-export47-chart svg text')].map(e=>e.textContent),
   chartNote:r('.v2-export47-chart-note')?.textContent.trim(),
   chartAria:r('.v2-export47-chart svg')?.getAttribute('aria-label'),
   footer:r('.v2-footer')?.textContent.trim(),
   rootMarginLeft:getComputedStyle(root).marginLeft};})()`);
  assert.ok(d.scrollWidth<=d.innerWidth+1,'no page overflow '+width);
  assert.ok(d.bodyText.includes('使い方'),'help kept '+width);
  assert.ok(d.text.includes('47出力検証'),'property name '+width);
  assert.ok(!d.text.includes('サンプルデータ・デザイン確認用'),'no sample footer '+width);
  assert.ok(!d.text.includes('1〜3ページ'),'page count not fixed '+width);
  assert.ok(d.footer.includes('保存済みの入力条件に基づく概算'),'footer disclaimer '+width);
  assert.ok(d.footer.includes('円数値・カンマなし'),'footer copy scope '+width);
  assert.ok(d.footer.includes('後工程'),'footer unimplemented scope '+width);
  // N01: heading -> two columns gap tightened (min-height removed)
  const gap=d.layout.top-d.heading.bottom;
  assert.ok(gap>=0&&gap<=24,'heading-layout gap '+width+': '+gap);
  assert.equal(d.cards.length,2,'two cards '+width);
  assert.equal(d.cards[0].title,'出力の設定','settings card '+width);
  assert.equal(d.cards[1].title,'PDFプレビュー（サマリー）','preview card '+width);
  if(width===1440){assert.ok(Math.abs(d.cards[0].width-360)<2,'left column 360');assert.ok(Math.abs(d.cards[0].y-d.cards[1].y)<1,'same row');}
  else{assert.ok(d.cards[1].y>d.cards[0].y,'stacked 480');assert.equal(d.rootMarginLeft,'8px','480 side margin (16+8=24)');}
  // supplements kept
  for(const t of ['旧形式で全期間をコピー','金額は単位・カンマなしの円数値','単位付与の切替は後工程','税務入力・NISAの個別切替は後工程','各年のBS/PL/CFのすべてを収録する'])assert.ok(d.text.includes(t),'supplement '+t+' '+width);
  const period=d.selects.find(s=>s.label==='出力期間');
  assert.ok(period.options[0].startsWith('全期間（2027〜2036年）'),'full period kept '+width+': '+period.options[0]);
  // N02: checkbox states, unimplemented toggles stay disabled
  assert.deepEqual(d.unit,{checked:false,disabled:true},'unit toggle off/disabled '+width);
  assert.deepEqual(d.details,{checked:true,disabled:true},'details on/disabled '+width);
  for(const item of d.pdf.slice(0,3))assert.deepEqual({checked:item.checked,disabled:item.disabled},{checked:true,disabled:false},'pdf section '+item.label+' '+width);
  for(const item of d.pdf.slice(3,5))assert.deepEqual({checked:item.checked,disabled:item.disabled},{checked:false,disabled:true},'unimplemented '+item.label+' '+width);
  assert.deepEqual({checked:d.pdf[5].checked,disabled:d.pdf[5].disabled},{checked:true,disabled:false},'BS/PL/CF all '+width);
  // N03: chart axes / years / endpoint from calculated series
  assert.ok(d.chartTexts.some(t=>/万円$/.test(t)),'y axis man labels '+width+': '+d.chartTexts);
  assert.ok(d.chartTexts.includes('2027年'),'first year label '+width+': '+d.chartTexts);
  assert.ok(d.chartTexts.some(t=>/^20\d\d年 -?[\d,]+(\.\d)?万円$/.test(t)),'endpoint callout '+width+': '+d.chartTexts);
  assert.ok(d.chartNote.includes('累計CF')&&d.chartNote.includes('終点は'),'chart note '+width);
  assert.ok(d.chartAria.includes('終点は'),'chart aria '+width);
  const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
  const file=`${folder}/normal-${width}.png`;fs.writeFileSync(file,Buffer.from(shot.data,'base64'));
  records.push({width,file,gap,chartTexts:d.chartTexts});
 }
 // endpoint value matches common calculation (standard, initial scenario)
 const snapshot=calculateV2PropertyResults(data,false,'standard');
 const last=snapshot.result.sold.at(-1);
 const expectedEndpoint=`${last.calendarYear}年 ${(last.cumulativeInvestment/10000).toLocaleString('ja-JP',{maximumFractionDigits:1})}万円`;
 assert.ok(records[0].chartTexts.includes(expectedEndpoint),'endpoint matches common calc: '+expectedEndpoint+' in '+records[0].chartTexts);
 // target / scenario selection + copy content + copy-done band position
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await select('シナリオ','optimistic');
 await b.evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copy=text;}}});[...document.querySelectorAll('.v2-export47 button')].find(e=>e.textContent==='Excel用にコピー').click()`);
 await b.wait('!!window.__copy','clipboard optimistic');
 assert.equal(await b.evaluate('window.__copy'),export47Copy(data,portfolio.selectedId,'optimistic',true),'copy content optimistic');
 await b.wait('!!document.querySelector(".v2-export47-message [role=status]")','copy done band');
 const band=await b.evaluate(`(()=>{const root=document.querySelector('.v2-export47');const msg=root.querySelector('.v2-export47-message');const copyBtn=[...root.querySelectorAll('button')].find(e=>e.textContent==='Excel用にコピー');const pdfHead=[...root.querySelectorAll('h3')].find(e=>e.textContent==='PDFに含める内容');const r=e=>e.getBoundingClientRect();return{text:msg.textContent.trim(),afterCopy:r(msg).top>=r(copyBtn).bottom-1,beforePdf:r(msg).bottom<=r(pdfHead).top+1};})()`);
 assert.ok(band.text.startsWith('コピーしました'),'copy done wording: '+band.text);
 assert.ok(band.afterCopy&&band.beforePdf,'copy done band position: '+JSON.stringify(band));
 // all-properties target copy
 await select('出力対象','all');
 await b.evaluate(`window.__copy=null;[...document.querySelectorAll('.v2-export47 button')].find(e=>e.textContent==='Excel用にコピー').click()`);
 await b.wait('!!window.__copy','clipboard all');
 assert.equal(await b.evaluate('window.__copy'),export47Copy(data,'all','optimistic',true),'copy content all');
 assert.ok(!(await b.evaluate('window.__copy')).match(/\d,\d{3}/),'yen numbers without commas');
 // PDF popup: print requested, both forecasts, BS/PL/CF chapters present
 await b.evaluate(`window.originalOpen=window.open;window.open=(...args)=>{const w=window.originalOpen(...args);if(w)w.print=()=>{w.__printRequested=true;};return w;};[...document.querySelectorAll('.v2-export47 button')].find(e=>e.textContent==='PDFを出力').click()`);
 let target;for(let i=0;i<100;i++){target=(await(await fetch('http://127.0.0.1:'+b.debugPort+'/json/list')).json()).find(t=>t.type==='page'&&t.id!==b.targets[0].id);if(target)break;await delay(100);}
 assert.ok(target,'pdf popup opened');
 reportSocket=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>reportSocket.addEventListener('open',r,{once:true}));
 let rid=0;const pending=new Map();reportSocket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++rid,{resolve,reject});reportSocket.send(JSON.stringify({id:rid,method,params}));});
 const read=async expression=>(await cdp('Runtime.evaluate',{expression,returnByValue:true})).result.value;
 let printed=false;for(let i=0;i<200;i++){printed=await read('window.__printRequested===true');if(printed)break;await delay(100);}
 assert.ok(printed,'print requested in popup');
 const pdfText=await read('document.body.innerText');
 assert.ok(pdfText.includes('47出力検証')&&pdfText.includes('楽観')&&pdfText.includes('悲観'),'pdf both forecasts');
 assert.ok(await read(`document.querySelectorAll('.year-details').length`)>0,'BS/PL/CF chapters included');
 assert.ok(!pdfText.includes('NaN')&&!pdfText.includes('undefined'),'pdf no NaN/undefined');
 // PDF file rendering where possible: printToPDF on the popup document
 let pdfBytes=0;
 try{const pdf=await cdp('Page.printToPDF',{printBackground:true});pdfBytes=Buffer.from(pdf.data,'base64').length;fs.writeFileSync(folder+'/report.pdf',Buffer.from(pdf.data,'base64'));}catch(e){console.log('printToPDF unavailable:',e.message);}
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before,'viewing/copy/pdf does not write storage');
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records,expectedEndpoint,band,pdfBytes},null,2));
 console.log('PASS screen47 alignment: 1440/480 layout and spacing, supplements kept, help kept, checkbox states with unimplemented toggles disabled, BS/PL/CF all on, chart axes/years/endpoint matching common calculation, target/scenario selection, copy content and copy-done band, full period and comma-less yen, PDF popup print with both forecasts and chapters, footer aligned, no storage writes. printToPDF bytes='+pdfBytes);
}finally{reportSocket?.close();b.close();}
