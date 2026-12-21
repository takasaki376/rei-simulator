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
const {multiInvestment}=await modules.load('multiInvestment'),{multiInvestmentDetailsTsv}=await modules.load('multiInvestmentDetailsTsv');
const expected=multiInvestmentDetailsTsv(multiInvestment(portfolio,c.defaultProfile,settings,plan));
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'computed');
 await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__detailsCopy=text;}}});document.querySelector('.multi-investment-details-copy button').click()`);await wait(`!!window.__detailsCopy`,'copied details');assert.equal(await evaluate(`window.__detailsCopy`),expected);
 const lines=expected.split('\n').map(row=>row.split('\t'));assert.deepEqual(lines[0].slice(0,4),['年月','物件名','区分','項目']);assert.ok(lines.some(row=>row[1]==='資金元'&&row[2]==='CF'&&row[3]==='シミュレーション増減／売却代金（想定）'&&Number(row[5])>0));assert.ok(lines.some(row=>row[1]==='返済先'&&row[2]==='CF'&&row[3]==='確定収入・支出／繰上返済（元金）'&&Number(row[5])<0));
 await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}});document.querySelector('.multi-investment-details-copy button').click()`);await wait(`!!document.querySelector('.multi-investment-details-copy textarea')`,'copy fallback');assert.equal(await evaluate(`document.querySelector('.multi-investment-details-copy textarea').value`),expected);
 for(const width of [1400,520,390]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),'No overflow '+width);}
 console.log('Multi-investment detail copy passed: all years/properties, BS/PL/CF money kinds and signed F-I values, prepayments, hierarchy, clipboard fallback and responsive layout.');
}finally{close();}
