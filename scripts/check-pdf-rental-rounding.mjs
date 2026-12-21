import fs from 'node:fs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,debugPort,targets,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');
 const {createTypeScriptModules}=await import('./lib/typescript-modules.mjs');const roundingModules=createTypeScriptModules();const roundingCalculator=await roundingModules.load('calculator'),roundingPortfolio=await roundingModules.load('portfolio');
 const roundingSettings={...roundingCalculator.defaultProjection,startYear:2026,horizon:3,saleAfterMonths:36,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}]};
 const roundingFixture=roundingPortfolio.normalizePortfolio(null,{...roundingCalculator.defaultProperty,rent:107500,vacancy:1.5},2026,roundingSettings);
 if(process.env.PDF_RENEWAL==='1'){const management=await roundingModules.load('management');roundingFixture.managementCompanies=[{...management.newManagementCompany('renewal','更新料テスト'),renewalOwnerPercent:50}];roundingFixture.properties[0].managementCompanyId='renewal';roundingFixture.properties[0].facts.renewalTerms={mode:'months',amount:1.1,intervalMonths:24};}
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(roundingFixture))});`});
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});
 await wait(`!!document.querySelector('#view-tab-results')`,'page');
 const distinct=process.env.PDF_DISTINCT_FORECASTS==='1',purchase=process.env.PDF_PURCHASE_PLAN==='1';
 if(distinct){
  await wait(`!!localStorage.getItem('rei-portfolio-v2')`,'initial storage');
  const fixture=await evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));const entry=p.properties[0];const base=entry.projection??JSON.parse(localStorage.getItem('rei-projection-v1'));entry.forecasts={optimistic:{...base,horizon:4,saleAfterMonths:36,ratePeriods:[],rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:5,capEnabled:true,capPercent:0}]},pessimistic:{...base,horizon:4,saleAfterMonths:36,salePriceRatio:85,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:.5}],rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-5}]}};entry.selectedForecast='optimistic';entry.projection=entry.forecasts.optimistic;p.finance={...p.finance,years:3,yearsMode:'manual'};return p;})()`);
  if(purchase){const extra=structuredClone(fixture.properties[0]);extra.id='purchase-extra';extra.facts.name='追加購入の物件';fixture.properties.push(extra);fixture.purchasePlan={forecast:'optimistic',items:[{propertyId:fixture.properties[0].id,year:2026,month:1,initialCash:null,rateAdjustment:-.3,saleDate:{year:2027,month:12}},{propertyId:extra.id,year:2028,month:7,initialCash:1234500,rateAdjustment:-.5,saleDate:{year:2030,month:9}}]};}
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__forecastFixtureApplied=true;localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(fixture))});`});
  await cdp('Page.reload');await wait(`window.__forecastFixtureApplied===true&&!!document.querySelector('#view-tab-results')`,'fixture reload');
 }
 const all=process.env.PDF_SCOPE==='all';
 if(all)await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='選択物件を複製').click()`);
 await evaluate(`const input=document.querySelector('#view-panel-property input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'PDF最新入力テスト');input.dispatchEvent(new Event('input',{bubbles:true}));window.originalOpen=window.open;window.open=(...args)=>{const w=window.originalOpen(...args);if(w)w.print=()=>{w.__printRequested=true};return w;};`);
 await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='PDF出力').click()`);
 await wait(`!!document.querySelector('.pdf-export-dialog[open]')`,'export options');
 assert.equal(await evaluate(`document.querySelectorAll('.pdf-export-dialog input:checked').length`),2);
 if(all)await evaluate(`const select=document.querySelector('.pdf-export-dialog select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(select,'all');select.dispatchEvent(new Event('change',{bubbles:true}));`);
 await evaluate(`document.querySelector('.pdf-export-actions .primary-button').click()`);
 let reportTarget;
 for(let i=0;i<100;i++){const list=await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();reportTarget=list.find(t=>t.id!==targets[0].id&&t.type==='page');if(reportTarget)break;await delay(100);}
 assert.ok(reportTarget,'Report window opens');
 const reportSocket=new WebSocket(reportTarget.webSocketDebuggerUrl);await new Promise(r=>reportSocket.addEventListener('open',r,{once:true}));
 let rid=0;const rp=new Map();reportSocket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=rp.get(m.id);rp.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}});
 const reportCdp=(method,params={})=>new Promise((resolve,reject)=>{rp.set(++rid,{resolve,reject});reportSocket.send(JSON.stringify({id:rid,method,params}));});
 const read=async expression=>(await reportCdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
 for(let i=0;i<200;i++){if(await read(`!!document.querySelector('.report-document')`))break;await delay(100);}
 for(let i=0;i<100;i++){if(await read(`window.__printRequested===true`))break;await delay(100);}
 assert.equal(await read(`window.__printRequested===true`),true,'Print dialog is requested after calculation and layout');
 await wait(`!document.querySelector('.pdf-export-dialog[open]')`,'export completion');
 const info=await read(`({title:document.title,headings:Array.from(document.querySelectorAll('.report-section>h2')).map(h=>h.textContent),cover:Array.from(document.querySelectorAll('.cover')).map(c=>c.innerText).join(' '),coverCount:document.querySelectorAll('.cover').length,text:document.body.innerText,charts:document.querySelectorAll('svg.chart').length})`);
 assert.ok(info.cover?.includes('PDF最新入力テスト'),'Export uses edited input without visiting results');
 assert.ok(info.cover.includes('管理委託先'));assert.ok(info.headings[0].includes('入力条件'));
 assert.ok(info.headings.some(h=>h.includes('各年のBS／PL／CF')));assert.equal(info.charts,(all?16:8)+(purchase?3:0));assert.equal(info.coverCount,all?2:1);
 assert.ok(info.text.includes('楽観的予測'));assert.ok(info.text.includes('悲観的予測'));assert.equal(info.headings.filter(h=>h.includes('シミュレーションの前提：入力条件')).length,all?4:2);
 if(distinct){assert.ok(info.text.includes('基準＋0%'),'Rent ceiling is included in report inputs');const lines=await read(`Array.from(document.querySelectorAll('svg.chart'))[0].querySelectorAll('polyline[data-forecast]')&&Object.fromEntries(Array.from(document.querySelectorAll('svg.chart')[0].querySelectorAll('polyline[data-forecast]')).map(l=>[l.dataset.forecast,l.getAttribute('points')]))`);assert.notEqual(lines.optimistic,lines.pessimistic,'Both independently calculated forecasts appear in the printed graph');}
 if(purchase){assert.ok(info.text.includes('複数物件の購入計画'));assert.ok(info.text.includes('2028年7月'));assert.ok(info.text.includes('1,234,500'));assert.ok(info.text.includes('優遇−0.5ポイント'));assert.ok(info.text.includes('2030年9月末'));}
 assert.ok(info.text.includes('107,500'),'PDF gross monthly rent matches Excel and UI');assert.ok(info.text.includes('1,613'),'PDF vacancy loss is rounded before subtraction');assert.ok(info.text.includes('1,290,000'),'PDF gross annual rent is separate from vacancy risk');
 if(process.env.PDF_RENEWAL==='1'){assert.ok(info.text.includes('新家賃の1.1か月分'));assert.ok(info.text.includes('更新料収入（オーナー受取分）'));assert.ok(info.text.includes('59,125'));}
 assert.ok(!info.text.includes('NaN'));assert.ok(!info.text.includes('undefined'));
 await reportCdp('Emulation.setEmulatedMedia',{media:'print'});
 const bounds=await read(`Array.from(document.querySelectorAll('.report-section')).map(s=>({title:s.querySelector('h2')?.textContent||'cover',height:s.getBoundingClientRect().height,width:s.getBoundingClientRect().width,overflow:s.scrollWidth>s.clientWidth+1}))`);
 assert.ok(bounds.every(s=>!s.overflow),'No horizontally clipped report sections');
 const output=process.env.PDF_OUTPUT;
 if(output){const result=await reportCdp('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,Buffer.from(result.data,'base64'));console.log(`PDF rendered: ${output}`);}
 console.log(JSON.stringify({sections:bounds.length,coverHeight:bounds[0].height,charts:info.charts,title:info.title}));
 reportSocket.close();
 console.log('PDF export browser checks passed: fresh calculation from input tab, section order, full details, graphs, no clipping.');
}finally{close();}



