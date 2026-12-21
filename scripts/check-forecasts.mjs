import fs from 'node:fs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,debugPort,targets,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});
 await wait(`!!document.querySelector('#view-tab-results')`,'page');
 const computed=panel=>`document.querySelector('${panel} .deferred-calculation')?.dataset.calculationState==='computed'`;
 const resultComputed=()=>wait(computed('#view-panel-results'),'forecast calculation');
 const switchResult=async key=>{await evaluate(`document.querySelector('#view-panel-results > .simulation-results-grid > .forecast-switch button[data-forecast="${key}"]').click()`);await resultComputed();};
 const rent=()=>evaluate(`Number(document.querySelectorAll('.annual-statements tbody tr')[2].querySelectorAll('td')[1].textContent.replace(/[^0-9.-]/g,''))`);
 const editRent=async value=>{await evaluate(`(()=>{document.querySelector('.projection-card > details').open=true;const input=Array.from(document.querySelectorAll('.rent-periods label')).find(l=>l.textContent.includes('家賃上昇率')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'${value}');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
 await evaluate(`document.querySelector('#view-tab-results').click()`);await resultComputed();
 const originalRate=await evaluate(`Array.from(document.querySelectorAll('.rent-periods label')).find(l=>l.textContent.includes('家賃上昇率')).querySelector('input').value`);
 await editRent(5);await wait(`document.querySelectorAll('.annual-statements tbody tr')[2].querySelectorAll('td')[1].textContent.includes('102,900')`,'optimistic rent');
 const goodRent=await rent();assert.equal(goodRent,102900);
 await switchResult('pessimistic');
 assert.equal(await evaluate(`Array.from(document.querySelectorAll('.rent-periods label')).find(l=>l.textContent.includes('家賃上昇率')).querySelector('input').value`),originalRate);
 await editRent(-5);await wait(`document.querySelectorAll('.annual-statements tbody tr')[2].querySelectorAll('td')[1].textContent.includes('93,100')`,'pessimistic rent');
 const badRent=await rent();assert.equal(badRent,93100);
 const saleSnapshot=()=>evaluate(`document.querySelector('.sale-profit-roi').innerText`);
 const pessimisticSale=await saleSnapshot();
 await evaluate(`document.querySelector('[aria-label="売却時の総損益に表示する予測"] button[data-forecast="optimistic"]').click()`);await resultComputed();
 const optimisticSale=await saleSnapshot();assert.notEqual(optimisticSale,pessimisticSale,'Sale profit, ROI and CCR use the selected forecast');
 await evaluate(`document.querySelector('.sale-detail-button').click()`);
 await wait(`!!document.querySelector('.year-statement-dialog[open]')`,'sale detail');
 assert.ok(await evaluate(`document.querySelector('.year-statement-dialog').innerText.includes(document.querySelector('.sale-profit-roi strong').textContent.trim().replace(/^\\+/,''))`),'Detail uses the displayed sale profit');
 await evaluate(`document.querySelector('.year-statement-dialog .statement-close').click()`);
 await evaluate(`document.querySelector('[aria-label="売却時の総損益に表示する予測"] button[data-forecast="pessimistic"]').click()`);await resultComputed();assert.equal(await saleSnapshot(),pessimisticSale);

 for(const label of ['各年末売却の総損益（不動産投資のみ）','年間収支（不動産投資のみ）','累計収支（不動産投資のみ）','各年末売却の総損益（本業の税効果込み）','年間収支（本業の税効果込み）','累計収支（本業の税効果込み）']){
  await evaluate(`Array.from(document.querySelectorAll('.projection-toggle button')).find(b=>b.textContent.trim()===${JSON.stringify(label)}).click()`);
  const lines=await evaluate(`Object.fromEntries(Array.from(document.querySelectorAll('.projection-chart polyline[data-forecast]')).map(l=>[l.dataset.forecast,l.getAttribute('points')]))`);
  assert.ok(lines.optimistic&&lines.pessimistic);assert.notEqual(lines.optimistic,lines.pessimistic,label);
 }
 await evaluate(`const select=document.querySelector('[aria-label="家賃収入と支出の表示期間"]');select.value='2028';select.dispatchEvent(new Event('change',{bubbles:true}));`);
 const monthly=()=>evaluate(`Number(document.querySelector('.monthly-chart-breakdown strong').textContent.replace(/[^0-9.-]/g,''))`);
 await wait(`document.querySelector('.monthly-chart-breakdown strong').textContent.includes('88,445')`,'pessimistic monthly income');assert.equal(await monthly(),88445);
 await evaluate(`document.querySelector('[aria-label="月ごとの家賃収入・支出に表示する予測"] button[data-forecast="optimistic"]').click()`);await resultComputed();
 await wait(`document.querySelector('.monthly-chart-breakdown strong').textContent.includes('97,755')`,'optimistic monthly income');assert.equal(await rent(),goodRent);
 await evaluate(`document.querySelector('[aria-label="１年ごとの資産・収支一覧に表示する予測"] button[data-forecast="pessimistic"]').click()`);await resultComputed();assert.equal(await rent(),badRent);
 await evaluate(`document.querySelector('#view-tab-loan-sale').click()`);await wait(computed('#view-panel-loan-sale'),'pessimistic loan table');
 const profit=()=>evaluate(`document.querySelectorAll('.loan-sale-matrix tbody tr')[3].querySelector('.loan-sale-total-profit').textContent`);
 const badProfit=await profit();
 await evaluate(`document.querySelector('[aria-label="⑤の計算に使う予測"] button[data-forecast="optimistic"]').click()`);await wait(computed('#view-panel-loan-sale'),'optimistic loan table');assert.notEqual(await profit(),badProfit);
 await evaluate(`document.querySelectorAll('.loan-sale-matrix tbody tr')[3].querySelector('.loan-sale-apply').click()`);await resultComputed();
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))?.properties[0]?.forecasts?.optimistic?.saleAfterMonths===36`,'forecast storage');
 const saved=await evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));return p.properties[0];})()`);
 assert.equal(saved.selectedForecast,'optimistic');assert.equal(saved.forecasts.optimistic.saleAfterMonths,36);assert.notEqual(saved.forecasts.pessimistic.saleAfterMonths,36);
 await evaluate(`window.__forecastReloadToken=true`);await cdp('Page.reload');await wait(`window.__forecastReloadToken!==true&&!!document.querySelector('#view-tab-results')`,'reload');await evaluate(`document.querySelector('#view-tab-results').click()`);await resultComputed();assert.equal(await rent(),goodRent);
 await switchResult('pessimistic');assert.equal(await rent(),badRent);
 await switchResult('optimistic');
 await evaluate(`(()=>{const input=document.querySelector('#sale-month');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'420');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);await resultComputed();
 await editRent(100);
 const yearlyRent=(index)=>`Number(document.querySelectorAll('.annual-statements tbody tr')[${index}].querySelectorAll('td')[1].textContent.replace(/[^0-9.-]/g,''))`;
 await wait(`${yearlyRent(4)}===392000`,'uncapped increase');
 const capSelect=async enabled=>{await evaluate(`(()=>{const select=document.querySelector('.rent-cap-settings select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(select,'${enabled?'enabled':'none'}');select.dispatchEvent(new Event('change',{bubbles:true}));})()`);};
 const capValue=async value=>{await evaluate(`(()=>{const input=Array.from(document.querySelectorAll('.rent-cap-settings label')).find(l=>l.textContent.includes('上昇上限率')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'${value}');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
 await capSelect(true);await wait(`${yearlyRent(4)}===196000`,'100 percent ceiling');
 await capValue(0);await wait(`${yearlyRent(4)}===98000`,'zero percent ceiling');
 await capValue(200);await wait(`${yearlyRent(4)}===294000`,'200 percent ceiling');
 await evaluate(`(()=>{const select=document.querySelector('.rent-periods select[aria-label="家賃の期間1 指定方法"]');select.value='amount';select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await wait(`Array.from(document.querySelectorAll('.rent-periods label')).some(l=>l.textContent.includes('家賃の上昇額'))`,'amount input ready');
 await evaluate(`(()=>{const input=Array.from(document.querySelectorAll('.rent-periods label')).find(l=>l.textContent.includes('家賃の上昇額')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'50');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await wait(`${yearlyRent(8)}===294000`,'amount-based ceiling');
 await capSelect(false);await wait(`${yearlyRent(8)}===298000`,'disabled ceiling');
 await capSelect(true);await wait(`${yearlyRent(8)}===294000`,'restored ceiling');
 await evaluate(`document.querySelector('.rent-periods .rate-period-actions input').click()`);await wait(`!document.querySelector('.rent-cap-settings')`,'finite period hides ceiling');
 await evaluate(`document.querySelector('.rent-periods .rate-period-actions input').click()`);await wait(`${yearlyRent(8)}===294000`,'indefinite period restores ceiling');
 await switchResult('pessimistic');assert.equal(await rent(),badRent);assert.equal(await evaluate(`document.querySelector('.rent-cap-settings select').value`),'none');
 await switchResult('optimistic');await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))?.properties[0]?.forecasts?.optimistic?.rentPeriods?.[0]?.capPercent===200`,'cap persistence');
 if(process.env.FORECAST_SCREENSHOT){const bounds=await evaluate(`(()=>{const r=document.querySelector('.projection-chart').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const screenshot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:bounds});fs.writeFileSync(process.env.FORECAST_SCREENSHOT,Buffer.from(screenshot.data,'base64'));}
 console.log('Forecast browser checks passed: independent forecasts, six dual graphs, monthly/annual and loan switches, 0/100/200 percent and amount ceilings, persistence and unlimited/finite period behavior.');
}finally{close();}


