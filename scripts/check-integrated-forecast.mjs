import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio'),{integratedForecast}=await modules.load('integratedForecast');
const good={...c.defaultProjection,startYear:2026,horizon:40,saleAfterMonths:480,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:2}],ratePeriods:[]};
const bad={...good,salePriceRatio:80,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-1}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:.1}]};
const property={...c.defaultProperty,rent:107500,vacancy:1.5,years:35};const portfolio=p.normalizePortfolio(null,property,2026,good);portfolio.finance.yearsMode='manual';const entry=portfolio.properties[0];entry.forecasts={optimistic:good,pessimistic:bad};entry.selectedForecast='optimistic';entry.projection=good;
const expected={optimistic:integratedForecast(c.projectCashFlow(property,good,c.defaultProfile,true),c.projectCashFlow(property,good,c.defaultProfile)),pessimistic:integratedForecast(c.projectCashFlow(property,bad,c.defaultProfile,true),c.projectCashFlow(property,bad,c.defaultProfile))};
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#view-tab-results')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#view-tab-results').click()`);await wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'results');
 const choose=async label=>evaluate(`Array.from(document.querySelectorAll('.projection-toggle button')).find(b=>b.textContent===${JSON.stringify(label)}).click()`);
 const hover=async(year)=>{await evaluate(`document.querySelector('.integrated-year-target[data-year="${year}"]').scrollIntoView({block:'center',inline:'center'})`);const pos=await evaluate(`(()=>{const r=document.querySelector('.integrated-year-target[data-year="${year}"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);await cdp('Page.bringToFront');await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...pos});await wait(`document.querySelector('.integrated-forecast-tooltip')?.textContent.includes('${year}年')`,'hover tooltip');};
 let firstPoints;
 for(const key of ['optimistic','pessimistic']){
  await choose(key==='optimistic'?'統合グラフ（楽観的予測）':'統合グラフ（悲観的予測）');await wait(`document.querySelector('.integrated-forecast')?.dataset.forecast==='${key}'&&document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'forecast switch');
  assert.equal(await evaluate(`document.querySelectorAll('.integrated-forecast polyline').length`),3);assert.equal(await evaluate(`document.querySelectorAll('.integrated-forecast rect[data-series="cumulative-cf"]').length`),40);assert.equal(await evaluate(`document.querySelectorAll('.integrated-forecast rect[data-series="sale-cumulative"]').length`),40);
  await hover(2041);const point=expected[key][15],text=await evaluate(`document.querySelector('.integrated-forecast-tooltip').textContent`);for(const value of [point.annualCashFlow,point.income,point.expenses,point.cumulative,point.saleCumulative,point.hypotheticalSalePrice])assert.ok(text.includes(Math.round(value).toLocaleString('ja-JP')+'円'),key+' '+value);
  const points=await evaluate(`document.querySelector('.integrated-forecast [data-series="income"]').getAttribute('points')`);if(!firstPoints)firstPoints=points;else assert.notEqual(points,firstPoints);
 }
 const plot=await evaluate(`(()=>{const r=document.querySelector('.integrated-forecast-plot').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:plot});fs.writeFileSync('tmp/integrated-forecast-tooltip.png',Buffer.from(shot.data,'base64'));
 for(const width of [1400,520,390]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),'No page overflow '+width);}
 await choose('累計収支（不動産投資のみ）');await wait(`!document.querySelector('.integrated-forecast')&&!!document.querySelector('.projection-chart[data-axis-mode]')`,'original chart restored');
 console.log('Integrated forecast chart passed: optimistic/pessimistic switches, 2 bar/3 line series, real mouse hover matches existing amounts, responsive scrolling and original charts retained.');
}finally{close();}
