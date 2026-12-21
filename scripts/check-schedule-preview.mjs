import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});
 await wait(`!!localStorage.getItem('rei-portfolio-v2')`,'storage');
 const fixture=await evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));const e=p.properties[0];e.facts.rent=100000;const base={...JSON.parse(localStorage.getItem('rei-projection-v1')),startYear:2026,horizon:6,ratePeriods:[{startYear:2026,endYear:2030,intervalMonths:6,step:.1}],rentPeriods:[{startYear:2026,endYear:2030,mode:'amount',value:5000}]};e.projection=base;e.forecasts={optimistic:base,pessimistic:base};e.selectedForecast='optimistic';p.finance.rate=1;if(p.managementCompanies)p.managementCompanies.forEach(c=>{if(c.finance)c.finance.rate=1});return p;})()`);
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__scheduleFixture=true;localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(fixture))});`});
 await cdp('Page.reload');await wait(`window.__scheduleFixture===true&&!!document.querySelector('#view-tab-results')`,'reload');
 await evaluate(`document.querySelector('#view-tab-results').click()`);
 await wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'calculation');
 await evaluate(`document.querySelector('.projection-settings-accordion').open=true;document.querySelector('[aria-label="家賃の期間1の計算結果"]').click()`);
 await wait(`!!document.querySelector('.schedule-preview-dialog[open]')`,'rent dialog');
 const rent=await evaluate(`document.querySelector('.schedule-preview-dialog').innerText`);
 assert.ok(rent.includes('2028年1月')&&rent.includes('105,000')&&rent.includes('110,000'),rent);
 await evaluate(`document.querySelector('[aria-label="計算結果を閉じる"]').click();Array.from(document.querySelectorAll('details')).find(d=>d.querySelector('summary')?.textContent.includes('金利の変動スケジュール')).open=true;document.querySelector('[aria-label="金利の期間1の計算結果"]').click()`);
 await wait(`!!document.querySelector('.schedule-preview-dialog[open]')`,'rate dialog');
 const rate=await evaluate(`document.querySelector('.schedule-preview-dialog').innerText`);
 assert.ok(rate.includes('2026年7月')&&rate.includes('1.1%')&&rate.includes('2027年1月')&&rate.includes('1.2%'));
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await wait(`!document.querySelector('.schedule-preview-dialog')`,'escape closes dialog');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await wait(`!document.querySelector('.schedule-preview-dialog')`,'Escape closes preview');
 console.log('Schedule preview checks passed: row icons, rent amounts, actual rate dates and values, close button and Escape.');
}finally{close();}
