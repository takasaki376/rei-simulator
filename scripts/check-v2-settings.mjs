import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 const errors=[];await b.cdp('Runtime.enable');
 const go=async state=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/settings?state=${state}`});await b.wait(`document.querySelector('.v2-settings-state select')?.value===${JSON.stringify({filled:'入力済み',initial:'初期状態',legacy:'未分類の引継ぎ額あり',error:'入力エラー状態'}[state])}`,'settings '+state);};
 const value=label=>b.evaluate(`document.querySelector('input[aria-label=${JSON.stringify(label)}]').value`);
 const set=async(label,v)=>{await b.evaluate(`(()=>{const i=document.querySelector('input[aria-label=${JSON.stringify(label)}]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify(v)});i.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
 fs.mkdirSync('tmp/v2-settings',{recursive:true});
 for(const state of ['filled','initial','legacy','error']){
  await go(state);
  for(const width of [1440,960,480]){
   await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   if(await b.evaluate('document.documentElement.scrollWidth>innerWidth'))throw Error('overflow '+state+' '+width);
   if(width===1440){const height=await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-settings/${state}.png`,Buffer.from(shot.data,'base64'));}
  }
  if(state==='filled'&&(await value('所得税の控除合計')!=='1,000,000'||await value('住民税の控除合計')!=='980,000'||await value('副業所得 自動計算')!=='240,000'))throw Error('filled amounts');
  if(state==='initial'&&await value('所得税の控除合計')!=='0')throw Error('initial');
  if(state==='legacy'){
   if(await value('住民税の控除合計')!=='確認待ち')throw Error('legacy pending');
   await set('旧設定から引き継いだ控除（未分類） 住民税','900000');await b.wait(`document.querySelector('input[aria-label="住民税の控除合計"]').value==='900,000'`,'legacy independent');
  }
  if(state==='error'){
   await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="費用スケジュールの表示確認"]');s.value='通常入力';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.wait(`!document.querySelector('.v2-schedule-error')`,'isolate deduction errors');
   if(await b.evaluate('document.querySelectorAll("input[aria-invalid=true]").length')!==3)throw Error('expected 3 invalid inputs');
   if(await value('所得税の控除合計')!=='集計できません')throw Error('invalid totals');
   for(const [label,v] of [['副業の年間経費','360000'],['社会保険料控除 所得税','600000'],['生命保険料控除 所得税','50000']])await set(label,v);
   await b.wait(`!document.querySelector('input[aria-invalid=true]')&&!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='3物件への影響を確認して保存').disabled`,'error recovery');
  }
 }
 await go('filled');await set('社会保険料控除 所得税','700000');await b.wait(`document.querySelector('input[aria-label="社会保険料控除 住民税"]').value==='700000'`,'shared resident');
 await b.evaluate(`(()=>{const s=document.querySelector('.v2-settings-state select');s.value='初期状態';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.wait(`document.querySelector('input[aria-label="給与収入"]').value===''`,'state selector');
 console.log('PASS: four states x three widths; totals, separate legacy amounts, readonly/shared inputs, validation recovery and state selection.');
}finally{b.close();}
