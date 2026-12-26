import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const modules=createTypeScriptModules(),calc=await modules.load('calculator'),port=await modules.load('portfolio');
const settings={...calc.defaultProjection,startYear:2026,horizon:10,saleAfterMonths:120};
const facts={...calc.defaultProperty,name:'検証物件',price:2400,rent:100000,area:25.2,propertyType:'condominium',structure:'rc',constructionYear:2008,constructionMonth:3,groundFloors:8,grossFloorArea:2400,unitCount:48,siteArea:400,landShareNumerator:3,landShareDenominator:100,landUnitPrice:800000,railwayLine:'検証線',nearestStation:'旧登録駅',assessment:{stationMinutes:0},insuranceBilling:{amount:60000,period:'multiYear',years:5},propertyTaxAnnual:96000,costs:{...calc.defaultProperty.costs,insurance:2000,tax:9000,other:750.5},extensionForTest:{keep:true}};
let seed;const b=await startBrowserCheck();
fs.mkdirSync('tmp/v2-02-alignment',{recursive:true});
const body=()=>b.evaluate('document.body.innerText');
const val=label=>b.evaluate(`document.querySelector('[aria-label=${JSON.stringify(label)}]')?.value`);
const click=async text=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!e)throw Error('Missing '+${JSON.stringify(text)});e.click();})()`);
const type=async(label,value)=>{await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label=${JSON.stringify(label)}]');if(!e)throw Error('Missing input '+${JSON.stringify(label)});e.scrollIntoView({block:'center'});e.focus();e.select();})()`);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});await b.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});if(value)await b.cdp('Input.insertText',{text:value});};
const select=async(label,value)=>{await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label=${JSON.stringify(label)}]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');};
const stored=()=>b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts`);
async function go(patch={},width=1440){
 if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});
 const f={...structuredClone(facts),...patch},portfolio=port.normalizePortfolio(null,f,2026,settings);portfolio.properties[0].facts={...portfolio.properties[0].facts,extensionForTest:{keep:true}};portfolio.railwayCatalog=[{id:'line',name:'検証線',stations:[{id:'s1',name:'検証駅'}]},{id:'other',name:'別路線',stations:[{id:'s2',name:'他駅'}]}];
 seed=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.addEventListener('beforeunload',e=>e.stopImmediatePropagation(),true);if(location.protocol==='http:'){localStorage.clear();localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(calc.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});window.__errors=[];addEventListener('error',e=>window.__errors.push(e.message));}` })).identifier;
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/conditions`});await b.wait(`!!document.querySelector('.v2-conditions-page')`,'connected conditions');
}
try{
 await b.cdp('Page.enable');
 for(const width of [1440,480,360]){
  await go({},width);
  assert.equal(await val('保険料の月額換算'),'1,000');assert.equal(await val('固定資産税の月額換算'),'8,000');assert.equal(await val('駅から徒歩 任意'),'0');
  assert.equal(await b.evaluate(`document.querySelectorAll('.v2-conditions-save').length`),0,'D02 excluded');
  assert.ok(await b.evaluate(`document.querySelector('[data-land-allocation]').closest('details')!==null`));
  assert.equal(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true,'overflow '+width);
  if(width<960){assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('#v2-menu-toggle')).display`),'block');await b.evaluate(`document.querySelector('#v2-menu-toggle').click()`);assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('#v2-main-menu')).display`),'block');await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});assert.equal(await b.evaluate(`document.querySelector('#v2-menu-toggle').getAttribute('aria-expanded')`),'false');}
  await select('保険料の入力単位','year');assert.equal(await val('保険料'),'12000');assert.equal(await val('保険料の対象年数'),undefined);assert.equal(await val('保険料の月額換算'),'1,000');
  await select('保険料の入力単位','month');assert.equal(await val('保険料'),'1000');assert.equal(await val('保険料の対象年数'),undefined);
  await b.evaluate(`document.querySelector('select[aria-label="構造"]').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}))`);
  assert.equal(await b.evaluate(`document.querySelectorAll('[role=listbox] [role=option]').length`),9);
  assert.equal(await b.evaluate(`document.querySelector('[role=listbox]').getBoundingClientRect().right<=innerWidth`),true);
  await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  await b.evaluate(`document.querySelector('[aria-label="建築年月の年・月カレンダーを開く"]').click()`);await click('7月');await b.wait(`document.querySelector('[aria-label="建築年月"]').value==='2008-07'`,'month selected');assert.equal(await val('建築年月'),'2008-07');
  await b.evaluate('window.scrollTo(0,0)');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const h=await b.evaluate('document.documentElement.scrollHeight');fs.writeFileSync(`tmp/v2-02-alignment/conditions-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:h,scale:1}})).data,'base64'));
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 console.log('PASS widths, D01/D02, folds, menu options, calendar, insurance conversion');
 await go();
 for(const [label,value,message] of [['保険料の対象年数','2.5','対象年数は整数で入力してください。'],['保険料の対象年数','','対象年数を入力してください。'],['保険料の対象年数','101','1〜100年の範囲で入力してください。'],['駅から徒歩 任意','8.5','徒歩分数は整数で入力してください。'],['共有持分（分子）','0','分子は0より大きい数値を入力してください。'],['共有持分（分母）','0','分母は0より大きい数値を入力してください。'],['土地の平均単価','-1','0以上の金額を入力してください。']]){
  await go();const before=await stored();await type(label,value);await b.wait(`document.body.innerText.includes(${JSON.stringify(message)})`,'individual error');await b.wait(`document.querySelector('.v2-condition-save-status').innerText.includes('入力内容を確認してください')`,'invalid status');await b.evaluate('new Promise(r=>setTimeout(r,450))');assert.deepEqual(await stored(),before,'invalid draft must not overwrite storage');assert.equal(await val('保険料の月額換算'),'—');
 }
 await go();await select('建物割合の指定方法','manual');await b.wait(`!!document.querySelector('[data-saved-path="facts.buildingRatio"]')`,'manual ratio field');await type('建物割合','62.5');await b.wait(`document.querySelector('[data-saved-path="facts.buildingRatio"]').value==='62.5'`,'manual ratio');
 await go({landShareNumerator:101});assert.match(await body(),/共有持分は1以下/);
 await go({constructionMonth:undefined,structure:undefined,groundFloors:undefined,grossFloorArea:undefined});assert.equal(await val('建築年（月未登録）'),'2008');assert.match(await val('判定された比較区分'),/未判定/);
 await go({landShareNumerator:3.5,landShareDenominator:100.5,landUnitPrice:800000.25,buildingConsumptionTax:50000.5});assert.equal(await val('共有持分（分子）'),'3.5');assert.equal(await val('土地の平均単価'),'800,000.25');
 await go({buildingConsumptionTax:0,landUnitPrice:0});assert.equal(await val('土地の平均単価'),'0');assert.equal(await val('建物の消費税額（地方消費税を含む）'),'0');
 await go({insuranceBilling:{amount:1000000001.25,period:'multiYear',years:5}});assert.equal(await val('保険料'),'1000000001.25');assert.match(await body(),/登録済みの範囲外値/);
 await go({landUnitPrice:9999999999999999});assert.match(await body(),/登録済みの範囲外値/);
 console.log('PASS invalid drafts, zero, decimals, missing month, stored out-of-range retention');
 await go();await click('保険料を概算値に戻す');await click('固定資産税を概算値に戻す');await click('概算値に戻す');await b.wait(`document.body.innerText.includes('自動保存しました')`,'reset saved');const reset=await stored();assert.equal(reset.insuranceBilling,undefined);assert.equal(reset.propertyTaxAnnual,undefined);assert.equal(reset.costs.insurance,undefined);assert.equal(reset.costs.tax,undefined);assert.equal(reset.costs.other,undefined);assert.deepEqual(reset.extensionForTest,{keep:true});
 await go();await b.evaluate(`Storage.prototype.setItem=function(){throw new DOMException('test quota','QuotaExceededError')}`);await type('月額家賃 必須','100100');await b.wait(`document.body.innerText.includes('保存できませんでした')`,'save failure');assert.equal(await val('月額家賃 必須'),'100100');
 await go();await type('月額家賃 必須','100100');await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.properties[0].facts.rent=100200;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));})()`);await b.wait(`document.body.innerText.includes('別の画面で変更されています')`,'conflict');assert.equal(await val('月額家賃 必須'),'100100');assert.equal((await stored()).rent,100200);
 console.log('PASS estimate reset, extension retention, quota failure, concurrent edit protection');
}finally{b.close();}
