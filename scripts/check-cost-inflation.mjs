import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!localStorage.getItem('rei-portfolio-v2')`,'storage');
 const fixture=await evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.inflation={managementInflation:0,reserveInflation:0};p.properties[0].facts.costs={...p.properties[0].facts.costs,management:10000,reserve:20000};const s={...JSON.parse(localStorage.getItem('rei-projection-v1')),startYear:2026,horizon:20,saleAfterMonths:240};p.properties[0].projection=s;p.properties[0].forecasts={optimistic:s,pessimistic:s};return p;})()`);
 const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__inflationFixture=true;localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(fixture))});`});
 await cdp('Page.reload');await wait(`window.__inflationFixture&&!!document.querySelector('#view-tab-results')`,'reload');
 const computed=()=>wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 const open=async()=>{await evaluate(`document.querySelector('#view-tab-results').click()`);await computed();await evaluate(`Array.from(document.querySelectorAll('.projection-card details')).find(d=>d.querySelector('summary')?.textContent.includes('管理費・修繕積立金のインフレ設定')).open=true`);};await open();
 const edit=async(label,value)=>{await evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(String(value))});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);await computed();};
 await edit('期間1 管理費の改定間隔（年ごと）',5);await edit('期間1 管理費の１回の上昇率（％）',10);await edit('期間1 修繕積立金の改定間隔（年ごと）',10);await edit('期間1 修繕積立金の１回の上昇率（％）',20);
 const showYear=async year=>{await evaluate(`(()=>{const e=document.querySelector('[aria-label="家賃収入と支出の表示期間"]');e.value=${JSON.stringify(String(year))};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);};
 const amount=label=>evaluate(`Number(Array.from(document.querySelectorAll('.monthly-chart-breakdown > span')).find(s=>s.textContent.startsWith(${JSON.stringify(label)})).querySelector('strong').textContent.replace(/[^0-9.-]/g,''))`);
 await showYear(2031);assert.equal(await amount('管理費（管理組合）'),10000);assert.equal(await amount('管理費の上昇リスク'),1000);assert.equal(await amount('修繕積立金'),20000);
 await showYear(2036);assert.equal(await amount('管理費（管理組合）'),10000);assert.equal(await amount('管理費の上昇リスク'),2100);assert.equal(await amount('修繕積立金'),20000);assert.equal(await amount('修繕積立金の上昇リスク'),4000);
 const preview=async index=>{await evaluate(`(()=>{const b=document.querySelector('[aria-label="費用インフレの期間${index}の計算結果"]');b.focus();b.click();})()`);await wait(`!!document.querySelector('.inflation-preview-dialog[open]')`,'inflation preview');};
 const row=year=>evaluate(`Array.from(document.querySelectorAll('.inflation-preview-dialog tbody tr')).find(r=>r.children[0].textContent==='${year}年１月')?.textContent`);
 await preview(1);assert.ok((await row(2031)).includes('11,000'));assert.ok((await row(2036)).includes('24,000'));
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await wait(`!document.querySelector('.inflation-preview-dialog')`,'escape closes preview');assert.equal(await evaluate(`document.activeElement.getAttribute('aria-label')`),'費用インフレの期間1の計算結果');
 await evaluate(`document.querySelector('.cost-inflation-editor .check-label input').click()`);await edit('費用インフレの期間1 終了年',2035);
 await evaluate(`Array.from(document.querySelectorAll('.cost-inflation-editor button')).find(b=>b.textContent.includes('期間を追加')).click()`);await computed();
 await edit('期間2 管理費の１回の上昇率（％）',20);await showYear(2036);assert.equal(await amount('管理費（管理組合）')+await amount('管理費の上昇リスク'),13200);
 await preview(2);assert.ok((await row(2036)).includes('13,200'));assert.ok((await row(2036)).includes('11,000'));for(const width of [600,900]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`));}await evaluate(`document.querySelector('[aria-label="インフレの計算結果を閉じる"]').click()`);
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).inflation.inflationPeriods?.length===2`,'saved');
 await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await cdp('Page.reload');await wait(`!!document.querySelector('#view-tab-results')`,'restore');await open();assert.equal(await evaluate(`document.querySelector('[aria-label="期間2 管理費の１回の上昇率（％）"]').value`),'20');
 console.log('Cost inflation verified: separate 5/10-year reviews, monthly expenses, row previews before/after amounts, inherited second-period costs, Escape/focus, small screens, shared persistence and reload.');
}finally{close();}
