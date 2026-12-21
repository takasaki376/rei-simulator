import fs from 'node:fs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,debugPort,targets,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});
 await wait(`!!document.querySelector('#view-tab-results')`,'page');
 const state=panel=>`document.querySelector('${panel} .deferred-calculation')?.dataset.calculationState`;
 assert.equal(await evaluate(state('#view-panel-results')),'uncomputed');
 await evaluate(`document.querySelector('#view-tab-results').click()`);
 await wait(`${state('#view-panel-results')}==='computed'`,'initial results');
 assert.equal(await evaluate(`document.querySelector('.annual-statements .year-age-details').textContent.includes('歳')`),false);
 await evaluate(`document.querySelector('button[aria-label="収入設定を開く"]').click()`);
 await wait(`!!document.querySelector('.profile-modal')`,'income settings');
 await evaluate(`const birthInput=Array.from(document.querySelectorAll('.profile-modal label')).find(l=>l.textContent.includes('生まれ年')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(birthInput,'1980');birthInput.dispatchEvent(new Event('input',{bubbles:true}));`);
 await evaluate(`Array.from(document.querySelectorAll('.profile-modal button')).find(b=>b.textContent.trim()==='設定を保存').click()`);
 await wait(`${state('#view-panel-results')}==='computed'&&document.querySelector('.annual-statements .year-age-details')?.textContent.includes('46歳')`,'age in annual results');
 await wait(`JSON.parse(localStorage.getItem('rei-profile-v1'))?.birthYear===1980`,'birth year persistence');
 const annualAgeLines=await evaluate(`(()=>{const th=document.querySelector('.annual-statements tbody th');return {first:th.querySelector('.year-age-line').textContent,second:th.querySelector('.year-age-details').textContent,firstTop:th.querySelector('.year-age-line').getBoundingClientRect().top,secondTop:th.querySelector('.year-age-details').getBoundingClientRect().top};})()`);
 assert.ok(annualAgeLines.secondTop>annualAgeLines.firstTop);
 assert.ok(annualAgeLines.first.includes('2026年'));
 assert.ok(annualAgeLines.second.includes('46歳'));
 const widths=await evaluate(`({grid:document.querySelector('.simulation-results-grid').getBoundingClientRect().width,results:document.querySelector('#view-panel-results .deferred-calculation').getBoundingClientRect().width})`);
 assert.ok(Math.abs(widths.grid-widths.results)<1,'Results must span the full results grid width');
 await wait(`document.querySelector('.projection-chart')?.dataset.axisMode==='broken'`,'broken annual axis');
 assert.ok(await evaluate(`!!document.querySelector('.annual-axis-break')`));
 const chartBounds=await evaluate(`(()=>{const r=document.querySelector('.projection-chart').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);
 if(process.env.CHART_SCREENSHOT){const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:chartBounds});fs.writeFileSync(process.env.CHART_SCREENSHOT,Buffer.from(shot.data,'base64'));}
 await evaluate(`document.querySelector('.annual-axis-toggle input').click()`);
 await wait(`document.querySelector('.projection-chart')?.dataset.axisMode==='linear'`,'linear annual axis toggle');
 await evaluate(`document.querySelector('.annual-axis-toggle input').click()`);
 await wait(`document.querySelector('.projection-chart')?.dataset.axisMode==='broken'`,'restore broken axis');
 assert.equal(await evaluate(`!!document.querySelector('#view-panel-results .calculation-stale')`),false);
 const annualHeaders=await evaluate(`Array.from(document.querySelectorAll('.annual-statements thead th')).map(th=>th.textContent)`);
 assert.equal(annualHeaders.length,13);
 assert.ok(annualHeaders.includes('資産合計（年末・BSと同じ）'));
 assert.ok(annualHeaders.includes('累計収支（初期自己負担控除済み）'));
 assert.equal(annualHeaders.includes('年間運営費'),false);
 const personalTaxRows=await evaluate(`Array.from(document.querySelectorAll('.annual-statements tbody tr')).map(r=>Array.from(r.querySelectorAll('td')).slice(6,9).map(td=>Number(td.textContent.replace('−','-').replace(/[^0-9.-]/g,''))))`);
 let expectedTaxes=0;for(const row of personalTaxRows){expectedTaxes+=row[0]+row[1];assert.equal(row[2],expectedTaxes,'Personal tax cumulative must exclude every other amount');}
 await evaluate(`Array.from(document.querySelectorAll('#view-panel-results button')).find(b=>b.textContent==='BS／PL').click()`);
 await wait(`!!document.querySelector('.year-statement-dialog[open]')`,'BS PL dialog');
 const pl=await evaluate(`Array.from(document.querySelectorAll('.year-statement-dialog .statement-section')).find(s=>s.querySelector('h3')?.textContent.startsWith('PL：')).innerText`);
 assert.ok(pl.includes('減価償却費（建物）'));
 assert.ok(pl.includes('借入金利子（ローン利息）'));
 assert.equal(pl.includes('ローン返済元金'),false);
 assert.equal(pl.includes('売却時の残債一括返済'),false);
 const plInsurance=await evaluate(`Array.from(document.querySelectorAll('.year-statement-dialog .statement-section')).find(s=>s.querySelector('h3')?.textContent.startsWith('PL：')).querySelector('tr:has(th)') && Array.from(document.querySelectorAll('.year-statement-dialog .statement-section')).find(s=>s.querySelector('h3')?.textContent.startsWith('PL：')).innerText.includes('損害保険料（当年の期間按分額）')`);
 assert.equal(plInsurance,true);
 const taxSummary=await evaluate(`Array.from(document.querySelectorAll('.statement-tax-effect > table > tbody > tr')).map(r=>Number(r.querySelector('td').textContent.replace('−','-').replace(/[^0-9.-]/g,'')))`);
 assert.equal(taxSummary.length,3);
 assert.equal(taxSummary[0]+taxSummary[1],taxSummary[2],'Signed tax-effect rows must add up vertically');
 await evaluate(`document.querySelector('.statement-close').click()`);
 await evaluate(`document.querySelector('#view-tab-property').click();const input=document.querySelector('#view-panel-property input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(input,'入力変更テスト');input.dispatchEvent(new Event('input',{bubbles:true}));`);
 await wait(`${state('#view-panel-results')}==='uncomputed'`,'dirty after input');
 await evaluate(`document.querySelector('#view-tab-results').click()`);
 await wait(`${state('#view-panel-results')}==='computed'`,'automatic recalculation');
 // Freeze callbacks temporarily to exercise the missing-execution watchdog.
 await evaluate(`document.querySelector('#view-tab-property').click();const input2=document.querySelector('#view-panel-property input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input2,'未計算検知テスト');input2.dispatchEvent(new Event('input',{bubbles:true}));window.originalRaf=window.requestAnimationFrame;window.originalCancelRaf=window.cancelAnimationFrame;window.requestAnimationFrame=()=>999999;window.cancelAnimationFrame=()=>{};document.querySelector('#view-tab-results').click();`);
 await wait(`!!document.querySelector('#view-panel-results .calculation-stale button')`,'missing execution warning');
 assert.equal(await evaluate(state('#view-panel-results')),'uncomputed');
 await evaluate(`window.requestAnimationFrame=window.originalRaf;window.cancelAnimationFrame=window.originalCancelRaf;document.querySelector('#view-panel-results .calculation-stale button').click()`);
 await wait(`${state('#view-panel-results')}==='computed'`,'manual recalculation');
 assert.equal(await evaluate(`!!document.querySelector('#view-panel-results .calculation-stale')`),false);
 for(const tab of ['yield','loan-sale']){
  await evaluate(`document.querySelector('#view-tab-${tab}').click()`);await wait(`${state(`#view-panel-${tab}`)}==='computed'`,tab);
  if(tab==='yield'){
   const priceList=await evaluate(`({target:Number(document.querySelector('.gross-yield-target input').value),listed:Number(document.querySelector('.gross-yield-listed strong').textContent.replace(/[^0-9.]/g,'')),rows:Array.from(document.querySelectorAll('.gross-yield-table-scroll tbody tr')).map(r=>({price:Number(r.querySelector('th').textContent.replace(/[^0-9.]/g,'')),rent:Number(r.querySelector('td').textContent.replace(/[^0-9.]/g,''))}))})`);
   assert.ok(priceList.rows.length>0);
   assert.equal(priceList.rows[0].price,Math.floor(priceList.listed*2/100)*100);
   assert.equal(priceList.rows.at(-1).price,Math.ceil(priceList.listed*.5/100)*100);
   for(const row of priceList.rows)assert.equal(row.rent,Math.round(row.price*10000*priceList.target/1200));
   await evaluate(`const yieldInput=document.querySelector('.gross-yield-target input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(yieldInput,'6');yieldInput.dispatchEvent(new Event('input',{bubbles:true}));`);
   await wait(`Number(document.querySelector('.gross-yield-table-scroll tbody td')?.textContent.replace(/[^0-9.]/g,''))===Math.round(Number(document.querySelector('.gross-yield-table-scroll tbody th')?.textContent.replace(/[^0-9.]/g,''))*10000*6/1200)`,'price list target-yield update');
  }
 }
 const amounts=await evaluate(`({lines:document.querySelector('.loan-sale-matrix tbody tr:nth-child(2) td .loan-sale-values').children.length,left:Array.from(document.querySelectorAll('.loan-repayment-table tbody tr')).map(r=>r.getBoundingClientRect().height),right:Array.from(document.querySelectorAll('.loan-sale-matrix tbody tr')).map(r=>r.getBoundingClientRect().height)})`);
 const loanAgeLines=await evaluate(`(()=>{const th=document.querySelector('.loan-repayment-table tbody tr:nth-child(2) th');return {first:th.querySelector('.year-age-line').textContent,second:th.querySelector('.year-age-details').textContent,all:th.textContent};})()`);
 assert.equal(loanAgeLines.first,'1年目（2026年）');
 assert.ok(loanAgeLines.second.includes('46歳'));
 assert.equal(loanAgeLines.all.includes('12月末'),false);
 assert.equal(amounts.lines,2,'Each sale cell must display proceeds and total profit');
 assert.equal(amounts.left.length,amounts.right.length);
 assert.ok(amounts.left.every((height,index)=>Math.abs(height-amounts.right[index])<1),'Left and right row heights must match');
 await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('登録物件一覧')&&b.offsetParent).click()`);
 await wait(`document.querySelector('.comparison-section')?.closest('.deferred-calculation')?.dataset.calculationState==='computed'`,'comparison');
 console.log('Browser checks passed: initial dirty, input invalidation, automatic completion, missing-execution warning, manual recovery, tabs 4/5 and property list.');
}finally{close();}

