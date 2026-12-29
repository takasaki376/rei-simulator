import {skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const mods=createTypeScriptModules(),p=await mods.load('portfolio'),c=await mods.load('calculator'),m=await mods.load('management'),r=await mods.load('v2PropertyResults');
const folder='tmp/finance15-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),q=JSON.stringify;let seed;
const value=label=>b.evaluate(`document.querySelector('[aria-label='+${q(q(label))}+']')?.value`);
const stored=()=>b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
const change=async(label,v)=>{await b.evaluate(`(()=>{const e=document.querySelector('[aria-label='+${q(q(label))}+']');if(!e)throw Error('missing '+${q(label)});if(e.tagName==='SELECT'){e.value=${q(v)};e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);};
async function load(width,mode='auto'){
 const portfolio=p.normalizePortfolio(undefined,undefined,2026,c.defaultProjection),company=m.newManagementCompany('finance15-company','青葉プロパティ');
 company.finance={...portfolio.finance,years:50,yearsMode:mode==='manual'?'manual':'depreciation',rate:1.23};company.accountant=12000;
 portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=mode==='none'||mode==='zero'?null:company.id;
 Object.assign(portfolio.properties[0].facts,{name:'中野レジデンス',structure:'rc',constructionYear:2008,constructionMonth:3});
 if(mode==='missing'){delete portfolio.properties[0].facts.structure;delete portfolio.properties[0].facts.constructionYear;}
 if(mode==='fixed')Object.assign(company,{managementMode:'fixed',managementMonthly:4500});
 if(mode==='zero')Object.assign(portfolio.properties[0].facts.costs,{agency:0,accountant:0});
 portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'finance15-second',facts:{...structuredClone(portfolio.properties[0].facts),name:'共有確認物件'}});
 if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});
 seed=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${q(q(portfolio))});localStorage.setItem('rei-profile-v1',${q(q(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${q(q(c.defaultProjection))});}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`})).identifier;
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/finance-conditions`});await b.wait('!!document.querySelector("[data-finance15]")','finance normal');await b.evaluate('document.fonts.ready');
 return {portfolio,profile:c.defaultProfile,projection:c.defaultProjection};
}
async function shot(name,width){
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow');
 const {cssContentSize:l}=await b.cdp('Page.getLayoutMetrics');fs.writeFileSync(`${folder}/${name}-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(l.height),scale:1}})).data,'base64'));
 assert.deepEqual(await b.evaluate('window.__errors'),[]);
}
try{
 await b.cdp('Page.enable');
 for(const width of [1440,480]){
  for(const mode of ['auto','manual','missing','none','zero','fixed']){
   const data=await load(width,mode),baseline=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
   await shot(mode,width);assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),baseline,'view must not save');
   const expected=r.calculateV2PropertyResults(data).result;assert.ok(expected);
   assert.equal(await value('この物件の返済額'),Math.round(expected.current.monthlyPayment).toLocaleString('ja-JP'));
   assert.equal(await value('返済期間'),String(expected.property.years));
   assert.equal(await b.evaluate('document.querySelector("[aria-label=返済期間]").readOnly'),false);
   assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-finance-revision-layout")).gridTemplateColumns.split(" ").length'),width===1440?2:1);
   assert.equal(await b.evaluate('document.querySelectorAll("input[type=radio]").length'),0);
   if(mode==='fixed')assert.equal(await value('管理委託費の割合'),undefined);
   if(mode==='none')assert.equal(await value('管理委託費（概算）'),Math.round(expected.current.costs.agency).toLocaleString('ja-JP'));
   if(mode==='zero')assert.equal(await value('管理委託費（登録済み）'),'0');
  }
  await load(width);await b.evaluate('document.querySelector(".v2-note details summary").click()');assert.equal(await b.evaluate('document.querySelector(".v2-note details").open'),false);await shot('shared-closed',width);
  await change('返済期間','41');await b.wait('document.querySelector("[aria-label=返済期間]").getAttribute("aria-invalid")==="true"','41 invalid');await shot('invalid',width);
  assert.equal((await stored()).managementCompanies[0].finance.years,50);
  await change('返済期間','28');await b.wait('!!document.querySelector(".v2-finance-saving")','saving');await shot('saving',width);
  await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].finance.years===28','manual saved');assert.equal((await stored()).managementCompanies[0].finance.yearsMode,'manual');
  const before=(await stored()).properties.map(x=>x.facts);await change('金利','2.34');await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].finance.rate===2.34','rate save');assert.deepEqual((await stored()).properties.map(x=>x.facts),before);
  await change('選択中の物件（物件を切り替え）','finance15-second');await b.wait('document.querySelector("h1").parentElement.textContent.includes("共有確認物件")','property switch');assert.equal(await value('金利'),'2.34');
  await b.evaluate(`window.__originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rei-portfolio-v2')throw Error('quota test');return __originalSet.call(this,k,v)}`);await change('金利','3.45');await b.wait('document.querySelector("[role=status]").textContent.includes("保存できませんでした")','failure');await shot('failure',width);assert.equal(await value('金利'),'3.45');
  await b.evaluate('Storage.prototype.setItem=window.__originalSet');await b.evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent==="保存済みデータを再読込").click()');await b.wait('document.querySelector("[aria-label=金利]").value==="2.34"','reload');
  await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.managementCompanies[0].finance.rate=4.56;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));})()`);await change('金利','5.67');await b.wait('document.querySelector("[role=status]").textContent.includes("別の画面")','conflict');await shot('conflict',width);
  await b.evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent==="保存済みデータを再読込").click()');await b.wait('document.querySelector("[aria-label=金利]").value==="4.56"','conflict reload');assert.ok(await b.evaluate('document.querySelector("[data-finance15]").innerText.includes("再読込しました。入力内容と保存状態を確認してください。")'));
  await change('選択中の管理会社','__none');await b.wait('!!document.querySelector("[aria-label=管理委託費（概算）]")','none selection');await shot('company-changed',width);
  assert.equal(await b.evaluate('[...document.querySelectorAll(".v2-finance-bottom a")].map(x=>x.getAttribute("href")).join(",")'),'/v2/conditions,/v2/maintenance');
 }
 // Render every received SVG as a separate artifact for manual comparison.
 const moved=fs.existsSync('docs/svg-finish-moves-15-2026-12-21.json')?JSON.parse(fs.readFileSync('docs/svg-finish-moves-15-2026-12-21.json','utf8')).moves:[]; const svgs=[...fs.readdirSync('ui').filter(n=>/^15-.*\.svg$/.test(n)).map(name=>({name,file:'ui/'+name})),...moved.map(x=>({name:x.from.split('/').at(-1),file:x.to}))].filter(r=>!skipMissingExternalSvg(r.file));
 for(const {name,file} of svgs){const text=fs.readFileSync(file,'utf8'),width=Number(name.match(/-(\d+)\.svg$/)[1]);await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:'data:image/svg+xml;base64,'+Buffer.from(text).toString('base64')});await b.wait('document.documentElement.tagName.toLowerCase()==="svg"','svg');const dimensions=await b.evaluate('({width:document.documentElement.width.baseVal.value,height:document.documentElement.height.baseVal.value})');fs.writeFileSync(`${folder}/svg-${name.replace('.svg','.png')}`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:dimensions.width,height:dimensions.height,scale:1}})).data,'base64'));}
 console.log('PASS: normal 1440/480, 6 data states, shared close, auto/manual/legacy 50, validation, saving/failure/conflict, input retention/reload, company/property changes, common results, no view writes; rendered '+svgs.length+' SVGs.');
}finally{b.close();}
