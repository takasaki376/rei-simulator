import {archiveDirectoryEntries} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','prepayment-ui-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async route=>{if(!route.includes('preview='))route+=(route.includes('?')?'&':'?')+'preview=design';await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration');await b.evaluate('new Promise(r=>setTimeout(r,80))');};
 const change=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');if(!e)throw Error('Missing input '+${JSON.stringify(label)});if(e.tagName==='SELECT'){e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));}else if(e.type==='checkbox'){e.click();}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
 const click=async label=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(label)});if(!e)throw Error('Missing button');e.click();})()`);
 const at=dir=>archiveDirectoryEntries(dir).filter(f=>/^(04-繰上返済|42-).*\.svg$/.test(f)),pending=at('ui'),files=pending.length?pending:at('ui/finish');
 fs.mkdirSync('tmp/v2-prepayment-design',{recursive:true});
 for(const [i,f] of files.entries()){
  const route=f.startsWith('04')?'/v2/purchase-plan':'/v2/purchase-plan/transfers';await go(route+'?prepayment='+encodeURIComponent(f));
  for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),f+' overflow '+width);assert.deepEqual(await b.evaluate('window.__errors'),[]);if(width===(f.includes('480')?480:1440)){const height=await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-prepayment-design/${i}.png`,Buffer.from(shot.data,'base64'));}}
  if(f.includes('入力エラー')){assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済2 1回の返済額"]').value`),'-5.25');assert.equal(await b.evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent==='この購入計画に保存').disabled`),true);}
  if(f.includes('算定済み')){assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済1 返済に充当する金額"]').value`),'0');assert.ok(await b.evaluate(`document.body.innerText.includes('返済先は充当予定月より前に売却予定です')`));}
  if(f.includes('1物件'))assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済1 返済する資金の原資"] option[value=property]').disabled`),true);
  if(f.includes('内訳展開'))assert.equal(await b.evaluate(`document.querySelector('.v2-prepayment-breakdown').open`),true);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'prepayment-ui-sentinel');
 }
 await go('/v2/purchase-plan/transfers?prepayment='+encodeURIComponent('設定なし'));assert.equal(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card').length`),0);await click('＋ 繰上返済を追加');assert.equal(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card').length`),1);
 await change('繰上返済1 1回の返済額','12.75');await change('繰上返済1 実行頻度','monthly');await change('繰上返済1 終了年月を指定','');assert.ok(await b.evaluate(`!!document.querySelector('[aria-label="繰上返済1 終了年月（月末）"]')`));
 const picker=await b.cdp('Runtime.evaluate',{expression:`(()=>{const e=document.querySelector('input[type=month]');window.__picker=false;const fn=e.showPicker.bind(e);e.showPicker=()=>{fn();window.__picker=true;};e.parentElement.querySelector('button').click();return window.__picker;})()`,returnByValue:true,userGesture:true});assert.equal(picker.result.value,true);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await change('繰上返済1 返済する資金の原資','property');assert.equal(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card input[type=month]').length`),0);assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済1 返済に充当する金額"]').readOnly`),true);
 const sourceOptions=await b.evaluate(`Array.from(document.querySelector('[aria-label="繰上返済1 資金元の物件"]').options).map(o=>o.value)`);assert.ok(!sourceOptions.includes('大宮ガーデン'));
 await change('繰上返済1 他物件から充当する資金','rent');assert.ok(await b.evaluate(`!!document.querySelector('[aria-label="繰上返済1 返済に充当する金額（充当総額）"]')`));await change('繰上返済1 返済する資金の原資','owner');assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済1 1回の返済額"]').value`),'12.75');
 await click('この購入計画に保存');await change('繰上返済1 1回の返済額','99');await click('キャンセル');assert.equal(await b.evaluate(`document.querySelector('[aria-label="繰上返済1 1回の返済額"]').value`),'12.75');await click('繰上返済1を削除');assert.equal(await b.evaluate(`document.querySelectorAll('.v2-prepayment-card').length`),0);
 await go('/v2/purchase-plan/transfers');const href=await b.evaluate(`[...document.querySelectorAll('a')].find(a=>a.textContent==='購入計画へ戻る').getAttribute('href')`);assert.equal(href,'/v2/purchase-plan');
 console.log(`PASS: ${files.length} states x 3 widths; add/delete, funding/recurrence/end toggles, drafts/save/cancel, errors, readonly amounts, zero reason, source exclusion, native month picker, back link, no JS errors/portfolio writes.`);
}finally{b.close();}
