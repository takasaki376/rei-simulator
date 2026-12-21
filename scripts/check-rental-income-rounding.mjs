import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:3,saleAfterMonths:36,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[]};
const property={...c.defaultProperty,rent:107500,vacancy:1.5};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'second',true);portfolio.finance.yearsMode='manual';portfolio.selectedId='initial-property';portfolio.properties[1].facts.name='２件目';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'second',year:2027,month:7,initialCash:null}]};portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'rounding',name:'端数確認',plan}];portfolio.selectedPurchasePlanId='rounding';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#view-tab-results')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#view-tab-results').click()`);await wait(`document.querySelector('#view-panel-results .deferred-calculation')?.dataset.calculationState==='computed'`,'results');
 assert.ok(await evaluate(`document.querySelector('.breakdown-card').textContent.includes('−1,613')`));
 assert.ok(await evaluate(`Array.from(document.querySelectorAll('.monthly-chart-breakdown > span')).find(e=>e.textContent.startsWith('家賃収入')).textContent.includes('107,500')`));
 await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__roundingCopy=text;}}});document.querySelector('.monthly-breakdown-copy button').click()`);await wait(`!!window.__roundingCopy`,'monthly copy');assert.ok((await evaluate(`window.__roundingCopy`)).includes('2026/01\t家賃収入（登録家賃）\t確定収入・支出\t107500\t'));
 await evaluate(`document.querySelector('.annual-statements .statement-open').click()`);await wait(`!!document.querySelector('.year-statement-dialog[open]')`,'annual PL');assert.ok(await evaluate(`Array.from(document.querySelectorAll('.statement-pl tr')).find(e=>e.textContent.startsWith('年間家賃収入（空室リスク控除後）')).textContent.includes('1,270,644')`));await evaluate(`document.querySelector('[aria-label="BS／PL／CFを閉じる"]').click()`);
 await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'purchase plan');await evaluate(`document.querySelector('.multi-investment-details-copy button').click()`);await wait(`window.__roundingCopy.startsWith('年月\t物件名\t区分\t項目')`,'multi copy');const tsv=await evaluate(`window.__roundingCopy`);assert.ok(tsv.includes('CF\t確定収入・支出／家賃収入（登録家賃）\t確定収入・支出\t1290000\t'));assert.ok(tsv.includes('２件目\tCF\t確定収入・支出／家賃収入（登録家賃）\t確定収入・支出\t645000\t'));
 console.log('Rental rounding browser check passed: loss 1613, gross monthly rent 107500 + separate risk 1613, net annual income 1270644, individual Excel/PL and future purchase-plan Excel.');
}finally{close();}
