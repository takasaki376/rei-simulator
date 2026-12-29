import {archiveDirectoryEntries} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','forecast-scope-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async route=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration');await b.evaluate('new Promise(r=>setTimeout(r,80))');};
 const click=async text=>b.evaluate(`(()=>{const button=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)});if(!button)throw Error('Missing button');button.click();})()`);
 const change=async(label,value)=>b.evaluate(`(()=>{const el=document.querySelector('[aria-label=${JSON.stringify(label)}]');if(!el)throw Error('Missing input '+${JSON.stringify(label)});if(el.tagName==='SELECT'){el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
 fs.mkdirSync('tmp/v2-forecast-scope',{recursive:true});
 const inputFiles=fs.readdirSync('ui').filter(f=>/^(04|24|33)-.*\.svg$/.test(f));
 const files=inputFiles.length?inputFiles:archiveDirectoryEntries('ui/finish').filter(f=>/^(04-使用予測|24-(通常・登録|金利期間の詳細|入力エラー・期間|未保存確認)|33-費用改定の共有範囲).*\.svg$/.test(f));
 for(const [i,f] of files.entries()){
  const route=f.startsWith('04')?'/v2/purchase-plan':f.startsWith('33')?'/v2/settings':'/v2/scenario-settings';await go(route+'?design='+encodeURIComponent(f));
  if(f.includes('未保存'))await b.wait(`!!document.querySelector('.v2-forecast-dialog[open]')`,'unsaved fixture');
  if(f.includes('入力エラー'))assert.ok(await b.evaluate(`!!document.querySelector('.v2-schedule-error')`));
  for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),f+' overflow '+width);assert.deepEqual(await b.evaluate('window.__errors'),[]);if(width===(f.includes('480')?480:1440)){const height=f.includes('未保存')?1000:await b.evaluate('document.documentElement.scrollHeight');const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-forecast-scope/${i}.png`,Buffer.from(shot.data,'base64'));}}
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'forecast-scope-sentinel');
 }
 await go('/v2/scenario-settings');for(const label of ['登録月額家賃','基準金利','空室率','金額換算'])assert.equal(await b.evaluate(`document.querySelector('input[aria-label=${JSON.stringify(label)}]').readOnly`),true);
 assert.equal(await b.evaluate(`!!document.querySelector('[aria-label="予測用の月額家賃"]')`),false);
 await change('試算期間','17');await change('編集中の予測','楽観');await b.wait(`!!document.querySelector('dialog[open]')`,'switch confirmation');await click('編集に戻る');assert.equal(await b.evaluate(`document.querySelector('[aria-label="編集中の予測"]').value`),'悲観');assert.equal(await b.evaluate(`document.querySelector('[aria-label="試算期間"]').value`),'17');
 await change('編集中の予測','楽観');await click('保存して切替');await b.wait(`document.querySelector('[aria-label="編集中の予測"]')?.value==='楽観'`,'saved switch');await change('編集中の予測','悲観');assert.equal(await b.evaluate(`document.querySelector('[aria-label="試算期間"]').value`),'17');
 await change('試算期間','18');await change('編集中の予測','標準');await click('破棄して切替');await change('編集中の予測','悲観');assert.equal(await b.evaluate(`document.querySelector('[aria-label="試算期間"]').value`),'17');
 await go('/v2/scenario-settings?design='+encodeURIComponent('入力エラー'));await change('編集中の予測','楽観');await b.wait(`!!document.querySelector('dialog[open]')`,'invalid dialog');assert.equal(await b.evaluate(`[...document.querySelectorAll('dialog button')].find(b=>b.textContent==='保存して切替').disabled`),true);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await b.wait(`!document.querySelector('dialog[open]')`,'Escape');
 await go('/v2/purchase-plan');for(const c of ['楽観','悲観','標準']){await change('使用する予測',c);assert.ok(await b.evaluate(`document.body.innerText.includes(${JSON.stringify('使用予測：')}+${JSON.stringify(c)})`));}
 console.log(`PASS: ${files.length} SVG states x 3 widths; readonly inputs, unsaved save/discard/cancel, draft retention, invalid save, Escape, plan selection/badge, no JS errors/portfolio writes.`);
}finally{b.close();}
