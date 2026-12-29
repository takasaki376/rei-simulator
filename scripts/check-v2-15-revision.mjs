import {assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
const screen=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route==='/v2/finance-conditions');
const records=[screen,...screen.variants];assert.equal(records.length,29);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','15-design-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 fs.mkdirSync('tmp/v2-15-check',{recursive:true});
 for(const r of records){
  assertArchiveHash(r.archive,r.sha256);
  await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${r.previewUrl}`});
  await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true' && !!document.querySelector('.v2-finance-revision')`,'15 design');
  await b.evaluate('new Promise(r=>setTimeout(r,80))');
  const name=r.archive;
  const value=label=>b.evaluate(`document.querySelector('[aria-label=${JSON.stringify(label)}]')?.value`);
  if(name.includes('委託先未設定')||name.includes('入力エラー'))assert.equal(await value('この物件の管理委託先を変更'),'none');
  if(name.includes('実額0円'))assert.equal(await value('管理委託費'),'0');
  if(name.includes('実額未登録'))assert.equal(await value('管理委託費'),'');
  if(name.includes('概算未算出'))assert.equal(await value('管理委託費（概算）'),'未算出');
  if(name.includes('償却期間未判定'))assert.equal(await value('残り償却期間'),'未判定');
  if(name.includes('共有対象一覧を閉じた'))assert.equal(await b.evaluate(`document.querySelector('.v2-finance-revision details').open`),false);
  if(name.includes('入力エラー'))assert.ok(await b.evaluate(`document.querySelectorAll('.v2-finance-revision [aria-invalid=true]').length`));
  if(name.includes('手動指定'))assert.equal(await b.evaluate(`document.querySelector('input[aria-label="返済期間"]').readOnly`),false);
  if(name.includes('自動保存'))assert.match(await b.evaluate(`document.querySelector('.v2-finance-revision [role=status]').textContent`),name.includes('別画面')?/別の画面/:name.includes('保存中')?/保存中/:/保存できませんでした/);
  assert.equal(await b.evaluate(`document.querySelectorAll('.v2-finance-revision .v2-property-tabs').length`),1);
  const width=Number(name.match(/-(\d+)\.svg$/)[1]);
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow');
  if(width<=480)assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.v2-finance-revision-layout')).gridTemplateColumns.split(' ').length`),1);
  if(name.includes('会社設定あり')||name.includes('費用実額-1440')){
   const height=await b.evaluate('document.documentElement.scrollHeight');
   const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});
   fs.writeFileSync('tmp/v2-15-check/'+name.split('/').at(-1).replace('.svg','.png'),Buffer.from(shot.data,'base64'));
  }
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'15-design-sentinel');
 }
 // Switching the UI must hide per-property expenses when a company is selected.
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="この物件の管理委託先を変更"]');s.value='aoba';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 assert.equal(await b.evaluate(`!!document.querySelector('input[aria-label="管理委託費の入力方式"]')`),false);
 console.log('PASS: 29 SVG states and hashes; 1440/480/360px, shared vs property scope, auto/manual, zero/unset, errors, no storage writes.');
}finally{b.close();}
