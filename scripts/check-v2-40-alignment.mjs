import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio');
const p=normalizePortfolio(undefined);
p.purchasePlans=[
 {id:'a',name:'保存プランA',plan:{forecast:'optimistic',items:[{propertyId:p.selectedId,year:2027,month:1,initialCash:123456,rateAdjustment:-0.2}],prepayments:[]}},
 {id:'b',name:'保存プランB',plan:{forecast:'pessimistic',items:[],prepayments:[]}}];
p.selectedPurchasePlanId='a';
const seed=JSON.stringify(p),q=JSON.stringify;
const folder='tmp/plans40-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
const clickText=t=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('.v2-plan-management40 button')].find(e=>e.textContent.trim()===${q(t)});if(!e)throw Error('missing button '+${q(t)});e.click();})()`);
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/plans'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-plan40-table-scroll")','loaded');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("plans40-seed")){localStorage.setItem('rei-portfolio-v2',${q(seed)});sessionStorage.setItem("plans40-seed","1");}`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('.v2-plan-management40');
   const heads=[...root.querySelectorAll('.v2-plan40-table-scroll th')].map(e=>e.textContent.trim());
   const btns=[...root.querySelectorAll('.v2-plan40-actions .v2-button')].map(e=>{const r=e.getBoundingClientRect();return{text:e.textContent.trim(),x:r.x,y:r.y,width:r.width};});
   const actions=root.querySelector('.v2-plan40-actions').getBoundingClientRect();
   const scroll=root.querySelector('.v2-plan40-table-scroll');
   const ths=[...scroll.querySelectorAll('th')].map(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:r.width};});
   const sr=scroll.getBoundingClientRect();
   const heading=root.querySelector('.v2-page-heading');
   const band=[...root.querySelectorAll('.v2-note')].find(e=>e.textContent.includes('プランを切り替えても、物件の基本条件は共通です'));
   const editor=[...root.querySelectorAll('.v2-card')].find(e=>e.textContent.includes('新規作成・複製'));
   const controls=document.querySelector('[data-connected-page]')?.textContent??'';
   return{heads,btns,actionsWidth:actions.width,overflowX:getComputedStyle(scroll).overflowX,
    scrollWidth:scroll.scrollWidth,clientWidth:scroll.clientWidth,ths,scrollLeft:sr.left,scrollRight:sr.right,
    headingMarginTop:getComputedStyle(heading).marginTop,
    title:root.querySelector('h1')?.textContent.trim(),
    selected:!!root.querySelector('[aria-label="選択中"]'),
    bandAfterEditor:!!band&&!!editor&&!!(editor.compareDocumentPosition(band)&Node.DOCUMENT_POSITION_FOLLOWING),
    hasAutosave:controls.includes('自動保存'),
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1,
    tableText:scroll.textContent};
  })()`);
  assert.equal(info.title,'購入プランを管理','title '+width);
  assert.deepEqual(info.heads,['プラン名','物件数','試算期間','操作'],'4 columns, no update date '+width);
  assert.ok(!info.tableText.includes('更新日')&&!info.tableText.includes('未記録'),'no fabricated update date '+width);
  assert.ok(info.selected,'selected marker '+width);
  assert.equal(info.headingMarginTop,'28px','top margin '+width);
  assert.equal(info.overflowX,'scroll','always-visible horizontal scrollbar '+width);
  assert.ok(info.bandAfterEditor,'common-conditions band after editor '+width);
  assert.ok(info.hasAutosave,'autosave/data controls kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  assert.deepEqual(info.btns.map(x=>x.text),['＋ 新規プラン','現在のプランを複製'],'actions '+width);
  if(width===480){
   assert.ok(info.btns[1].y>info.btns[0].y+10,'480 actions stacked vertically');
   for(const btn of info.btns)assert.ok(Math.abs(btn.width-info.actionsWidth)<2,'480 action full width '+btn.text);
   assert.ok(info.scrollWidth>info.clientWidth,'480 table scrolls horizontally');
   assert.ok(info.ths[0].width>=380,'480 plan-name column wide: '+info.ths[0].width);
   assert.ok(info.ths[1].left>=info.scrollRight-24,'480 only plan name visible initially');
  }else{
   assert.ok(Math.abs(info.btns[0].y-info.btns[1].y)<2,'1440 actions in one row');
  }
  await shot('initial',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }
 // interactions at 1440
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();
 // rename via table input (autosave)
 await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="保存プランBのプラン名"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'保存プランB改');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans.find(x=>x.id==="b").name==="保存プランB改"','rename autosaved');
 // duplicate current plan
 await clickText('現在のプランを複製');
 await clickText('別プランとして保存');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans.length===3','duplicate saved');
 let saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.deepEqual(saved.purchasePlans[2].plan,p.purchasePlans[0].plan,'duplicate copies plan exactly');
 assert.equal(saved.properties.length,p.properties.length,'duplicate adds no property');
 // new empty plan
 await clickText('＋ 新規プラン');
 await clickText('別プランとして保存');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans.length===4','new plan saved');
 saved=await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
 assert.equal(saved.purchasePlans[3].plan.items.length,0,'new plan is empty');
 // reload persistence
 const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.reload');
 await b.wait('performance.timeOrigin!=='+old+'&&document.querySelectorAll(".v2-plan40-table-scroll tbody tr").length===4','reload keeps plans');
 // delete last plan
 await b.evaluate(`window.confirm=()=>true;[...document.querySelectorAll('.v2-plan40-table-scroll tbody tr')][3].querySelectorAll('button')[2].click()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).purchasePlans.length===3','delete saved');
 // open (switch) plan B
 await b.evaluate(`[...document.querySelectorAll('.v2-plan40-table-scroll tbody tr')][1].querySelectorAll('button')[0].click()`);
 await b.wait('location.pathname==="/v2/purchase-plan"','open navigates to 04');
 assert.equal(await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2")).selectedPurchasePlanId'),'b','switch saved');
 records.push({name:'interactions',note:'rename autosave, duplicate exact, new empty, reload, delete, open/switch'});
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
 console.log('PASS plans40 1440/480: heading margin, 480 full-width stacked actions, 4-column table without update date, 480 wide plan-name column with always-visible scrollbar, common-conditions band with autosave kept, rename/duplicate/new/reload/delete/switch. SVG not checked (sparse).');
}finally{b.close();}
