import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),{normalizePortfolio}=await modules.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await modules.load('calculator'),{calculateV2PurchaseResults}=await modules.load('v2PurchaseResults');
const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144},p=normalizePortfolio(null,{...defaultProperty,name:'04実物件A',acquisitionYear:2027,constructionYear:2017,constructionMonth:3,price:2400,rent:100000},2026,projection);
p.finance.yearsMode='manual';
p.properties.push({...structuredClone(p.properties[0]),id:'second',facts:{...structuredClone(p.properties[0].facts),name:'04実物件B'}});
const plan={forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2035,month:9}},{propertyId:'second',year:2028,month:4,initialCash:500000,saleDate:{year:2038,month:4}}],prepayments:[{id:'owner-payment',targetPropertyId:p.properties[0].id,funding:'owner',year:2030,month:6,amount:1000000}]};
p.purchasePlans=[{id:'plan',name:'実計画04',plan}];p.selectedPurchasePlanId='plan';p.purchasePlan=plan;
const data={portfolio:p,profile:defaultProfile,projection},expected=calculateV2PurchaseResults(data,plan);assert(expected.result,expected.error);
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('04-fixture')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});sessionStorage.setItem('04-fixture','yes');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 const go=async()=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-plan`});await b.wait(`!!document.querySelector('[data-calculation=ready]')`,'calculated result');};
 const money=n=>Math.round(n).toLocaleString('ja-JP')+'円';
 await go();assert.match(await b.evaluate(`document.querySelector('.v2-purchase04-property summary').innerText`),/2027年6月/);
 const year=2030,expectedYear=expected.outlay.find(r=>r.calendarYear===year);
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="内訳を見る年"]');s.value='${year}';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const shown=await b.evaluate(`Array.from(document.querySelectorAll('.v2-plan-results .v2-metric strong')).map(e=>e.textContent)`);
 assert.deepEqual(shown,[money(expectedYear.owner),money(expectedYear.withTransfers),money(expectedYear.balance)]);
 const expectedMoney=expected.result.rows.find(r=>r.calendarYear===year).money;
 const signed=n=>(n>0?'+':'')+Math.round(n).toLocaleString('ja-JP')+' 円';
 assert.deepEqual(await b.evaluate(`[...document.querySelectorAll('.v2-plan-money strong')].map(e=>e.textContent)`),[expectedMoney.confirmed,expectedMoney.internal,expectedMoney.simulation,expectedMoney.confirmed+expectedMoney.internal,expectedMoney.confirmed+expectedMoney.internal+expectedMoney.simulation].map(signed));
 const expectedLines=expected.result.rows.find(r=>r.calendarYear===year).parts.flatMap(part=>part.moneyLines);
 const sums=new Map();for(const line of expectedLines){const key=line.kind+':'+line.label;sums.set(key,(sums.get(key)??0)+line.value);}
 assert.deepEqual(await b.evaluate(`[...document.querySelectorAll('.v2-plan-money tbody tr')].map(e=>e.lastElementChild.textContent)`),[...sums.values()].map(signed));
 assert.match(await b.evaluate(`document.querySelector('.owner-contribution-breakdown h4').textContent`),/2030/);
 const bars=await b.evaluate(`document.querySelectorAll('[data-series=loan-balance]').length`);assert.equal(bars,expected.result.rows.length);
 await b.evaluate(`document.querySelector('[data-year="2030"]').dispatchEvent(new Event('pointerover',{bubbles:true}));`);
 assert.match(await b.evaluate(`document.querySelector('.v2-plan-tooltip').textContent`),/2030年/);
 const category=await b.evaluate(`document.querySelector('.owner-contribution-breakdown [data-category]').getAttribute('data-category')`);
 await b.evaluate(`document.querySelector('.owner-contribution-breakdown [data-category]').dispatchEvent(new MouseEvent('click',{bubbles:true}));`);
 assert.ok(await b.evaluate(`Array.from(document.querySelectorAll('.v2-plan-tooltip')).some(e=>e.textContent.includes('％')||e.textContent.includes('%'))`));
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="使用する予測"]');s.value='standard';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await b.wait(`document.querySelector('[data-result-status=error]')?.textContent.includes('標準')`,'standard unsupported');assert.equal(await b.evaluate(`!!document.querySelector('[data-calculation=ready]')`),false);assert.match(await b.evaluate(`document.querySelector('[data-calculation=unavailable]').textContent`),/標準/);
 assert.equal(JSON.parse(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`)).purchasePlan.forecast,'optimistic');
 await go();
 fs.mkdirSync('tmp/v2-04-check',{recursive:true});
 for(const width of [1440,960,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+width);const height=await b.evaluate('document.documentElement.scrollHeight'),shot=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-04-check/connected-${width}.png`,Buffer.from(shot.data,'base64'));}
 assert.deepEqual(await b.evaluate('window.__errors'),[]);
 console.log(`PASS: real calculation snapshot metrics, ${bars} annual points, selection/tooltip/pie, standard no substitution or write, actual purchase date, 3 widths.`);
}finally{b.close();}
