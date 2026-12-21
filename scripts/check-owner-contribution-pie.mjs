import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';

plan.prepayments=[{id:'owner',targetPropertyId:'initial-property',funding:'owner',year:2026,month:12,amount:1000000},{id:'sale',targetPropertyId:'initial-property',funding:'property',propertySource:'sale',sourcePropertyId:'source',year:2026,month:12,amount:null}];

portfolio.properties[0].facts.rent=50000;portfolio.properties[0].facts.costs={...property.costs,management:10000,reserve:20000,other:5000};plan.items[1].initialCash=500000;
const engine=await modules.load('multiInvestment'),{investmentOutlay}=await modules.load('investmentOutlay'),{ownerCostLabels}=await modules.load('ownerContributions');
const expected=investmentOutlay(engine.multiInvestment(portfolio,c.defaultProfile,settings,plan).rows);
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 const check=async(point)=>{await wait(`document.querySelector('.owner-contribution-breakdown h4')?.textContent.includes('${point.calendarYear}年末')`,'selected year pie');const entries=Object.entries(point.ownerBreakdown).filter(([,v])=>v>.00001).sort((a,b)=>b[1]-a[1]);const table=await evaluate(`Array.from(document.querySelectorAll('.owner-contribution-breakdown tbody tr')).map(row=>({key:row.dataset.category,cells:Array.from(row.cells).map(cell=>cell.textContent)}))`);assert.deepEqual(table.map(row=>row.key),entries.map(([key])=>key));for(let i=0;i<entries.length;i++){assert.equal(table[i].cells[1],Math.round(entries[i][1]).toLocaleString('ja-JP')+'円');assert.equal(table[i].cells[2],(entries[i][1]/point.owner*100).toFixed(1)+'%');}assert.ok(await evaluate(`document.querySelector('.owner-contribution-breakdown tfoot').textContent.includes(${JSON.stringify(Math.round(point.owner).toLocaleString('ja-JP')+'円')})`));};
 await check(expected.at(-1));await evaluate(`(()=>{const s=document.querySelector('[aria-label="支出累計の内訳を見る年"]');s.value=s.options[0].value;s.dispatchEvent(new Event('change',{bubbles:true}));})()`);await check(expected[0]);
 await evaluate(`document.querySelectorAll('[data-series="loan-balance"]')[1].dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await check(expected[1]);
 for(const width of [1400,600,390]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),'No overflow '+width);}
 await cdp('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});const clip=await evaluate(`(()=>{const r=document.querySelector('.owner-contribution-breakdown').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync('tmp/owner-contribution-pie.png',Buffer.from(shot.data,'base64'));
 console.log('Owner contribution pie passed: fee categories and descending shares match monthly allocation, cumulative year selection and chart clicks, total matches owner line and responsive layout.');
}finally{close();}
