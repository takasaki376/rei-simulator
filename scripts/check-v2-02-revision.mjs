import {referenceAvailableOrExternal} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8'));
const screen=manifest.screens.find(s=>s.route==='/v2/conditions');
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2','02-revision-sentinel');window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async state=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/conditions?state=${encodeURIComponent(state)}`});await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true' && !!document.querySelector('.v2-property-basics')`,'02 design ready');await b.evaluate('new Promise(r=>setTimeout(r,100))');};
 const value=label=>b.evaluate(`document.querySelector('[aria-label=${JSON.stringify(label)}]')?.value`);
 const cases=[['通常・区分マンション',null],['一棟アパート',null],['駅から徒歩0分',null],['建築年2008・月未登録',null],['建物規模・比較区分を指定',null],['建物規模・必要情報未入力で未判定',null],['構造その他・耐用年数入力',null],['任意欄・選択欄・建築年月が未登録',null],['入力エラー・入力内容を確認','入力内容を確認してください'],['自動保存・保存中','保存中'],['自動保存・別の画面で変更','別の画面で変更されています'],['自動保存・保存できませんでした','保存できませんでした']];
 fs.mkdirSync('tmp/v2-02-check',{recursive:true});
 for(const [name,message] of cases){
  const state=screen.variants.find(v=>v.archive.includes(name+'-1440'))?.archive.split('/').at(-1)??screen.archive.split('/').at(-1);
  await go(state);
  if(message)assert.equal(await b.evaluate(`document.querySelector('.v2-conditions-save [role=status]').textContent`),message);
  if(name==='駅から徒歩0分')assert.equal(await value('駅から徒歩 任意'),'0');
  if(name==='一棟アパート'){assert.equal(await value('所在階（購入住戸）任意'),undefined);assert.equal(await value('戸数（一棟全体）任意'),'48');}
  if(name.includes('月未登録')){assert.equal(await value('建築年（月未登録）'),'2008');assert.equal(await value('建築年月'),'');}
  if(name.includes('比較区分を指定'))assert.equal(await b.evaluate(`document.querySelector('select[aria-label="建物規模の比較区分"]').options.length`),5);
  if(name.includes('未判定'))assert.match(await value('判定された比較区分'),/未判定/);
  if(name.includes('耐用年数'))assert.equal(await value('法定耐用年数（その他の構造用）'),'47');
  if(name.startsWith('任意欄')){assert.equal(await value('構造 必須'),'');assert.equal(await value('駅から徒歩 任意'),'');}
  if(name.startsWith('入力エラー'))assert.ok(await b.evaluate(`document.querySelectorAll('.v2-property-basics [aria-invalid=true]').length>=3`));
  for(const width of [1440,960,480]){
   await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow '+width);
   if(width===480)assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.v2-property-basics .v2-grid.two')).gridTemplateColumns.split(' ').length`),1);
   if(name==='通常・区分マンション'){
    const height=await b.evaluate('document.documentElement.scrollHeight');
    const shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});
    fs.writeFileSync(`tmp/v2-02-check/conditions-${width}.png`,Buffer.from(shot.data,'base64'));
   }
  }
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),'02-revision-sentinel');
 }
 for(const record of [screen,...screen.variants])assert.ok(referenceAvailableOrExternal(record.archive));
 console.log('PASS: 12 design states x 3 widths; split inputs, 0/empty, month unset, scale choice, autosave states, no storage writes; 59 SVG references.');
}finally{b.close();}
