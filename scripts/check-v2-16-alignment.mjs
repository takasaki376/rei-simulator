import {skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const mods=createTypeScriptModules(),p=await mods.load('portfolio'),c=await mods.load('calculator'),m=await mods.load('management'),{repairPlan}=await mods.load('repairPlan'),{calculateV2PropertyResults}=await mods.load('v2PropertyResults');
const folder='tmp/maintenance16-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),q=JSON.stringify;let seed;
const by=label=>'document.querySelector('+q('[aria-label='+q(label)+']')+')';
const stored=()=>b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
async function change(label,value){await b.evaluate(`(()=>{const e=${by(label)};if(e.tagName==='SELECT'){e.value=${q(value)};e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${q(value)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);}
async function open(selector){await b.evaluate(`(()=>{const d=document.querySelector(${q(selector)});if(!d.open)d.querySelector('summary').click();})()`);}
async function shot(name,width){assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow');const {cssContentSize:l}=await b.cdp('Page.getLayoutMetrics');const file=`${folder}/${name}-${width}.png`;fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(l.height),scale:1}})).data,'base64'));assert.deepEqual(await b.evaluate('window.__errors'),[]);return file;}
async function load(width,mode='normal'){
 const portfolio=p.normalizePortfolio(undefined,undefined,2026,c.defaultProjection),company=m.newManagementCompany('maintenance16-company','青葉プロパティ');company.equipmentWarranty={provided:mode!=='off',amount:12000,period:'year',coverage:[{targetId:'aircon',mode:mode==='full'?'full':'limited',limit:100000}]};
 portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=mode==='none'?null:company.id;
 const f=portfolio.properties[0].facts;Object.assign(f,{name:'中野レジデンス',constructionYear:2020,constructionMonth:4,repairUnits:{aircon:2,unknown:7},repairEnrollment:{enabled:mode!=='uninsured',startDate:'2026-01-15'},repairWarranty:{enabled:true,startDate:'2025-01-10',amount:12345,period:'year',coverage:[{targetId:'aircon',mode:'limited',limit:50000}]},repairEvents:[]});
 if(mode==='no-built')delete f.constructionYear;if(mode==='zero')f.repairUnits.aircon=0;if(mode==='building')f.propertyType='apartmentBuilding';
 if(mode==='no-failures'){portfolio.repairTargets=portfolio.repairTargets.map(t=>({...t,firstAge:200,interval:0}));}
 if(['legacy','outside','multiple','first'].includes(mode))f.repairEvents=[{id:'legacy',name:'外壁の修繕',year:2031,month:6,amount:123456,expense:true,savingStart:2,...(mode==='first'?{}:{second:{year:2046,month:6}})}];
 if(mode==='outside'){f.repairEvents[0].year=1900;f.repairEvents[0].second.year=2300;}
 if(mode==='multiple')f.repairEvents.push({id:'second',name:'屋根の補修',year:2030,month:4,amount:0},{id:'third',name:'水回りの修繕',year:2032,month:8,amount:50000});
 if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});
 seed=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${q(q(portfolio))});localStorage.setItem('rei-profile-v1',${q(q(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${q(q(c.defaultProjection))});}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`})).identifier;
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/maintenance`});await b.wait('!!document.querySelector("[data-maintenance-connected]")','normal screen');await b.evaluate('document.fonts.ready');return portfolio;
}
try{
 await b.cdp('Page.enable');
 for(const width of [1440,480]){
  for(const mode of ['normal','off','none','uninsured','no-built','zero','full','no-failures','building','legacy','outside','multiple','first']){
   const original=await load(width,mode),baseline=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
   assert.equal(await b.evaluate('document.querySelector("[data-maintenance-legacy]").open'),false);assert.equal(await b.evaluate('document.querySelector("[data-maintenance-failures]").open'),false);
   assert.equal(await b.evaluate(by('設備故障の保証への加入')+'.disabled'),['off','none'].includes(mode));assert.equal(await b.evaluate(by('設備保証の加入年月日')+'.disabled'),['off','none'].includes(mode));
   assert.equal(await b.evaluate(by('設備保証の加入年月日')+'.value'),'2026-01-15');assert.equal(await b.evaluate(by('設備故障の保証への加入')+'.value'),mode==='uninsured'?'self':'insured');
   assert.equal(await b.evaluate('getComputedStyle(document.querySelector("[data-property-target] .v2-grid")).gridTemplateColumns.split(" ").length'),width===1440?3:1);
   if(width===480)assert.ok(await b.evaluate('Math.abs(document.querySelector(".v2-maintenance16 .v2-page-heading .v2-button").getBoundingClientRect().width-document.querySelector(".v2-maintenance16 .v2-page-heading").getBoundingClientRect().width)<2'));
   const summary=await b.evaluate('document.querySelector("[data-maintenance-failures] summary").innerText');
   if(mode==='no-built')assert.match(summary,/建築年月未登録/);if(mode==='zero')assert.match(summary,/すべて0/);if(mode==='no-failures')assert.match(summary,/期間内の故障予定はありません/);if(mode==='full')assert.match(summary,/オーナー負担0円/);
   const entry=original.properties[0],settings=p.propertyForecasts(original,entry,c.defaultProjection)[p.selectedForecast(entry)],property=p.withSharedFinance(entry.facts,original.finance,p.selectedManagementCompany(original),settings.startYear??2026,original.repairTargets),plan=repairPlan(property,settings.startYear??2026,settings.horizon,settings.saleAfterMonths),result=calculateV2PropertyResults({portfolio:original,profile:c.defaultProfile,projection:c.defaultProjection}).result;
   const resultText=await b.evaluate('document.querySelectorAll(".v2-reserve-results")[0].innerText'),money=n=>Math.round(n).toLocaleString('ja-JP')+' 円';assert.ok(resultText.includes(money(plan.initialMonthly)+'／月'));assert.ok(resultText.includes('0 円'));if(result){const flowText=await b.evaluate('document.querySelectorAll(".v2-reserve-results")[1].innerText');assert.ok(flowText.includes(money(result.current.cf)));assert.ok(flowText.includes(money(result.flow.available)));}
   if(mode==='normal')await shot('closed',width);
   await open('[data-maintenance-failures]');await open('[data-maintenance-legacy]');await open('[data-legacy-warranty]');await shot(mode,width);
   assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),baseline,'view preserves storage');
   if(mode==='off'||mode==='none'){await change('エアコン交換 台数・箇所数','3');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairUnits.aircon===3','units saved');assert.deepEqual((await stored()).properties[0].facts.repairEnrollment,original.properties[0].facts.repairEnrollment);assert.deepEqual((await stored()).properties[0].facts.repairWarranty,original.properties[0].facts.repairWarranty);}
  }
  await load(width,'legacy');await open('[data-maintenance-legacy]');
  const before=await stored();await change('予定1 ２回目の実施年月','2030-01');await b.wait('!!document.querySelector("input[type=month][aria-invalid=true]")','second date invalid');await shot('invalid-second',width);assert.deepEqual((await stored()).properties[0].facts.repairEvents,before.properties[0].facts.repairEvents);
  await change('予定1 ２回目の実施年月','2047-02');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEvents[0].second.year===2047','valid second saved');
  await change('予定1 初回の実施年月','2301-01');await b.wait('!!document.querySelector("input[type=month][aria-invalid=true]")','range invalid');await shot('invalid-range',width);assert.equal((await stored()).properties[0].facts.repairEvents[0].year,2031);await change('予定1 初回の実施年月','2031-06');
  await change('予定1 初回のメンテ費用','-1');await b.wait('!!document.querySelector("input[aria-invalid=true]")','amount invalid');await shot('invalid-amount',width);assert.equal((await stored()).properties[0].facts.repairEvents[0].amount,123456);await change('予定1 初回のメンテ費用','0');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEvents[0].amount===0','zero valid');
  await change('予定1 内容','外壁の修繕\n保存するメモ');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEvents[0].name.includes("\\n")','multiline saved');const f=(await stored()).properties[0].facts;assert.equal(f.repairEvents[0].savingStart,2);assert.equal(f.repairEvents[0].expense,true);assert.equal(f.repairUnits.unknown,7);assert.deepEqual(f.repairWarranty,before.properties[0].facts.repairWarranty);
  await b.evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent==="保存済みデータを再読込").click()');await b.wait(by('予定1 内容')+'.value.includes("\\n")','reload retained');
  await open('[data-maintenance-legacy]');await b.evaluate('document.querySelector("[aria-label=予定1を削除]").click()');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEvents.length===0','delete');assert.ok(await b.evaluate('document.querySelector("[data-maintenance-legacy]").innerText.includes("メンテ予定を追加")'));
  await b.evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent==="メンテ予定を追加").click()');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEvents.length===1','add');
  await load(width);await change('設備故障の保証への加入','self');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEnrollment.enabled===false','enrollment saved');await change('設備保証の加入年月日','2028-02-12');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEnrollment.startDate==="2028-02-12"','date saved');
 }
 // Render all current received SVGs, including the two excluded old guarantee layouts.
 const moved=fs.existsSync('docs/svg-finish-moves-16-2026-12-21.json')?JSON.parse(fs.readFileSync('docs/svg-finish-moves-16-2026-12-21.json','utf8')).moves:[];
 const svgs=[...fs.readdirSync('ui').filter(n=>/^16-.*\.svg$/.test(n)).map(name=>({name,file:'ui/'+name})),...moved.map(x=>({name:x.from.split('/').at(-1),file:x.to}))].filter(r=>!skipMissingExternalSvg(r.file));
 for(const {name,file} of svgs){const width=Number(name.match(/-(\d+)\.svg$/)[1]);await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:pathToFileURL(path.resolve(file)).href});await b.wait('document.documentElement.tagName.toLowerCase()==="svg"&&decodeURIComponent(location.pathname).endsWith('+q('/'+file.split('/').at(-1))+')','svg');const d=await b.evaluate('({width:document.documentElement.width.baseVal.value,height:document.documentElement.height.baseVal.value})');fs.writeFileSync(`${folder}/svg-${name.replace('.svg','.png')}`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:d.width,height:d.height,scale:1}})).data,'base64'));}
 console.log(`PASS normal 1440/480; 13 data states, default folds, layouts, disabled enrollment preservation, errors, multiline memo, zero amounts, add/delete, autosave/reload, legacy/unknown fields retained; ${svgs.length} SVG renders.`);
}finally{b.close();}
