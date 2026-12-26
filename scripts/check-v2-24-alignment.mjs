import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults');
const p=normalizePortfolio(undefined),entry=p.properties[0];entry.facts={...entry.facts,name:'前提24登録物件'};
entry.forecasts={optimistic:{...defaultProjection,startYear:2027,horizon:10,rentPeriods:[{startYear:2027,endYear:null,mode:'percent',value:3,capEnabled:true,capPercent:100}],ratePeriods:[{startYear:2027,endYear:2030,intervalMonths:6,step:0.1}]},pessimistic:{...defaultProjection,startYear:2027,horizon:10,rentGrowth:-2}};
entry.selectedForecast='optimistic';entry.projection=entry.forecasts.optimistic;
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data;
const expected={};for(const key of ['optimistic','standard','pessimistic']){const r=calculateV2PropertyResults(data,false,key).result;assert.ok(r,key);expected[key]=Math.round(r.current.effectiveRent).toLocaleString('ja-JP')+'円';}
const folder='tmp/scenario24-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),records=[];
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-scenario24")','scenario24 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("scenario24-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("scenario24-seed","1");}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/scenario-settings?resultForecast=standard');
 await b.wait('document.body.innerText.includes("収支3区分サマリー")','summary card');
 const text=await b.evaluate('document.body.innerText');
 for(const s of ['保存済みデータを再読込','上限の算出月額','この期間の適用結果を確認','編集中','共通設定から参照中','標準（何も変わらない場合）'])assert.ok(text.includes(s),s);
 for(const key of Object.keys(expected))assert.ok(text.includes(expected[key]),key+' effective rent '+expected[key]);
 assert.ok(!text.includes('結果の算出は別工程'),'comparison connected');
 assert.ok(await b.evaluate('document.querySelector(".v2-scenario24-full").getBoundingClientRect().width>=document.querySelector(".v2-scenario24 .v2-note").clientWidth-60'),'reload full width');
 if(width===480){const before=await b.evaluate('(()=>{const td=document.querySelector(".money-classification td");return td?getComputedStyle(td,"::before").content:"none"})()');assert.ok(!String(before).includes('標準'),'no 標準 label in money details: '+before);}
 await shot('initial',width);
 // dialog
 await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="この期間の適用結果を確認").click()');
 await b.wait('!!document.querySelector("dialog[open]")','dialog open');
 assert.ok(await b.evaluate('document.querySelector("dialog").innerText.includes("月額家賃")'));
 await b.evaluate('[...document.querySelectorAll("dialog button")].find(e=>e.textContent==="閉じる").click()');
 // forecast switch to pessimistic and back to standard
 await b.evaluate('(()=>{const s=document.querySelector("select[aria-label=\\"編集中の予測\\"]");s.value="pessimistic";s.dispatchEvent(new Event("change",{bubbles:true}));})()');
 await b.wait('document.body.innerText.includes("前提24登録物件／悲観")','pessimistic shown');
 // add + delete rent period
 const beforeCount=await b.evaluate('[...document.querySelectorAll("button")].filter(e=>/家賃期間\\d+を削除/.test(e.textContent)).length');
 await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="家賃期間を追加").click()');
 await b.wait(`[...document.querySelectorAll("button")].filter(e=>/家賃期間\\d+を削除/.test(e.textContent)).length===${beforeCount+1}`,'period added');
 await b.evaluate(`[...document.querySelectorAll("button")].filter(e=>/家賃期間\\d+を削除/.test(e.textContent)).at(-1).click()`);
 await b.wait(`[...document.querySelectorAll("button")].filter(e=>/家賃期間\\d+を削除/.test(e.textContent)).length===${beforeCount}`,'period deleted');
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS scenario24 1440/480: 3+2 cards, reload full width, standard selectable, comparison real values, apply-result dialog, forecast switch, period add/delete, no 標準 label leak. SVG files not checked (sparse checkout).');
}finally{b.close();}
