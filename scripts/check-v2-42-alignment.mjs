import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);
portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2027,month:5}}],prepayments:[
 {id:'owner',targetPropertyId:'initial-property',funding:'owner',year:2026,month:12,amount:120000},
 {id:'sale',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'sale',year:2026,month:12,amount:null},
 {id:'rent',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'rent',year:2026,month:12,amount:null},
 {id:'legacy',targetPropertyId:'initial-property',funding:'property',sourcePropertyId:'source',propertySource:'scheduled',year:2028,month:3,amount:123456,repeat:true,endYear:2028,endMonth:6}]};
portfolio.purchasePlans=[{id:'plan',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='plan';portfolio.purchasePlan=structuredClone(plan);
const seed=JSON.stringify(portfolio),q=JSON.stringify;
const folder='tmp/prepayment42-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/transfers'});await b.wait('performance.timeOrigin!=='+old+'&&document.querySelectorAll(".v2-prepayment42-live .v2-prepayment-card").length===4','loaded');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
const click=text=>b.evaluate(`[...document.querySelectorAll('.v2-prepayment-page button')].find(e=>e.textContent.trim()===${q(text)}).click()`);
const fill=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input,select')].find(e=>e.getAttribute('aria-label')===${q(label)});if(e.tagName==='SELECT'){Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("prepayment42-seed")){localStorage.setItem('rei-portfolio-v2',${q(seed)});localStorage.setItem('rei-projection-v1',${q(JSON.stringify(settings))});sessionStorage.setItem("prepayment42-seed","1");}`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('.v2-prepayment42-live');
   const card=root.querySelectorAll('.v2-prepayment-card')[1];
   const direction=card.querySelector('.v2-prepayment-direction');
   const arrow=direction.querySelector(':scope > span');
   const fields=[...direction.querySelectorAll('.v2-field')].map(e=>e.getBoundingClientRect());
   const readonly=direction.querySelector('.v2-input-wrap.readonly');
   const breakdown=card.querySelector('.v2-prepayment-breakdown');
   const summary=breakdown.querySelector('summary');
   const add=root.querySelector(':scope > .v2-prepayment-add');
   const actions=root.querySelector(':scope > .v2-actions');
   const buttons=[...actions.querySelectorAll('.v2-button')].map(e=>{const r=e.getBoundingClientRect();return{text:e.textContent.trim(),width:r.width,y:r.y};});
   const grid=card.querySelector('.v2-grid.two');
   return{
    pageX:root.getBoundingClientRect().x,
    method:root.querySelector('select[aria-label="返済方式"]').selectedOptions[0].textContent,
    methodNote:root.querySelector('.v2-prepayment-method-note')?.textContent??'',
    hints:[...root.querySelectorAll('.v2-prepayment-candidate-hint')].map(e=>e.textContent),
    targetOptions:[...card.querySelector('select[aria-label="繰上返済2 返済先の物件"]').options].map(o=>o.textContent),
    sourceOptions:[...card.querySelector('select[aria-label="繰上返済2 資金元の物件"]').options].map(o=>o.textContent),
    readonlyBg:getComputedStyle(readonly).backgroundColor,
    gridMargin:getComputedStyle(grid).marginTop,
    columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    arrowTransform:getComputedStyle(arrow).transform,
    fieldYs:fields.map(r=>r.y),
    summaryListStyle:getComputedStyle(summary).listStyleType,
    summaryAfter:getComputedStyle(summary,'::after').content,
    breakdownOpen:breakdown.open,
    addGap:actions.getBoundingClientRect().y-add.getBoundingClientRect().bottom,
    buttons,actionsWidth:actions.getBoundingClientRect().width,
    text:root.textContent,
    help:document.querySelector('a[href="/v2/help"]')?.textContent??'',
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  assert.equal(info.method,'返済額軽減型','repayment type kept '+width);
  assert.ok(info.methodNote.includes('返済期限（完済予定）は変えず')&&info.methodNote.includes('毎月の返済額を見直します'),'method explanation '+width);
  assert.ok(info.hints.some(h=>h.includes('候補はこの購入計画に登録した物件です')),'target candidate hint '+width+': '+info.hints);
  assert.ok(info.hints.some(h=>h.includes('候補は返済先を除く、この購入計画に登録した物件です')),'source candidate hint '+width);
  assert.deepEqual(info.targetOptions,['未選択','返済先','資金元'],'target candidates are registered properties '+width);
  assert.deepEqual(info.sourceOptions,['未選択','資金元'],'source candidates exclude target '+width);
  assert.equal(info.readonlyBg,'rgb(238, 246, 241)','readonly light green '+width+': '+info.readonlyBg);
  assert.equal(info.gridMargin,'12px','tighter field spacing '+width);
  assert.equal(info.summaryListStyle,'none','native marker hidden '+width);
  assert.ok(info.summaryAfter.includes('⌄'),'right-end closed mark '+width+': '+info.summaryAfter);
  assert.equal(info.breakdownOpen,false,'breakdown initially closed '+width);
  assert.ok(info.addGap>=20,'spacing between add and save actions '+width+': '+info.addGap);
  assert.ok(info.text.includes('有効な変更は自動保存されます')&&info.text.includes('キャンセルは保存済みデータを再読込し'),'autosave/cancel explanation kept '+width);
  assert.ok(info.help.includes('使い方'),'help kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  assert.deepEqual(info.buttons.map(x=>x.text),['この購入計画に保存','キャンセル','購入計画へ戻る'],'bottom buttons '+width);
  if(width===480){
   assert.ok(Math.abs(info.pageX-24)<1.5,'480 side margin 24px: '+info.pageX);
   assert.equal(info.columns,1,'480 one column');
   assert.ok(info.arrowTransform!=='none','480 arrow rotated down: '+info.arrowTransform);
   assert.ok(info.fieldYs[1]>info.fieldYs[0]+10,'480 direction stacked vertically');
   for(const btn of info.buttons)assert.ok(btn.width<info.actionsWidth-40,'480 button content width '+btn.text+': '+btn.width+'/'+info.actionsWidth);
  }else{
   assert.equal(info.columns,2,'1440 two columns');
   assert.ok(Math.abs(info.fieldYs[1]-info.fieldYs[0])<2,'1440 direction side by side');
  }
  await shot('initial',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }
 // interactions at 1440: breakdown open, candidate change, add/delete, autosave/reload
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();
 await b.evaluate(`document.querySelectorAll('.v2-prepayment-card')[1].querySelector('.v2-prepayment-breakdown summary').click()`);
 await b.wait(`document.querySelectorAll('.v2-prepayment-card')[1].querySelector('.v2-prepayment-breakdown').open`,'breakdown opens');
 const openMark=await b.evaluate(`getComputedStyle(document.querySelectorAll('.v2-prepayment-card')[1].querySelector('.v2-prepayment-breakdown summary'),'::after').content`);
 assert.ok(openMark.includes('⌃'),'right-end open mark: '+openMark);
 assert.ok(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card')[1].querySelector('.v2-prepayment-breakdown tbody').textContent.includes('他の返済先への充当済み額')`),'breakdown rows shown');
 await shot('breakdown-open',1440);
 // change funding kind sale -> rent and back (other-source states), autosaved
 await fill('繰上返済2 他物件から充当する資金','rent');
 await b.wait(`JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.prepayments[1].propertySource==='rent'`,'kind change autosaved');
 assert.ok(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card')[1].textContent.includes('完済翌月')`),'rent state shown');
 await fill('繰上返済2 他物件から充当する資金','sale');
 await b.wait(`JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.prepayments[1].propertySource==='sale'`,'kind restored');
 // owner amount edit autosave + reload
 await fill('繰上返済1 1回の返済額','15.5');
 await b.wait(`JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.prepayments[0].amount===155000`,'amount autosaved');
 await go();
 await b.wait(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='繰上返済1 1回の返済額')?.value==='15.5'`,'reload persisted');
 // add then delete
 await click('＋ 繰上返済を追加');
 await b.wait(`document.querySelectorAll('.v2-prepayment-card').length===5`,'add card');
 await click('繰上返済5を削除');
 await b.wait(`document.querySelectorAll('.v2-prepayment-card').length===4`,'delete card');
 await b.wait(`JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans[0].plan.prepayments.length===4`,'delete autosaved');
 const saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.deepEqual(saved.properties.map(x=>x.facts),portfolio.properties.map(x=>x.facts),'original properties unchanged');
 assert.deepEqual(saved.purchasePlans[0].plan.prepayments[3],plan.prepayments[3],'legacy scheduled retained');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records},null,2));
 console.log('PASS screen42 alignment: 480 side margin 24px, repayment-reduction explanation, candidate hints from registered properties, light-green readonly, tighter spacing, 480 downward arrow stacked, right-end breakdown mark open/close, add/actions spacing, 480 content-width buttons, autosave/cancel/help kept, kind change, add/delete, reload, legacy retained, view does not write.');
}finally{b.close();}
