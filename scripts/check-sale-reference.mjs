import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio');
const good={...c.defaultProjection,startYear:2026,horizon:10,saleAfterMonths:25,salePriceRatio:85,ratePeriods:[],rentPeriods:[{startYear:2026,endYear:null,mode:'amount',value:5000}]};
const bad={...good,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-10}]};
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,price:2000,rent:100000,vacancy:50},2026,good);
portfolio.properties[0].forecasts={optimistic:good,pessimistic:bad};portfolio.properties[0].selectedForecast='optimistic';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const s=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#view-tab-results')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:s.identifier});await evaluate(`document.querySelector('#view-tab-results').click()`);
 await wait(`!!document.querySelector('.sale-yield-reference')`,'reference');
 await evaluate(`document.querySelector('.sale-yield-reference').closest('details').open=true`);
 assert.ok(await evaluate(`document.querySelector('.sale-yield-reference').textContent.includes('21,000,000')`),'Uses full scheduled rent despite 50% vacancy');
 await evaluate(`(()=>{const e=document.querySelector('#sale-month');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'49');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await wait(`document.querySelector('.sale-yield-reference')?.textContent.includes('22,000,000')`,'sale month change');
 assert.ok(await evaluate(`document.querySelector('.sale-yield-reference').textContent.includes('110,000')`));
 await evaluate(`document.querySelector('[aria-label="表示・編集する予測"] [data-forecast="pessimistic"]').click()`);
 await wait(`document.querySelector('.sale-yield-reference')?.textContent.includes('18,000,000')`,'pessimistic reference');
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))?.properties[0]?.selectedForecast==='pessimistic'`,'saved');
 const stored=await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].forecasts`);assert.equal(stored.optimistic.salePriceRatio,85);assert.equal(stored.pessimistic.salePriceRatio,85);
 console.log('Sale-price reference verified: full rent, selected month, optimistic/pessimistic schedules and no automatic sale-price change.');
}finally{close();}
