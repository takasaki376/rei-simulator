import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio');
const p=normalizePortfolio(undefined);
const plan={forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2026,month:1}],prepayments:[]};
p.purchasePlans=[{id:'saved-plan',name:'画面46確認計画',plan}];p.selectedPurchasePlanId='saved-plan';p.purchasePlan=plan;
const folder='tmp/history46-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('history46-seed')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});sessionStorage.setItem('history46-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-plan/history`});
 await b.wait('!!document.querySelector("[data-history46]")','46 normal');
 const before=await b.evaluate('JSON.stringify({...localStorage})');
 const records=[];
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await b.evaluate('scrollTo(0,0)');
  const d=await b.evaluate(`(()=>{const root=document.querySelector('[data-history46]');const r=s=>root.querySelector(s);const rect=s=>{const e=r(s);if(!e)return null;const b=e.getBoundingClientRect();return{top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height}};const cs=(s,prop)=>getComputedStyle(r(s))[prop];
   return{text:root.innerText,bodyText:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,innerWidth,
   headers:[...root.querySelectorAll('thead th')].map(e=>e.textContent.trim()),
   disabledButtons:[...root.querySelectorAll('button[disabled]')].map(e=>e.textContent.trim()),
   selectDisabled:r('[aria-label="履歴の表示時点"]').disabled,
   selectText:r('[aria-label="履歴の表示時点"]').textContent.trim(),
   current:r('[aria-current="page"]')?.textContent.trim(),
   navLinks:[...root.querySelectorAll('.v2-detail-nav a')].map(e=>e.textContent.trim()),
   heading:rect('.v2-page-heading'),nav:rect('.v2-detail-nav'),note:rect('.v2-note'),
   cards:[...root.querySelectorAll(':scope>.v2-card')].map(e=>e.querySelector('h2')?.textContent.trim()),
   tableWrap:rect('.v2-detail-table'),table:rect('.v2-detail-table table'),
   tableMinWidth:cs('.v2-detail-table table','minWidth'),tableLayout:cs('.v2-detail-table table','tableLayout'),
   empty:rect('.v2-history46-empty'),emptyText:r('.v2-history46-empty')?.textContent.trim(),
   navOverflowX:cs('.v2-detail-nav','overflowX'),navFlexWrap:cs('.v2-detail-nav','flexWrap'),
   rootMarginLeft:getComputedStyle(root).marginLeft};})()`);
  assert.ok(d.scrollWidth<=d.innerWidth+1,'no page overflow '+width+': '+JSON.stringify(d));
  assert.ok(d.text.includes('画面46確認計画'),'plan name '+width);
  assert.ok(d.text.includes('購入計画の変更履歴'),'title '+width);
  assert.ok(d.bodyText.includes('使い方'),'help kept '+width);
  assert.deepEqual(d.headers,['日時','変更対象・範囲','変更前','変更後','影響・操作'],'5 headers '+width);
  assert.deepEqual(d.disabledButtons,['充当の計算根拠','この時点を別プランとして複製'],'2 disabled buttons '+width);
  assert.equal(d.selectDisabled,true,'year select disabled '+width);
  assert.equal(d.selectText,'未記録','select unrecorded '+width);
  assert.equal(d.current,'変更履歴','current nav '+width);
  assert.deepEqual(d.navLinks,['CF比較','年次・財務明細','拠出内訳','変更履歴','出力・コピー'],'nav links '+width);
  assert.deepEqual(d.cards,['保存した変更','選択した変更'],'cards kept '+width);
  assert.equal(d.emptyText,'記録された変更履歴はありません。','empty text '+width);
  assert.ok(!d.text.includes('2026/11/25')&&!d.text.includes('中野'),'no sample history '+width);
  // N01: heading->nav gap tightened (was min-height 96 + margins), nav is one-line white bar
  const gap=d.nav.top-d.heading.bottom;
  assert.ok(gap>=0&&gap<=24,'heading-nav gap '+width+': '+gap);
  assert.equal(d.navFlexWrap,'nowrap','nav nowrap '+width);
  assert.equal(d.navOverflowX,'auto','nav scrolls inside '+width);
  assert.ok(d.note.top-d.nav.bottom>=0&&d.note.top-d.nav.bottom<=30,'nav-note gap '+width);
  // N01/N02: table width and empty row height
  assert.equal(d.tableMinWidth,'860px','table min width '+width);
  assert.equal(d.tableLayout,'fixed','table layout '+width);
  assert.ok(d.table.width>=860-1,'table width '+width+': '+d.table.width);
  assert.ok(d.tableWrap.width<=d.innerWidth,'table wrap inside page '+width);
  assert.ok(d.empty.height>0&&d.empty.height<140,'empty row not oversized '+width+': '+d.empty.height);
  if(width===480)assert.equal(d.rootMarginLeft,'8px','480 side margin (16+8=24) '+width);
  const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
  const file=`${folder}/empty-${width}.png`;fs.writeFileSync(file,Buffer.from(shot.data,'base64'));
  records.push({width,file,gap,emptyHeight:d.empty.height,tableWidth:d.table.width});
 }
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before,'viewing does not write storage');
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 await b.evaluate(`document.querySelector('[data-history46] a[href="/v2/purchase-plan"]').click()`);
 await b.wait('location.pathname==="/v2/purchase-plan"','back link');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records},null,2));
 console.log('PASS screen46 alignment: 1440/480 empty state, 5 headers, cards kept, 2 disabled buttons, unrecorded select, tightened heading/nav spacing, table min-width 860, compact empty row, no sample history, help kept, no storage writes, back navigation');
}finally{b.close();}
