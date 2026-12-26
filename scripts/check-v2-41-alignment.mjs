import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio');
const p=normalizePortfolio(undefined),base=p.properties[0];
p.finance={...p.finance,down:300};
p.properties=['A物件','B物件'].map((name,i)=>({...structuredClone(base),id:['a','b'][i],managementCompanyId:null,
 facts:{...structuredClone(base.facts),name,constructionYear:2010,constructionMonth:3,closing:150,acquisitionTax:30,
  ...(i===0?{purchaseTerms:{date:'2025-04-01',initialCash:5000000}}:{})}}));
p.selectedId='b';
p.purchasePlans=[{id:'plan',name:'対象購入プラン',plan:{forecast:'optimistic',items:[
 {propertyId:'a',year:2025,month:4,initialCash:null},
 {propertyId:'b',year:2030,month:6,initialCash:1200000,saleDate:{year:2040,month:9},rateAdjustment:-0.2}],prepayments:[]}}];
p.selectedPurchasePlanId='plan';p.purchasePlan=structuredClone(p.purchasePlans[0].plan);
const seed=JSON.stringify(p),q=JSON.stringify;
const folder='tmp/property41-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(id='b'){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/property?propertyId='+id});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-plan-property41 .v2-card")','loaded '+id);}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
const val=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)}).value`);
const fill=async(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
const click=text=>b.evaluate(`[...document.querySelectorAll('.v2-plan-property41 button')].find(e=>e.textContent.trim()===${q(text)}).click()`);
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("property41-seed")){localStorage.setItem('rei-portfolio-v2',${q(seed)});sessionStorage.setItem("property41-seed","1");}`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('.v2-plan-property41');
   const rows=[...root.querySelectorAll('.v2-plan41-label-row')].map(row=>{
    const link=row.querySelector('.v2-textlink'),input=row.closest('.v2-field').querySelector('input');
    return{label:row.textContent.trim(),linkY:link?.getBoundingClientRect().y,inputY:input.getBoundingClientRect().y};});
   const note=root.querySelector('.v2-note.warning')?.textContent??'';
   const scope=root.querySelector('.v2-plan41-scope')?.textContent??'';
   const actions=[...root.querySelectorAll(':scope > .v2-actions .v2-button')].map(e=>{const r=e.getBoundingClientRect();return{text:e.textContent.trim(),y:r.y,width:r.width};});
   const actionsBox=root.querySelector(':scope > .v2-actions').getBoundingClientRect();
   const grid=root.querySelector('.v2-card .v2-grid.two');
   const controls=document.querySelector('[data-connected-page]')?.textContent??'';
   return{rows,note,scope,actions,actionsWidth:actionsBox.width,
    columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    cash:root.querySelector('input[aria-label="初期自己負担（1件目も編集可）"]').value,
    buyType:root.querySelector('input[aria-label="購入年月"]').type,
    saleType:root.querySelector('input[aria-label="売却年月"]').type,
    hasAutosave:controls.includes('自動保存'),
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  assert.equal(info.buyType,'month','native month input '+width);
  assert.equal(info.saleType,'month','native month input '+width);
  assert.equal(info.rows.length,2,'two reset label rows '+width);
  for(const row of info.rows)assert.ok(row.linkY<row.inputY,'reset link in label row above input: '+row.label+' '+width);
  assert.ok(info.note.includes('登録値480万円の内訳は、頭金300万円、購入諸費用150万円、不動産取得税30万円です'),'real breakdown '+width+': '+info.note);
  assert.ok(info.note.includes('借入元本は変わりません'),'principal explanation '+width);
  assert.ok(info.scope.includes('この購入計画だけの設定')&&info.scope.includes('個別物件の入力値は参照し、計画固有の変更は分けて保存します'),'scope explanation '+width);
  assert.ok(info.hasAutosave,'autosave/data controls kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  assert.deepEqual(info.actions.map(x=>x.text),['個別シミュレーションを確認','プランから外す','この計画に保存'],'actions '+width);
  if(width===480){
   assert.equal(info.columns,1,'480 one column');
   assert.ok(info.actions[1].y>info.actions[0].y+10&&info.actions[2].y>info.actions[1].y+10,'480 actions stacked');
   for(const a of info.actions)assert.ok(Math.abs(a.width-info.actionsWidth)<2,'480 action full width '+a.text);
  }else assert.equal(info.columns,2,'1440 two columns');
  await shot('initial',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }
 // interactions at 1440
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();
 await fill('購入年月','2031-07');
 await fill('売却年月','2041-08');
 await fill('初期自己負担（1件目も編集可）','1,234');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.items[1].initialCash===12340000','grouped cash autosaved');
 await fill('初期自己負担（1件目も編集可）','1234');
 await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="初期自己負担（1件目も編集可）"]');e.focus();e.blur();})()`);
 await b.wait('document.querySelector(\'input[aria-label="初期自己負担（1件目も編集可）"]\').value==="1,234"','cash regrouped on blur');
 let saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.equal(saved.purchasePlans[0].plan.items[1].year,2031);
 assert.deepEqual(saved.purchasePlans[0].plan.items[1].saleDate,{year:2041,month:8});
 assert.deepEqual(saved.properties.map(x=>x.facts),p.properties.map(x=>x.facts),'original facts unchanged');
 // reset to registered values
 await click('登録値に戻す');
 await click('登録済みの売却条件に戻す');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.items[1].initialCash===null','cash reset to registered');
 saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.equal(saved.purchasePlans[0].plan.items[1].saleDate,null,'sale reset to registered');
 assert.equal(await val('初期自己負担（1件目も編集可）'),'480','registered cash shown after reset');
 // reload persistence
 await go();
 await b.wait('document.querySelector(\'input[aria-label="購入年月"]\')?.value==="2031-07"','reload persisted');
 // purchased property: readonly maintained, total-only breakdown not fabricated
 await go('a');
 const purchased=await b.evaluate(`(()=>{
  const root=document.querySelector('.v2-plan-property41');
  const get=l=>root.querySelector('input[aria-label="'+l+'"]');
  return{buy:get('購入年月').readOnly,rate:get('金利優遇（元の金利から差引）').readOnly,
   cash:get('初期自己負担（1件目も編集可）').readOnly,cashValue:get('初期自己負担（1件目も編集可）').value,
   select:root.querySelector('select[aria-label="参照方法"]').disabled,
   note:root.querySelector('.v2-note.warning')?.textContent??''};})()`);
 assert.ok(purchased.buy&&purchased.rate&&purchased.cash&&purchased.select,'purchased readonly maintained');
 assert.equal(purchased.cashValue,'500','purchased total shown');
 assert.ok(purchased.note.includes('登録値は合計500万円のみで、頭金・購入諸費用の内訳は登録されていません'),'no fabricated breakdown: '+purchased.note);
 await shot('purchased',1440);
 // remove B from plan only
 await go();
 await b.evaluate('window.confirm=()=>true');
 await click('プランから外す');
 await b.wait('location.pathname==="/v2/purchase-plan"','remove route');
 saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.equal(saved.purchasePlans[0].plan.items.length,1,'removed from plan');
 assert.equal(saved.properties.length,2,'registered property kept');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records},null,2));
 console.log('PASS screen41 alignment: label-row reset links, native month inputs, grouped cash, real registered breakdown (300+150+30=480) and total-only purchased note, scope explanation, 480 stacked full-width actions, autosave/reset/reload, purchased readonly, plan-only remove.');
}finally{b.close();}
