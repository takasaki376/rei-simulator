import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
// Screen 48 (new) purchase conditions. Not the help screen 48 (/v2/help).
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await m.load('calculator'),{newManagementCompany}=await m.load('management');
const projection={...defaultProjection,startYear:2027,horizon:10,saleAfterMonths:120};
let portfolio=normalizePortfolio(null,{...defaultProperty,name:'48購入条件検証',rent:107500,management:12345,reserve:23456},2027,projection);
portfolio.managementCompanies=[{...newManagementCompany('a','保証提供会社48'),equipmentWarranty:{provided:true,amount:12000,period:'year',coverage:[{targetId:'aircon',mode:'limited',limit:100000}]}}];
const entry=portfolio.properties[0];entry.managementCompanyId='a';
entry.facts={...entry.facts,constructionYear:2020,constructionMonth:4,
 purchaseTerms:{date:'2027-06-16',rate:1.5,initialCash:12345678},
 repairEnrollment:{enabled:false},
 managementFeePlan:{enabled:true,periods:[{id:'m1',startMonth:'2027-06',endMonth:null,monthlyAmount:12345}]},
 reserveContributionPlan:{enabled:true,periods:[]}};
portfolio=normalizePortfolio(portfolio);
const profile={...defaultProfile};
const folder='tmp/purchase48-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck();
const setInput=async(label,value)=>{await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)throw Error('missing '+${JSON.stringify(label)});e.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur();})()`);await delay(200);};
const saved=async()=>b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts');
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('48pc-align-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(profile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('48pc-align-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-conditions`});
 await b.wait('!!document.querySelector("[data-purchase-conditions]")','48 purchase conditions normal');
 const before=await b.evaluate('JSON.stringify({...localStorage})');
 const records=[];
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:false});
  await b.evaluate('scrollTo(0,0)');await delay(100);
  const d=await b.evaluate(`(()=>{const root=document.querySelector('.v2-purchase48');const rect=e=>{const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,width:r.width}};
   const byLabel=l=>[...root.querySelectorAll('input,select')].find(e=>e.getAttribute('aria-label')===l);
   const cards=[...root.querySelectorAll(':scope>.v2-card')];
   return{text:root.innerText,bodyText:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,innerWidth,
   marginLeft:getComputedStyle(root).marginLeft,
   cardTitles:cards.map(c=>c.querySelector('h2')?.textContent.trim()),
   firstCard:rect(cards[0]),date:rect(byLabel('購入年月日').closest('.v2-input-wrap')),rate:rect(byLabel('購入時の確定金利')),cash:rect(byLabel('購入時の初期自己負担合計')),
   cashValue:byLabel('購入時の初期自己負担合計').value,rateValue:byLabel('購入時の確定金利').value,
   lead:root.querySelector('.v2-purchase48-lead')?.textContent.trim(),leadInNote:!!root.querySelector('.v2-purchase48-lead')?.closest('.v2-note'),
   warrantySelect:rect(byLabel('設備故障の保証への加入')),warrantyDate:rect(byLabel('設備保証の加入年月日')),
   warrantyPanel:rect(root.querySelector('[data-property-warranty-enrollment] .v2-maintenance-panel')),
   warrantyValue:byLabel('設備故障の保証への加入').value,
   summaries:[...root.querySelectorAll('.reserve-contribution-editor>summary')].map(e=>e.textContent.trim())};})()`);
  assert.ok(d.scrollWidth<=d.innerWidth+1,'no page overflow '+width);
  assert.ok(d.bodyText.includes('使い方'),'help kept '+width);
  assert.ok(d.text.includes('48購入条件検証'),'property name '+width);
  assert.deepEqual(d.cardTitles,['購入時の確定情報','設備保証の加入予定','管理組合の管理費：確定月額と変更期間','管理組合の修繕積立金：将来の支払計画','管理費・修繕積立金の上昇リスク'],'card order, risk card last '+width);
  // N01 full-width date, explanation plain (not tinted note), rate/cash two columns
  assert.ok(d.date.width>d.firstCard.width*0.8,'date full width '+width+': '+JSON.stringify(d.date)+' card '+d.firstCard.width);
  assert.ok(d.lead.includes('購入日を登録すると')&&!d.leadInNote,'lead explanation outside note '+width);
  assert.equal(d.cashValue,'1,234.5678','initial cash grouped '+width);
  assert.equal(d.rateValue,'1.5','rate value '+width);
  if(width===1440)assert.ok(Math.abs(d.rate.top-d.cash.top)<2&&d.cash.left>d.rate.left,'rate/cash two columns');
  else{assert.ok(d.cash.top>d.rate.top,'rate/cash stacked 480');assert.equal(d.marginLeft,'8px','480 side margin (16+8=24)');}
  // N02 warranty vertical, company panel below, not enrolled state
  assert.ok(d.warrantyDate.top>d.warrantySelect.bottom-1,'warranty fields vertical '+width);
  assert.ok(d.warrantyPanel.top>d.warrantyDate.bottom-1,'company panel below '+width);
  assert.equal(d.warrantyValue,'self','not enrolled '+width);
  assert.ok(d.text.includes('保証提供会社48')&&d.text.includes('会社の設備保証料'),'company reference '+width);
  assert.equal(d.summaries.length,2,'two period editors '+width);
  const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
  const file=`${folder}/normal-${width}.png`;fs.writeFileSync(file,Buffer.from(shot.data,'base64'));
  records.push({width,file,cardTitles:d.cardTitles});
 }
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before,'viewing does not write storage');
 // interactions at 1440
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
 await setInput('購入年月日','2027-07-01');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.purchaseTerms?.date==="2027-07-01"','date autosaved');
 await setInput('購入時の初期自己負担合計','2,000');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.purchaseTerms?.initialCash===20000000','grouped cash autosaved');
 await setInput('購入時の確定金利','0');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.purchaseTerms?.rate===0','zero rate kept as confirmed value');
 // warranty: future enrollment
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="設備故障の保証への加入"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'insured');s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await delay(200);
 await setInput('設備保証の加入年月日','2035-01-10');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEnrollment?.enabled===true&&JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.repairEnrollment?.startDate==="2035-01-10"','future enrollment autosaved');
 // period editors: open both
 await b.evaluate(`[...document.querySelectorAll('.reserve-contribution-editor>summary')].forEach(e=>{if(!e.parentElement.open)e.click();})`);
 await delay(200);
 const periodText=await b.evaluate('document.querySelector(".v2-purchase48").innerText');
 assert.ok(periodText.includes('期間は未登録です'),'reserve no periods state');
 const mgmtAmount=await b.evaluate(`document.querySelector('input[aria-label="管理費計画 1 月額"]').value`);
 assert.equal(mgmtAmount,'12,345','management amount grouped');
 // management: add period with comma amount
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes('管理費の変更期間を追加')).click()`);
 await delay(200);
 await setInput('管理費計画 2 開始年月','2030-01');
 await setInput('管理費計画 2 月額','15,000');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan.periods.length===2&&JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan.periods[1].monthlyAmount===15000','management period added');
 // overlap error: first period end beyond second start
 await setInput('管理費計画 1 終了年月','2035-12');
 await delay(200);
 assert.ok((await b.evaluate('document.querySelector(".v2-purchase48").innerText')).includes('重なっています'),'overlap error shown');
 let facts=await saved();
 assert.notEqual(facts.managementFeePlan.periods[0].endMonth,'2035-12','overlap not saved');
 await setInput('管理費計画 1 終了年月','2029-12');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan.periods[0].endMonth==="2029-12"','overlap fixed and saved');
 // blank amount error, not saved
 await setInput('管理費計画 2 月額','');
 await delay(200);
 assert.ok((await b.evaluate('document.querySelector(".v2-purchase48").innerText')).includes('確認してください'),'blank amount error');
 facts=await saved();assert.equal(facts.managementFeePlan.periods[1].monthlyAmount,15000,'blank amount not saved');
 await setInput('管理費計画 2 月額','0');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementFeePlan.periods[1].monthlyAmount===0','zero confirmed amount saved');
 // reserve: add period, zero amount, then delete
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes('修繕積立金の期間を追加')).click()`);
 await delay(200);
 await setInput('修繕積立金計画 1 開始年','2030');
 await setInput('修繕積立金計画 1 終了年','2035');
 await setInput('修繕積立金計画 1 月額','23,456');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.reserveContributionPlan.periods[0]?.monthlyAmount===23456','reserve period added');
 const reserveAmount=await b.evaluate(`document.querySelector('input[aria-label="修繕積立金計画 1 月額"]').value`);
 assert.equal(reserveAmount,'23,456','reserve amount grouped after blur');
 await b.evaluate(`(()=>{const rows=[...document.querySelectorAll('.reserve-contribution-editor')][1].querySelectorAll('tbody tr');rows[0].querySelector('button').click();})()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.reserveContributionPlan.periods.length===0','reserve period deleted');
 // risk toggle autosave
 await b.evaluate(`document.querySelector('input[aria-label="管理費の上昇リスクを計上する"]').click()`);
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.managementIncreaseRiskEnabled===false','risk toggle autosaved');
 // reload persistence
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-conditions`});
 await b.wait('!!document.querySelector("[data-purchase-conditions]")','reload');
 facts=await saved();
 assert.equal(facts.purchaseTerms.date,'2027-07-01','date persisted');
 assert.equal(facts.purchaseTerms.initialCash,20000000,'cash persisted');
 assert.equal(facts.repairEnrollment.startDate,'2035-01-10','enrollment persisted');
 assert.equal(facts.managementFeePlan.periods.length,2,'management periods persisted');
 // no-offer state
 await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.managementCompanies[0].equipmentWarranty.provided=false;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));})()`);
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-conditions`});
 await b.wait('document.querySelector("[data-purchase-conditions]")?.innerText.includes("提供していません")','no-offer state');
 const noOffer=await b.evaluate('document.querySelector(".v2-purchase48").innerText');
 assert.ok(noOffer.includes('保証料0円・補償なし'),'no-offer zero fee text');
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records},null,2));
 console.log('PASS screen48 purchase-conditions alignment: 1440/480 full-width date and lead, rate/cash columns and grouped input, vertical warranty fields with company panel below (not enrolled/future/no-offer), period editors order with risk card last, grouped period amounts, add/delete, overlap and blank errors not saved, zero confirmed values, autosave and reload, help kept, no viewing writes.');
}finally{b.close();}
