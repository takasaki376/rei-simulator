import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio');
const settings={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144,salePriceRatio:100,saleCosts:0,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}]};
const property={...c.defaultProperty,name:'返済先',price:1000,down:0,closing:0,acquisitionTax:0,rate:2,years:10,rent:300000,vacancy:0,depreciation:1000000,depreciationMode:'manual',propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const portfolio=p.addProperty(p.normalizePortfolio(null,property,2026,settings),'source',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='資金元';
const plan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null,saleDate:{year:2026,month:12}}]};
portfolio.purchasePlan=plan;portfolio.purchasePlans=[{id:'test',name:'繰上返済プラン',plan}];portfolio.selectedPurchasePlanId='test';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');
 const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});`});
 await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!document.querySelector('#nav-multi-purchase')`,'page');await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
 await evaluate(`document.querySelector('#nav-multi-purchase').click()`);
 const computed=()=>wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'prepayment calculation');await computed();
 const choose=async(label,value)=>evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const number=async(label,value)=>evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='＋ 繰上返済を追加').click()`);
 await number('繰上返済1の返済額','100');await number('繰上返済1の実行年','2027');await computed();
 await wait(`document.querySelector('.prepayment-results')?.textContent.includes('1,000,000円')`,'owner payment result');
 const a=await evaluate(`document.querySelector('[aria-label="購入プランを切り替え"]').value`);
 await choose('繰上返済1の原資','property');assert.equal(await evaluate(`!!document.querySelector('[aria-label="繰上返済1の金額指定"]')`),false);assert.equal(await evaluate(`!!document.querySelector('[aria-label="繰上返済1の返済額"]')`),false);assert.equal(await evaluate(`!!document.querySelector('[aria-label="繰上返済1の実行年"]')`),false);await choose('繰上返済1の資金種類','sale');await computed();
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))?.purchasePlan?.prepayments?.[0]?.propertySource==='sale'`,'saved recurring payment');
 await evaluate(`document.querySelector('tr[data-year="2027"] button').click()`);await wait(`!!document.querySelector('.year-statement-dialog[open]')`,'statements');
 assert.equal(await evaluate(`document.querySelectorAll('.year-statement-dialog .statement-transfers').length`),2,'PL and CF both show transfers');
 await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__statementCopy=text;}}});document.querySelector('.year-statement-dialog .statement-copy button').click()`);
 await wait(`!!window.__statementCopy`,'copy multi statements');
 const copiedStatement=await evaluate(`window.__statementCopy`);
 assert.ok(copiedStatement.includes('BS：年末の資産・負債'));
 assert.ok(copiedStatement.includes('PL：不動産所得の必要経費'));
 assert.ok(copiedStatement.includes('CF：実際の入出金'));
 assert.ok(copiedStatement.includes('物件ごとの内訳'));
 const findCopied=label=>copiedStatement.split('\n').find(line=>line.split('\t')[0]===label)?.split('\t');
 for(const [label,column] of [['資産合計',2],['家賃収入（空室反映）',3],['運営費の必要経費（小計）',2],['必要経費合計（利息・減価償却費を含む）',3],['不動産所得（全物件合算）',4]]){assert.ok(/^-?\d+$/.test(findCopied(label)?.[column]??''),label);}

 assert.ok(!copiedStatement.split('\n').some(line=>line.split('\t').some(cell=>/^[+−-]?[\d,]+\s*円$/.test(cell))));
 assert.ok(copiedStatement.includes('資金振替（収益・費用の合計対象外）'));

 assert.ok(await evaluate(`document.querySelector('.year-statement-dialog').textContent.includes('繰上返済（元金）')`));
 assert.ok(await evaluate(`document.querySelector('.statement-transfers').textContent.includes('資金元')`));
 await evaluate(`document.querySelector('[aria-label="複数物件のBS／PL／CFを閉じる"]').click()`);
 await evaluate(`Array.from(document.querySelectorAll('.purchase-plan-toolbar button')).find(b=>b.textContent.trim()==='＋ 新しいプラン').click()`);await wait(`!document.querySelector('[aria-label="繰上返済1の返済先"]')`,'new plan has no prepayments');
 await choose('購入プランを切り替え',a);await wait(`!!document.querySelector('[aria-label="繰上返済1の返済先"]')`,'restored independent prepayments');await computed();
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))?.selectedPurchasePlanId===${JSON.stringify(a)}`,'saved selection');
 assert.deepEqual(await evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties`),JSON.parse(JSON.stringify(portfolio.properties)),'registered property simulations are unchanged');
 await evaluate(`window.__reloadPrepayment=true`);await cdp('Page.reload');await wait(`window.__reloadPrepayment!==true&&!!document.querySelector('#nav-multi-purchase')`,'reload');await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await computed();
 assert.equal(await evaluate(`document.querySelector('[aria-label="繰上返済1の原資"]').value`),'property');assert.equal(await evaluate(`document.querySelector('[aria-label="繰上返済1の資金種類"]').value`),'sale');await choose('繰上返済1の資金種類','rent');assert.equal(await evaluate(`!!document.querySelector('[aria-label="繰上返済1の実行年"]')`),false);
 for(const width of [1400,900,600]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),`No overflow at ${width}px`);}
 console.log('Prepayment browser checks passed: owner/property funding, monthly reuse, transfer memos in PL/CF, independent plans, persistence, unchanged properties and responsive layout.');
}finally{close();}
