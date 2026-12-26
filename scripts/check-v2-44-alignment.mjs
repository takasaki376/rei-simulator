import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),{normalizePortfolio}=await modules.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await modules.load('calculator'),{calculateV2PurchaseResults}=await modules.load('v2PurchaseResults'),{multiInvestmentDetailsTsv}=await modules.load('multiInvestmentDetailsTsv'),{mergeClassifiedLines}=await modules.load('classifiedCashFlows'),{moneyKinds,moneyTotal}=await modules.load('moneyClassification');
const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144};
const portfolio=normalizePortfolio(null,{...defaultProperty,name:'明細物件A',acquisitionYear:2027,constructionYear:2017,constructionMonth:3,price:2400,rent:100000},2026,projection);
portfolio.finance.yearsMode='manual';
portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'second',facts:{...structuredClone(portfolio.properties[0].facts),name:'明細物件B'}});
const plan={forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2035,month:9}},{propertyId:'second',year:2028,month:4,initialCash:500000,saleDate:{year:2038,month:4}}],prepayments:[{id:'owner-payment',targetPropertyId:portfolio.properties[0].id,funding:'owner',year:2030,month:6,amount:1000000}]};
portfolio.purchasePlans=[{id:'plan',name:'明細計画44',plan}];portfolio.selectedPurchasePlanId='plan';portfolio.purchasePlan=structuredClone(plan);
const data={portfolio,profile:defaultProfile,projection},expected=calculateV2PurchaseResults(data,plan);
assert(expected.result,expected.error);
const output=multiInvestmentDetailsTsv(expected.result);
const man=(n,signed=false)=>{const r=Math.round(Math.abs(n)/1000)/10;return (n<0&&r>0?'−':signed&&n>0&&r>0?'+':'')+r.toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'万円';};
const yen=n=>{const r=Math.round(n)||0;return (r>0?'+':'')+r.toLocaleString('ja-JP')+' 円';};
const folder='tmp/statements44-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[],q=JSON.stringify;
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/statements'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector("[data-plan-results=\\"44\\"] .v2-plan-money")','loaded 44');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
const select=async(label,value)=>{await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="${label}"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'${value}');s.dispatchEvent(new Event('change',{bubbles:true}));})()`);};
const selectYear=async y=>{await select('表示年',y);await b.wait(`document.querySelector('.v2-plan44-target')?.textContent.includes('対象年：${y}年')`,'year '+y);};
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("statements44-seed")){localStorage.setItem('rei-portfolio-v2',${q(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${q(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${q(JSON.stringify(projection))});sessionStorage.setItem("statements44-seed","1");}Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.__copied=text;}}});window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  await selectYear(2030);
  const row=expected.result.rows.find(r=>r.calendarYear===2030);
  const lines=mergeClassifiedLines([],row.parts.flatMap(part=>part.moneyLines)).filter(l=>Math.round(l.value)!==0);
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('[data-plan-results="44"]');
   const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,centerY:r.y+r.height/2};};
   const nav=root.querySelector('.v2-plan44-nav'),money=root.querySelector('.v2-plan-money'),target=root.querySelector('.v2-plan44-target');
   const annual=root.querySelector('.v2-plan44-annual-table');
   const property=root.querySelector('[data-statement-property]');
   const summary=property.querySelector('summary');
   const income=[...property.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.includes('賃貸収入の明細'));
   const expense=[...property.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.includes('必要経費合計・不動産所得'));
   const deposits=property.querySelector('[data-deposits]');
   return{
    back:root.querySelector(':scope > a')?.textContent.trim(),
    navTexts:[...nav.children].map(e=>e.textContent.trim()),navCurrent:nav.querySelector('[aria-current="page"]')?.textContent.trim(),
    navBg:getComputedStyle(nav).backgroundColor,navCenters:[...nav.children].map(e=>rect(e).centerY),
    filterLabels:[...root.querySelectorAll('.v2-plan44-filters .v2-field>span')].map(e=>e.textContent),
    moneyTitle:money.querySelector('h2')?.textContent,moneyHeading:money.querySelector('h3')?.textContent,
    primary:[...money.querySelectorAll('.v2-plan-money-primary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    secondary:[...money.querySelectorAll('.v2-plan-money-secondary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    order:[rect(nav).y,rect(money).y,rect(target).y],
    targetText:target.textContent,targetCopy:[...target.querySelectorAll('button')].map(e=>e.textContent.trim()),
    stateButtons:[...root.querySelectorAll('.v2-plan44-states button')].map(e=>[e.textContent.trim(),e.disabled,e.getAttribute('aria-pressed')]),
    stateSelectVisible:getComputedStyle(root.querySelector('.v2-plan44-state-select')).display!=='none',
    statesVisible:getComputedStyle(root.querySelector('.v2-plan44-states')).display!=='none',
    controlsText:root.querySelector('.v2-plan44-controls').textContent,
    expanded:root.querySelector('[data-expanded-properties]').textContent,
    metrics:[...root.querySelectorAll('.v2-statement-summary .v2-metric')].map(e=>[e.querySelector('span')?.textContent??e.textContent,e.querySelector('strong').textContent]),
    metricLabels:[...root.querySelectorAll('.v2-statement-summary .v2-metric')].map(e=>e.textContent),
    totalRows:[...root.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.includes('全物件合計の年間収支・税効果'))?.querySelectorAll('tbody tr').length,
    totalText:[...root.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.includes('全物件合計の年間収支・税効果'))?.textContent,
    annualRows:annual.querySelectorAll('tbody tr').length,annualClient:annual.clientHeight,annualScroll:annual.scrollHeight,
    annualOverflowY:getComputedStyle(annual).overflowY,
    summaryLines:summary.innerText.split('\\n').map(s=>s.trim()).filter(Boolean),
    incomeLabels:[...income.querySelectorAll('tbody th')].map(e=>e.textContent),
    expenseLabels:[...expense.querySelectorAll('tbody th')].map(e=>e.textContent),
    depositsValue:Number(deposits.dataset.deposits),depositsColor:getComputedStyle(deposits).color,depositsClass:deposits.className,
    copyButtons:[...root.querySelectorAll('button')].map(e=>e.textContent.trim()).filter(t=>t==='Excel用にコピー'),
    text:root.textContent,help:document.querySelector('a[href="/v2/help"]')?.textContent??'',
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  assert.ok(info.back.startsWith('← 購入計画へ戻る'),'back link '+width+': '+info.back);
  assert.deepEqual(info.navTexts,['CF比較','年次・財務明細','拠出内訳','変更履歴','出力・コピー'],'5-link nav '+width);
  assert.equal(info.navCurrent,'年次・財務明細','nav current '+width);
  assert.equal(info.navBg,'rgb(255, 255, 255)','nav white '+width);
  assert.ok(Math.max(...info.navCenters)-Math.min(...info.navCenters)<6,'nav one line '+width);
  assert.deepEqual(info.filterLabels,['表示年','表示区分'],'filters '+width);
  assert.equal(info.moneyTitle,'収支３区分サマリー','money title '+width);
  assert.ok(info.moneyHeading.startsWith('2030年'),'money heading '+width);
  assert.deepEqual(info.primary,Object.keys(moneyKinds).map(k=>[moneyKinds[k],yen(row.money[k])]),'money 3 cards common calculation '+width);
  assert.deepEqual(info.secondary,[['確定分から内部積立を確保した残額',yen(row.money.confirmed+row.money.internal)],['シミュレーション反映後の使える金額',yen(moneyTotal(row.money))]],'money 2 cards '+width);
  assert.ok(info.order[0]<info.order[1]&&info.order[1]<info.order[2],'order nav<money<target '+width+': '+info.order);
  assert.ok(info.targetText.includes('対象年：2030年')&&info.targetText.includes('全2物件')&&info.targetText.includes('使用予測：楽観'),'target band '+width+': '+info.targetText);
  assert.deepEqual(info.targetCopy,['Excel用にコピー'],'target copy button '+width);
  assert.equal(info.stateButtons.length,6,'six year states '+width);
  assert.ok(info.stateButtons.some(([label,disabled])=>label==='購入初年'&&!disabled),'purchase state enabled '+width);
  assert.ok(info.stateButtons.some(([label,disabled])=>label==='売却年'&&!disabled),'sale state enabled '+width);
  if(width===480){assert.ok(info.stateSelectVisible&&!info.statesVisible,'480 state pulldown only');}
  else{assert.ok(!info.stateSelectVisible&&info.statesVisible,'1440 state buttons only');}
  assert.ok(info.controlsText.includes('全物件合計')&&info.controlsText.includes('物件別に表示')&&info.controlsText.includes('0円の項目を表示：ON'),'controls band '+width);
  assert.ok(info.expanded.includes('明細物件A')&&info.expanded.includes('展開中'),'expanded property name '+width+': '+info.expanded);
  assert.ok(info.metricLabels[0].includes('全物件の年間収支')&&info.metricLabels[2].includes('本業税効果込み（参考）'),'metrics keep tax reference separation '+width);
  assert.deepEqual(info.metrics.map(m=>m[1]),[man(row.cashFlow,true),man(row.cumulative),man(row.cashFlowWithTax,true)],'metrics man 1 decimal '+width);
  assert.ok(info.totalText.includes('毎月の運用収支')&&info.totalText.includes('定期・一時的な収支'),'regular/temporary rows kept '+width);
  assert.ok(info.totalText.includes('通常の運用収支')&&info.totalText.includes('購入・売却などの一時的な収支'),'CF supplement '+width);
  assert.equal(info.annualRows,expected.result.rows.length,'annual list all years, not limited '+width);
  assert.ok(info.annualScroll>info.annualClient,'annual list inner vertical scroll '+width+': '+info.annualScroll+'/'+info.annualClient);
  assert.ok(['auto','scroll'].includes(info.annualOverflowY),'annual overflow-y '+width);
  assert.ok(info.summaryLines[0].includes('明細物件A'),'property summary first line '+width+': '+info.summaryLines);
  assert.ok(info.summaryLines[1]?.includes('購入：2027年6月')&&info.summaryLines[1].includes('売却予定：2035年9月')&&info.summaryLines[1].includes('対象年：2030年')&&info.summaryLines[1].includes('予測ケース：楽観'),'property meta second line '+width+': '+info.summaryLines);
  assert.ok(info.incomeLabels.some(l=>/家賃収入/.test(l)),'gross rent in income table '+width+': '+info.incomeLabels);
  assert.ok(info.incomeLabels.some(l=>/空室リスク/.test(l)),'vacancy in income table '+width);
  assert.ok(info.incomeLabels.some(l=>/更新料/.test(l)),'renewal in income table '+width);
  assert.ok(!info.expenseLabels.some(l=>/家賃収入|空室リスク|更新料収入/.test(l)),'income lines not in expense table '+width+': '+info.expenseLabels);
  const part=row.parts[0];
  assert.equal(info.depositsValue,Math.round(part.deposits),'deposits value common calculation '+width);
  if(part.deposits<0)assert.equal(info.depositsColor,'rgb(181, 45, 36)','negative deposits red '+width);
  assert.equal(info.copyButtons.length,2,'two Excel copy buttons '+width);
  assert.ok(info.help.includes('使い方'),'help kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  await shot('initial',width);
  // money details lines match common calculation
  await b.evaluate(`document.querySelector('.v2-plan-money details summary').click()`);
  await b.wait(`document.querySelector('.v2-plan-money details').open`,'money details opens '+width);
  const detailRows=await b.evaluate(`[...document.querySelectorAll('.v2-plan-money details tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent))`);
  assert.deepEqual(detailRows,lines.map(l=>[moneyKinds[l.kind],l.label,yen(l.value)]),'money details lines '+width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }
 // interactions at 1440
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();await selectYear(2030);
 // year state: purchase -> first purchase year, sale -> first sale year
 await b.evaluate(`[...document.querySelectorAll('.v2-plan44-states button')].find(e=>e.textContent.trim()==='購入初年').click()`);
 await b.wait(`document.querySelector('.v2-plan44-target').textContent.includes('対象年：2027年')`,'purchase state year');
 assert.match(await b.evaluate(`document.querySelector('[data-plan-results="44"]').innerText`),/購入時の初期自己負担/,'initial payment in purchase year CF');
 await b.evaluate(`[...document.querySelectorAll('.v2-plan44-states button')].find(e=>e.textContent.trim()==='売却年').click()`);
 await b.wait(`document.querySelector('.v2-plan44-target').textContent.includes('対象年：2035年')`,'sale state year');
 await selectYear(2030);
 // property view + zero toggle + kind filter
 await b.evaluate(`[...document.querySelectorAll('.v2-plan44-controls label')].find(e=>e.textContent.includes('物件別に表示')).querySelector('input').click()`);
 await b.wait(`!document.querySelector('.v2-statement-summary')`,'property view hides total metrics');
 assert.ok((await b.evaluate(`document.querySelector('[data-expanded-properties]').textContent`)).includes('明細物件B'),'both expanded in property view');
 await select('表示区分','PL');
 await b.wait(`[...document.querySelectorAll('[data-statement-property] tbody tr')].every(r=>r.dataset.category==='PL')`,'PL filter');
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='0円の項目を表示：ON').click()`);
 assert.ok(await b.evaluate(`[...document.querySelectorAll('[data-statement-property] tbody tr')].every(r=>r.className==='total'||r.cells[1].textContent!=='0')`),'zero rows hidden');
 // close first property, expanded band updates
 await b.evaluate(`document.querySelector('[data-statement-property] summary').click()`);
 await b.wait(`!document.querySelector('[data-expanded-properties]').textContent.includes('明細物件A')`,'expanded band updates');
 // negative deposits are red (purchase year)
 await select('表示区分','all');
 await selectYear(2027);
 const dep2027=expected.result.rows.find(r=>r.calendarYear===2027).parts[0].deposits;
 assert.ok(dep2027<0,'fixture deposits negative in 2027: '+dep2027);
 const depInfo=await b.evaluate(`(()=>{const e=document.querySelector('[data-statement-property] [data-deposits]');return{value:Number(e.dataset.deposits),color:getComputedStyle(e).color};})()`);
 assert.equal(depInfo.value,Math.round(dep2027),'deposits 2027 value');
 assert.equal(depInfo.color,'rgb(181, 45, 36)','negative deposits red');
 await selectYear(2030);
 // copy content equals the shared TSV (output range unchanged)
 await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Excel用にコピー').click()`);
 await b.wait('!!window.__copied','copy');
 assert.equal(await b.evaluate('window.__copied'),output,'copy equals shared TSV');
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 //算定不可: no saved plan data
 await b.evaluate(`localStorage.clear();sessionStorage.clear();`);
 const old=await b.evaluate('performance.timeOrigin');
 await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/statements'});
 await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector("[data-plan-results=\\"44\\"]")','unavailable loaded');
 const unavailable=await b.evaluate(`document.querySelector('[data-plan-results="44"]').textContent`);
 assert.ok(unavailable.includes('収支３区分サマリー'),'unavailable keeps summary frame');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records,unavailable:unavailable.slice(0,300)},null,2));
 console.log('PASS screen44 alignment: back link, 5-link white nav, year/kind filters, 3+2 money summary (all-properties) with details matching common calculation, target band with Excel copy, year-state switch (480 pulldown), controls band with expanded names, annual list inner vertical scroll without row limit, property meta second line, rental income lines in income table, deposits value/red when negative, CF supplement, Excel copy equals shared TSV, property/zero/kind interactions, unavailable frame, view does not write.');
}finally{b.close();}
