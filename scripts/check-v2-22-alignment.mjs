import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults'),{annualCashFlows}=await m.load('annualStatements'),{propertyStatementTsv}=await m.load('propertyStatementTsv'),{classifiedCashFlows,mergeClassifiedLines}=await m.load('classifiedCashFlows'),{moneyKinds}=await m.load('moneyClassification');
const p=normalizePortfolio(undefined),entry=p.properties[0];entry.facts={...entry.facts,name:'CF22登録物件',acquisitionTax:20,constructionYear:2006,repairUnits:{aircon:2},repairWarranty:{enabled:false,amount:0,period:'month',coverage:[]},repairEvents:[{id:'saved',name:'旧予定',year:2028,month:6,amount:234567}]};
entry.forecasts={optimistic:{...defaultProjection,startYear:2027,horizon:10,saleCosts:80,saleAfterMonths:30},pessimistic:{...defaultProjection,startYear:2027,horizon:10,saleCosts:80,saleAfterMonths:42,rentGrowth:-2}};entry.selectedForecast='optimistic';entry.projection=entry.forecasts.optimistic;
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data,r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);
// Pre-alignment connected CF copy contract (initial tax OFF, ordinary collection).
function legacyCopy(real,row){const cash=annualCashFlows(real.property,real.sold).find(v=>v.calendarYear===row.calendarYear),lines=mergeClassifiedLines([],classifiedCashFlows(real.property,real.sold).filter(v=>v.year===row.calendarYear).flatMap(v=>v.lines)),details=lines.map(l=>({label:moneyKinds[l.kind]+'／'+l.label,value:l.value,column:2}));details.push({label:'年間純CF（３区分の合計）',value:cash.netCashFlow,column:4},{label:'累計CF',value:cash.cumulative,column:5});return propertyStatementTsv(row.calendarYear,'cf',details);}
const man=v=>{const n=v/10000;return (Object.is(Math.round(n*10)/10,-0)?0:n).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+' 万円';};
const folder='tmp/cf22-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),records=[];
const select=async(label,value)=>{await b.evaluate('(()=>{const e=document.querySelector(\'select[aria-label="'+label+'"]\');e.value='+q(value)+';e.dispatchEvent(new Event("change",{bubbles:true}));})()');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');};
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector("[data-cf22]")','CF22 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
async function check(real){const year=await b.evaluate('Number(document.querySelector(\'select[aria-label="対象年"]\').value)'),cash=annualCashFlows(real.property,real.sold).find(v=>v.calendarYear===year);assert.ok(cash);
 assert.deepEqual(await b.evaluate('[...document.querySelectorAll(".v2-statement-summary strong")].map(e=>e.textContent)'),[cash.operatingCash,cash.netCashFlow,cash.cumulative].map(man));
 const totals=await b.evaluate('[...document.querySelectorAll(".v2-statement-fold tr.total")].map(e=>Number(e.dataset.amount))');
 for(const v of [cash.operatingCash,cash.holdingCashFlow,cash.netCashFlow,cash.cumulative])assert.ok(totals.some(t=>Math.abs(t-v)<0.01),'total '+v);
 const resident=await b.evaluate('[...document.querySelectorAll(".v2-statement-fold tr")].filter(e=>e.textContent.includes("住民税の支払増減")).map(e=>Number(e.dataset.amount))');
 assert.equal(resident.length,3);assert.ok(Math.abs(resident[0]+resident[1]-resident[2])<0.01,'resident split sums');
 assert.ok(Math.abs(resident[2]+cash.residentTaxPayment)<0.01);}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("cf22-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("cf22-seed","1");}Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{if(window.__deny)throw Error("denied");window.__copied=text;}}});'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/cf?resultForecast=standard');await b.wait('document.body.innerText.includes("予測ケース：標準")','standard');const before=await b.evaluate('JSON.stringify({...localStorage})');
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-statement-fold").length'),5);
 assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-pl21-state-select")).display'),width===480?'flex':'none');
 assert.ok(await b.evaluate('(()=>{const n=document.querySelector(".v2-result-tabs"),a=n.querySelector("[aria-current]");return a.getBoundingClientRect().left>=n.getBoundingClientRect().left-1&&a.getBoundingClientRect().right<=n.getBoundingClientRect().right+1})()'),'active tab visible');
 // F01: initial OFF; ordinary collection radio checked.
 assert.equal(await b.evaluate('[...document.querySelectorAll(".v2-statement-tax-controls button")].find(e=>e.textContent==="OFF").getAttribute("aria-pressed")'),'true');
 assert.ok(await b.evaluate('document.body.innerText.includes("物件を持たない場合との税額の差額")'));
 await check(r);await shot('initial',width);
 for(const key of ['normal','purchase','sale','tax','deficit','maintenance']){if(await b.evaluate('document.querySelector(\'select[aria-label="年の状態"] option[value="'+key+'"]\').disabled')){records.push({name:key,width,status:'no-candidate'});continue;}
  if(width===1440){await b.evaluate('document.querySelectorAll(".v2-statement-states button")['+['normal','purchase','sale','tax','deficit','maintenance'].indexOf(key)+'].click()');await b.wait('document.querySelector(\'select[aria-label="年の状態"]\').value==='+q(key),'state button');}else await select('年の状態',key);
  await check(r);await shot(key,width);}
 await select('対象年','2028');await check(r);
 // Tax ON + salary collection changes displayed tax rows via shared calculation.
 await b.evaluate('[...document.querySelectorAll(".v2-statement-tax-controls button")].find(e=>e.textContent==="ON").click()');
 await b.evaluate('document.querySelectorAll(\'input[name="cf22-collection"]\')[1].click()');
 await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
 const cashTax=annualCashFlows(r.property,r.sold,'salary',true).find(v=>v.calendarYear===2028);
 assert.deepEqual(await b.evaluate('[...document.querySelectorAll(".v2-statement-summary strong")].map(e=>e.textContent)'),[cashTax.operatingCash,cashTax.netCashFlow,cashTax.cumulative].map(man));
 await b.evaluate('[...document.querySelectorAll(".v2-statement-tax-controls button")].find(e=>e.textContent==="OFF").click()');
 await b.evaluate('document.querySelectorAll(\'input[name="cf22-collection"]\')[0].click()');
 await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');await check(r);
 const count=await b.evaluate('document.querySelectorAll(".v2-statement-fold tbody tr").length');
 await b.evaluate('document.querySelector(\'input[aria-label="0円の項目も表示"]\').click()');await b.wait('document.querySelectorAll(".v2-statement-fold tbody tr").length<'+count,'zero filter');
 await b.evaluate('document.querySelector(\'input[aria-label="0円の項目も表示"]\').click()');
 await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="Excelコピー").click()');
 assert.equal(await b.evaluate('window.__copied'),legacyCopy(r,r.sold.find(v=>v.calendarYear===2028)));
 await b.evaluate('document.querySelector(".v2-statement-fold summary").click()');await b.wait('!document.querySelector(".v2-statement-fold").open','fold closes');
 await b.evaluate('document.querySelector(".v2-statement-fold summary").click()');await b.wait('document.querySelector(".v2-statement-fold").open','fold opens');
 if(width===480){assert.ok(await b.evaluate('[...document.querySelectorAll(".v2-statement-table")].every(e=>e.scrollWidth>e.clientWidth)'),'local horizontal scroll');
  await b.evaluate('document.querySelector(".v2-statement-table").scrollLeft=500');assert.ok(await b.evaluate('document.querySelector(".v2-statement-table").scrollLeft>0'));}
 await b.evaluate('window.__deny=true;[...document.querySelectorAll("button")].find(e=>e.textContent==="Excelコピー").click()');await b.wait('!!document.querySelector("textarea")','fallback');
 assert.equal(await b.evaluate('document.querySelector("textarea").value'),legacyCopy(r,r.sold.find(v=>v.calendarYear===2028)));
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
 assert.ok(await b.evaluate('document.body.innerText.includes("自動保存")'));
 assert.ok(await b.evaluate('!![...document.querySelectorAll("a")].find(e=>e.getAttribute("href")==="/v2/finance-conditions")'));
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);}
const before=await b.evaluate('JSON.stringify({...localStorage})');await go('/v2/cf?year=2030&resultForecast=pessimistic');await b.wait('document.body.innerText.includes("予測ケース：悲観")&&document.querySelector(\'select[aria-label="対象年"]\').value==="2030"','incoming context');await check(calculateV2PropertyResults(data,false,'pessimistic').result);assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);
await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"){const p=JSON.parse(localStorage.getItem("rei-portfolio-v2"));p.properties[0].facts.rent=1e308;localStorage.setItem("rei-portfolio-v2",JSON.stringify(p));}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/cf');await b.wait('document.querySelector(".v2-statement-summary").textContent.includes("算定不可")','calculation error');assert.ok(await b.evaluate('document.querySelector(\'select[aria-label="年の状態"]\').disabled'));await shot('unavailable',width);}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS CF22 1440/480: shared CF values, resident-tax split, tax ON/OFF + collection, legacy TSV exact, state/year, zero filter, folds, fallback, scroll, storage unchanged, real unavailable. SVG files not checked (sparse checkout).');
}finally{b.close();}
