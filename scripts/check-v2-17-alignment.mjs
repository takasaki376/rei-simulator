import {skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const mods=createTypeScriptModules(),{normalizePortfolio}=await mods.load('portfolio'),c=await mods.load('calculator'),{calculateV2PropertyResults}=await mods.load('v2PropertyResults'),{timelineSaleCandidates}=await mods.load('timelineForecast');
const projection={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:18},portfolio=normalizePortfolio(null,{...c.defaultProperty,name:'17 実データ検証'},2026,projection),result=calculateV2PropertyResults({portfolio,profile:c.defaultProfile,projection}).result;
const expected=timelineSaleCandidates(result.holding,2026,2037),man=n=>(n/10000).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'万円';
const folder='tmp/timeline17-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),q=JSON.stringify;
const change=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('[aria-label='+${q(q(label))}+']');if(e.tagName==='SELECT'){e.value=${q(value)};e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(value)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
async function shot(name,width){assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');await b.evaluate('scrollTo(0,0)');fs.writeFileSync(`${folder}/${name}-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));}
async function click(text){await b.evaluate(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent===${q(text)}).click()`);}
try{
 await b.cdp('Page.enable');const seed=await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${q(q(portfolio))});localStorage.setItem('rei-profile-v1',${q(q(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${q(q(projection))});}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/timeline`});await b.wait('document.querySelectorAll("[data-period]").length===12','normal');await b.evaluate('document.fonts.ready');
  const baseline=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  assert.deepEqual(await b.evaluate('Array.from(document.querySelectorAll("[data-sale-year]")).map(e=>Number(e.dataset.saleYear))'),expected.map(r=>r.year));
  for(const row of expected)assert.deepEqual(await b.evaluate(`Array.from(document.querySelector('[data-sale-year="${row.year}"]').querySelectorAll('td')).slice(1,5).map(e=>e.textContent)`),[row.balance,row.cumulative,row.net,row.profit].map(man));
  assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-timeline-sale-table tr")).display'),width===480?'block':'table-row');
  assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-timeline-money dl")).gridTemplateColumns.split(" ").length'),width===480?1:6);
  assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-metrics strong")).every(e=>/万円|—/.test(e.textContent))'));
  await shot('normal',width);
  await b.evaluate('document.querySelector("[data-period=\\"2036\\"]").focus()');await b.wait('document.querySelector(".v2-timeline-money").innerText.includes("2036年の収支")','summary year');await shot('selected',width);
  await b.evaluate('document.querySelector("[data-period=\\"2026\\"]").focus()');await b.wait('document.querySelectorAll(".v2-timeline-money td").length>0','nonempty classification lines');
  await b.evaluate('document.querySelector(".v2-timeline-money details summary").click()');await shot('breakdown',width);
  assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-timeline-money td")).every(e=>e.getBoundingClientRect().right<=innerWidth)'));
  await b.evaluate('document.querySelector(".v2-timeline-page>.v2-disclosure summary").click()');assert.equal(await b.evaluate('document.querySelectorAll(".v2-timeline-assumptions>p").length'),5);await shot('assumptions',width);
  await click('出力・コピー');assert.equal(await b.evaluate('document.querySelector(".v2-timeline-output-menu").parentElement.className'),'v2-timeline-output');await shot('outputs',width);
  assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-timeline-output-menu a")).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})'),'menu links visible and clickable');await click('出力・コピー');
  await change('表示終点の年','2025');await b.wait('!!document.querySelector("[data-timeline-range-error]")','reverse year');assert.equal(await b.evaluate('document.querySelectorAll("[data-money-classification]").length'),0);assert.equal(await b.evaluate('document.querySelectorAll("[data-timeline-empty-summary] dd").length'),5);await shot('reverse',width);
  await change('表示終点の年','');await shot('unregistered',width);assert.equal(await b.evaluate('document.querySelectorAll("[data-sale-year]").length'),0);
  await change('表示終点の年','2036');await b.wait('document.querySelectorAll("[data-period]").length===11','end filter');await shot('end2036',width);
  await click('悲観');await b.wait('document.querySelectorAll("[data-period]").length>0','pessimistic');await b.evaluate('document.querySelector("[data-period=\\"2036\\"]").focus()');await shot('pessimistic',width);
  await click('月単位');await b.wait('!!document.querySelector("[data-period=\\"2026-01\\"]")','month');await shot('monthly',width);
  await change('表示開始年月','2026-03');await change('表示終了年月','2027-11');await b.wait('document.querySelectorAll("[data-period]").length===21','month filter');assert.deepEqual(await b.evaluate('Array.from(document.querySelectorAll("[data-sale-year]")).map(e=>Number(e.dataset.saleYear))'),[2026]);
  await b.evaluate('document.querySelector("[data-period=\\"2027-03\\"]").focus()');await b.wait('document.querySelector(".v2-timeline-money").innerText.includes("2027年の収支")','month summary year');await shot('monthly-selected',width);
  await change('表示開始年月','2025-01');await b.wait('!!document.querySelector("[data-timeline-range-error]")','outside');await shot('outside',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),baseline,'no view writes');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed.identifier});
 for(const width of [1440,480]){
  const invalid=structuredClone(portfolio);invalid.properties[0].selectedForecast='standard';
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await b.evaluate(`localStorage.setItem('rei-portfolio-v2',${q(q(invalid))})`);await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/timeline`});await b.wait('!!document.querySelector("[data-timeline-unavailable]")','unsupported forecast error');
  assert.match(await b.evaluate('document.querySelector("[data-timeline-unavailable]").textContent'),/標準予測/);assert.equal(await b.evaluate('document.querySelectorAll("[data-sale-year],[data-money-classification],[data-period]").length'),0);await shot('calculation-error',width);assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),q(invalid));
 }
 const missing=structuredClone(portfolio);delete missing.finance.rate;
 await b.evaluate(`localStorage.setItem('rei-portfolio-v2',${q(q(missing))})`);await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/timeline`});await b.wait('document.body?.innerText.includes("登録物件の形式を確認")','missing rate rejected on load');assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),q(missing));await shot('missing-rate-load-error',480);
 // Render current received sources for visual comparison; rendering alone is not completion.
 const moved=['docs/svg-finish-moves-17-2026-12-21.json','docs/svg-finish-moves-17-2026-12-22.json'].flatMap(file=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')).moves:[]);
 const sources=[...fs.readdirSync('ui').filter(n=>/^17-.*\.svg$/.test(n)).map(name=>({name,file:'ui/'+name})),...moved.map(m=>({name:m.from.split('/').at(-1),file:m.to}))].filter(r=>!skipMissingExternalSvg(r.file));
 for(const {name,file} of sources){const width=Number(name.match(/-(\d+)\.svg$/)[1]);await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:pathToFileURL(path.resolve(file)).href});await b.wait('document.documentElement.tagName.toLowerCase()==="svg"','source SVG');const d=await b.evaluate('({width:document.documentElement.width.baseVal.value,height:document.documentElement.height.baseVal.value})');fs.writeFileSync(`${folder}/svg-${name.replace('.svg','.png')}`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:d.width,height:d.height,scale:1}})).data,'base64'));}
 console.log('PASS screen 17 normal 1440/480: real comparison values, 3+2 cards, responsive table, selected year, monthly range, error/empty handling, disclosures, output menu and no storage writes; received SVGs rendered for review.');
}finally{b.close();}
