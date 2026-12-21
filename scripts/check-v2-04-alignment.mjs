import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startAuditBrowser} from './lib/audit-browser.mjs';
import {fixture,settings,profile} from './lib/purchase04-fixture.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

const modules=createTypeScriptModules(),{calculateV2PurchaseResults}=await modules.load('v2PurchaseResults');
const files=fs.readdirSync('ui').filter(file=>/^04-.*\.svg$/.test(file)).sort();
assert.equal(files.length,58);
fs.mkdirSync('tmp/align04/states',{recursive:true});
const b=await startAuditBrowser(),records=[];let seed;
const choice=async(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)throw Error('Missing select '+${JSON.stringify(label)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
const click=async(text)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('.v2-purchase04 button')].find(e=>e.textContent===${JSON.stringify(text)});if(!e)throw Error('Missing button '+${JSON.stringify(text)});e.click();})()`);
const type=async(label,text)=>{
 await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)throw Error('Missing input '+${JSON.stringify(label)});e.scrollIntoView({block:'center'});e.focus();e.select();})()`);
 await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 await b.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 if(text)await b.cdp('Input.insertText',{text});
};
const ready=()=>b.wait(`!!document.querySelector('[data-calculation=ready]')`,'ready');
try{
 await b.cdp('Page.enable');
 for(const [i,file] of files.entries()){
  const {portfolio,actions}=fixture(file),width=Number(file.match(/-(\d+)\.svg$/)[1]);
  const expected=calculateV2PurchaseResults({portfolio,profile,projection:settings},portfolio.purchasePlan);
  if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});
  seed=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.addEventListener('beforeunload',e=>e.stopImmediatePropagation(),true);if(location.protocol==='http:'){localStorage.clear();localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(profile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});}window.__errors=[];window.__states=[];addEventListener('error',e=>__errors.push(e.message));new MutationObserver(()=>{const s=document.querySelector('.v2-plan-results');if(s){const state=s.getAttribute('data-result-status')||s.getAttribute('data-calculation');if(__states.at(-1)!==state)__states.push(state);}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-result-status','data-calculation']});` })).identifier;
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-plan`});
  await b.wait(`!!document.querySelector('.v2-purchase04')`,'screen');
  if(expected.result)await ready();else await b.wait(`!!document.querySelector('[data-result-status=${portfolio.purchasePlan.items.length?'error':'empty'}]')`,'unavailable');
  const before=await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`);
  for(const a of actions){
   if(a.kind==='accordion')await b.evaluate(`[...document.querySelectorAll('.v2-purchase04-property')].forEach(e=>e.open=${a.open})`);
   if(a.kind==='mode')await click(a.text);
   if(a.kind==='checkbox')await b.evaluate(`(()=>{const e=[...document.querySelectorAll('.v2-plan-results label')].find(e=>e.textContent.includes(${JSON.stringify(a.text)}))?.querySelector('input');if(!e)throw Error('Missing checkbox');if(e.checked!==${a.checked})e.click();})()`);
   if(a.kind==='year')await choice('内訳を見る年',String(a.year));
   if(a.kind==='hover'){
    await b.evaluate(`document.querySelector('[data-year="${a.year}"]').dispatchEvent(new PointerEvent('pointerover',{bubbles:true}))`);
    assert.equal(await b.evaluate(`document.querySelector('[data-hover-year]')?.getAttribute('data-hover-year')`),String(a.year));
   }
   if(a.kind==='classificationDetails'){
    await b.evaluate(`document.querySelector('.v2-plan-money details').open=true`);
    assert.ok(await b.evaluate(`document.querySelectorAll('.v2-plan-money tbody tr').length>0`));
   }
   if(a.kind==='select'){
    for(const label of ['使用する予測','購入する物件','金利優遇'])await b.evaluate(`document.querySelector('select[aria-label="${label}"]').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}))`);
    assert.equal(await b.evaluate(`document.querySelectorAll('[role=listbox]').length`),3);
    assert.equal(await b.evaluate(`document.querySelector('[aria-label="金利優遇の候補"]').children.length`),11);
   }
   if(a.kind==='calendar'){
    for(const label of ['購入年月','売却年月（月末）'])await b.evaluate(`document.querySelector('[aria-label="${label}をカレンダーで選択"]').click()`);
    assert.equal(await b.evaluate(`document.querySelectorAll('.v2-month-calendar').length`),2);
    assert.equal(await b.evaluate(`document.querySelectorAll('.v2-plan-months button').length`),24);
   }
   if(a.kind==='invalidCash'){
    await choice('初期自己負担の指定方法','manual');await type('初期自己負担','-20');await type('購入年月','2027/13');
    await b.wait(`document.querySelector('[data-result-status=incomplete]')?.textContent.includes('1〜12')`,'invalid result');
    assert.equal(await b.evaluate(`document.querySelector('input[aria-label="購入年月"]').value`),'2027/13');
    assert.match(await b.evaluate(`document.querySelector('.v2-plan-results').textContent`),/1〜12/);
    assert.match(await b.evaluate(`document.querySelector('.v2-plan-results').textContent`),/0以上/);
   }
   if(a.kind==='missingMonth'){
    await type('購入年月','');await b.wait(`!!document.querySelector('[data-result-status=incomplete]')`,'missing month');
    assert.match(await b.evaluate(`document.querySelector('.v2-purchase04-property summary').innerText`),/未設定/);
    assert.equal(await b.evaluate(`document.querySelector('input[aria-label="購入時点の築年数"]').value`),'未判定');
   }
   if(a.kind==='saving'){
    await choice('金利優遇','-0.1');assert.match(await b.evaluate(`document.querySelector('.v2-plan-save [role=status]').textContent`),/保存中/);
   }
   if(a.kind==='saveFailure'){
    await b.evaluate(`Storage.prototype.setItem=function(){throw new DOMException('alignment quota','QuotaExceededError')}`);
    await choice('金利優遇','-0.2');await b.wait(`document.querySelector('.v2-plan-save [role=status]').textContent.includes('保存できませんでした')`,'save failure');
   }
   if(a.kind==='conflict'){
    await choice('金利優遇','-0.1');await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.purchasePlans[0].plan.items[0].rateAdjustment=-0.3;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));})()`);
    await b.wait(`document.querySelector('.v2-plan-save [role=status]').textContent.includes('別の画面で変更されています')`,'conflict');
   }
   if(a.kind==='unavailableResultState'&&/結果未算出|結果更新中/.test(file)){
    const states=await b.evaluate('window.__states');assert.ok(states.includes('uncomputed'),'initial pending state observed');
    if(file.includes('結果更新中')){await choice('金利優遇','-0.1');await ready();assert.ok((await b.evaluate('window.__states')).includes('updating'),'update pending state observed');}
   }
  }
  if(!/入力エラー|入力不足|保存できません|別の画面/.test(file)&&expected.result)await ready();
  const zero=file.includes('算定済み全額0円');
  if(zero){assert.deepEqual(await b.evaluate(`[...document.querySelectorAll('.v2-plan-results .v2-metric strong')].map(e=>e.textContent)`),['0円','0円','0円']);assert.ok(await b.evaluate(`[...document.querySelectorAll('.v2-plan-money strong')].every(e=>e.textContent==='0 円')`));}
  if(file.includes('購入日と金利')){assert.equal(await b.evaluate(`document.querySelector('input[aria-label="金利（購入時の確定値）"]').value`),'1.8');assert.equal(await b.evaluate(`!!document.querySelector('.v2-purchase04-property').querySelector('select[aria-label="金利優遇"]')`),false);assert.equal(await b.evaluate(`!!document.querySelector('.v2-purchase04-property').querySelector('select[aria-label="初期自己負担の指定方法"]')`),false);}
  if(file.includes('充当額0円'))assert.ok(await b.evaluate(`[...document.querySelectorAll('.v2-plan-payment')].every(e=>e.querySelector('.v2-warning'))`),'all zero transfers explain why');
  if(file.includes('繰上返済なし'))assert.deepEqual(expected.result.rows.map(r=>r.cashFlow),expected.result.withoutPrepayment.map(r=>r.cashFlow));
  if(!actions.some(a=>['invalidCash','missingMonth','saving','saveFailure','conflict','unavailableResultState'].includes(a.kind)))assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),before,'display-only actions do not save');
  assert.equal(await b.evaluate(`document.querySelectorAll('.v2-plan-footer a').length`),5);
  assert.ok(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),'no page overflow '+file);
  assert.ok(await b.evaluate(`[...document.querySelectorAll('.v2-plan-chart-scroll')].every(e=>e.scrollWidth<=e.clientWidth+1)`),'full chart fits '+file);
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  await b.evaluate('document.fonts.ready');await b.evaluate('window.scrollTo(0,0)');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  const height=await b.evaluate('document.documentElement.scrollHeight');
  const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});
  const image=`tmp/align04/states/${String(i+1).padStart(2,'0')}.png`;fs.writeFileSync(image,Buffer.from(shot.data,'base64'));
  const regions=await b.evaluate(`Object.fromEntries([['save','.v2-plan-save'],['property','.v2-purchase04-property'],['payments','.v2-plan-payment'],['money','.v2-plan-money'],['results','.v2-plan-results']].map(([key,selector])=>{const e=document.querySelector(selector),r=e?.getBoundingClientRect();return [key,r?{x:r.x,y:r.y+scrollY,width:r.width,height:r.height}:null]}))`);
  records.push({file,width,image,regions,states:await b.evaluate('window.__states'),assertions:'passed',visualReview:'pending'});
  fs.writeFileSync('tmp/align04/verification.json',JSON.stringify({date:'2026-12-20',mode:'normal',records},null,2)+'\n');
  console.log('PASS',i+1,file);
 }
 console.log('PASS: 58 normal-mode state/width scenarios, snapshot/zero/error/locking/inline lists/calendars/saving/charts; visual review tracked separately.');
}finally{b.close();}
