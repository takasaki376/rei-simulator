import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules(),{normalizePortfolio}=await modules.load('portfolio'),{defaultProperty,defaultProjection,defaultProfile}=await modules.load('calculator'),{calculateV2PurchaseResults}=await modules.load('v2PurchaseResults'),{investmentOutlay}=await modules.load('investmentOutlay'),{mergeClassifiedLines}=await modules.load('classifiedCashFlows'),{moneyKinds,moneyTotal}=await modules.load('moneyClassification');
const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144};
const portfolio=normalizePortfolio(null,{...defaultProperty,name:'比較物件A',acquisitionYear:2027,constructionYear:2017,constructionMonth:3,price:2400,rent:100000},2026,projection);
portfolio.finance.yearsMode='manual';
portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'second',facts:{...structuredClone(portfolio.properties[0].facts),name:'比較物件B'}});
const plan={forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2035,month:9}},{propertyId:'second',year:2028,month:4,initialCash:500000,saleDate:{year:2038,month:4}}],prepayments:[{id:'owner-payment',targetPropertyId:portfolio.properties[0].id,funding:'owner',year:2030,month:6,amount:1000000}]};
portfolio.purchasePlans=[{id:'plan',name:'比較計画43',plan}];portfolio.selectedPurchasePlanId='plan';portfolio.purchasePlan=structuredClone(plan);
const data={portfolio,profile:defaultProfile,projection},expected=calculateV2PurchaseResults(data,plan);
assert(expected.result,expected.error);
const man=n=>{const r=Math.round(Math.abs(n)/1000)/10;return (n<0&&r>0?'−':'')+r.toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'万円';};
const signed=n=>(n>0&&Math.round(n/1000)>0?'+':'')+man(n);
const yen=n=>{const r=Math.round(n)||0;return (r>0?'+':'')+r.toLocaleString('ja-JP')+' 円';};
const folder='tmp/repayment43-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[],q=JSON.stringify;
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/purchase-plan/repayment-comparison'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector("[data-plan-results=\\"43\\"] .v2-plan-money")','loaded 43');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
const selectYear=async y=>{await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="表示年"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'${y}');s.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.wait(`document.querySelector('.v2-plan-money h3')?.textContent.startsWith('${y}年')`,'year '+y);};
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("repayment43-seed")){localStorage.setItem('rei-portfolio-v2',${q(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${q(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${q(JSON.stringify(projection))});sessionStorage.setItem("repayment43-seed","1");}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  await selectYear(2030);
  const row=expected.result.rows.find(r=>r.calendarYear===2030),without=expected.result.withoutPrepayment.find(r=>r.calendarYear===2030);
  const withOutlay=investmentOutlay(expected.result.rows).find(r=>r.calendarYear===2030),noOutlay=investmentOutlay(expected.result.withoutPrepayment).find(r=>r.calendarYear===2030);
  const lines=mergeClassifiedLines([],row.parts.flatMap(part=>part.moneyLines)).filter(l=>Math.round(l.value)!==0);
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('[data-plan-results="43"]');
   const yearBox=root.querySelector('.v2-compare43-year'),select=yearBox.querySelector('select');
   const nav=root.querySelector('.v2-compare43-nav');
   const money=root.querySelector('.v2-plan-money');
   const metrics=root.querySelector('.v2-compare43-metrics');
   const barsScroll=root.querySelector('.v2-compare43-bars-scroll'),bars=[...root.querySelectorAll('[data-balance-case]')];
   const tableBox=root.querySelector('.v2-compare43-table'),heads=[...tableBox.querySelectorAll('th')];
   const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,centerY:r.y+r.height/2};};
   return{
    yearRect:rect(yearBox),selectRect:rect(select),yearLabel:yearBox.querySelector('.v2-field>span')?.textContent,
    navRect:rect(nav),navBg:getComputedStyle(nav).backgroundColor,navOverflowX:getComputedStyle(nav).overflowX,
    navCenters:[...nav.children].map(e=>rect(e).centerY),navTexts:[...nav.children].map(e=>e.textContent.trim()),
    navCurrent:nav.querySelector('[aria-current="page"]')?.textContent.trim(),
    moneyRect:rect(money),metricsRect:rect(metrics),
    moneyTitle:money.querySelector('h2')?.textContent,moneyHeading:money.querySelector('h3')?.textContent,
    moneyNote:[...money.querySelectorAll('p')].map(e=>e.textContent),
    primary:[...money.querySelectorAll('.v2-plan-money-primary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    secondary:[...money.querySelectorAll('.v2-plan-money-secondary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    detailsOpen:money.querySelector('details').open,
    detailHeads:[...money.querySelectorAll('details thead th')].map(e=>e.textContent),
    metricValues:[...metrics.querySelectorAll('.v2-metric strong')].map(e=>e.textContent),
    barLabels:bars.map(e=>e.querySelector('strong').textContent),barHeights:bars.map(e=>parseFloat(e.querySelector('i').style.height)),
    barRects:bars.map(rect),barsClient:barsScroll.clientWidth,barsScrollWidth:barsScroll.scrollWidth,barsRect:rect(barsScroll),
    tableRows:[...tableBox.querySelectorAll('tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent)),
    tableClient:tableBox.clientWidth,tableScrollWidth:tableBox.scrollWidth,headRects:heads.map(rect),tableRect:rect(tableBox),
    text:root.textContent,footer:root.querySelector('footer')?.textContent??'',
    help:document.querySelector('a[href="/v2/help"]')?.textContent??'',
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  assert.equal(info.yearLabel,'表示年','year label visible '+width);
  assert.ok(Math.abs(info.selectRect.width-info.yearRect.width)<2,'year select full width '+width+': '+info.selectRect.width+'/'+info.yearRect.width);
  assert.ok(info.yearRect.y<info.navRect.y&&info.navRect.y<info.moneyRect.y&&info.moneyRect.y<info.metricsRect.y,'order year<nav<money<metrics '+width);
  assert.equal(info.navBg,'rgb(255, 255, 255)','nav white '+width);
  assert.ok(Math.max(...info.navCenters)-Math.min(...info.navCenters)<6,'nav one line '+width+': '+info.navCenters);
  assert.deepEqual(info.navTexts,['CF比較','年次・財務明細','拠出内訳','変更履歴','出力・コピー'],'nav items '+width);
  assert.equal(info.navCurrent,'CF比較','nav current '+width);
  assert.equal(info.moneyTitle,'収支３区分サマリー','money title '+width);
  assert.ok(info.moneyHeading.startsWith('2030年'),'money heading year '+width);
  assert.ok(info.moneyNote.some(t=>t.includes('この購入計画の全物件合計')),'all-properties note '+width);
  assert.deepEqual(info.primary,Object.keys(moneyKinds).map(k=>[moneyKinds[k],yen(row.money[k])]),'money 3 cards match common calculation '+width);
  assert.deepEqual(info.secondary,[['確定分から内部積立を確保した残額',yen(row.money.confirmed+row.money.internal)],['シミュレーション反映後の使える金額',yen(moneyTotal(row.money))]],'money 2 cards '+width);
  assert.equal(info.detailsOpen,false,'details initially closed '+width);
  assert.deepEqual(info.detailHeads,['金額区分','項目','金額（円／年）'],'details columns '+width);
  assert.deepEqual(info.metricValues,[signed(row.balance-without.balance),man(withOutlay.owner),signed(row.investmentCashFlow)],'metrics man 1 decimal '+width);
  for(const v of [...info.metricValues,...info.barLabels,...info.tableRows.flat().filter(t=>t.includes('万円'))])assert.match(v,/^[+−]?[\d,]+\.\d万円$/,'one decimal man: '+v);
  assert.equal(info.barLabels.length,2,'two bars kept '+width);
  assert.deepEqual(info.barLabels,[man(without.balance),man(row.balance)],'bar labels '+width);
  assert.ok(Math.abs(info.barHeights[1]-row.balance/Math.max(1,row.balance,without.balance)*150)<.001,'bar height ratio '+width);
  assert.equal(info.tableRows.length,5,'comparison table 5 rows '+width);
  assert.deepEqual(info.tableRows[3],['2030年末の残債',man(without.balance),man(row.balance),signed(row.balance-without.balance)],'table balance row '+width);
  assert.ok(info.text.includes('返済額軽減型では翌月から通常返済額が減り'),'repayment-reduction explanation kept '+width);
  assert.ok(!info.text.includes('期間短縮型'),'no period-shortening explanation '+width);
  assert.ok(!info.footer.includes('未接続')&&info.footer.includes('保存済みの入力条件に基づく概算'),'footer connected wording '+width+': '+info.footer);
  assert.ok(info.help.includes('使い方'),'help kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  if(width===480){
   assert.ok(info.barsScrollWidth>info.barsClient,'480 bars horizontal scroll: '+info.barsScrollWidth+'/'+info.barsClient);
   assert.ok(info.barRects[0].x>=info.barsRect.x-1&&info.barRects[0].right<=info.barsRect.right+1,'480 first bar visible: '+JSON.stringify([info.barsRect,info.barRects]));
   assert.ok(info.barRects[1].x>=info.barsRect.right-1,'480 second bar initially off-screen right: '+info.barRects[1].x+'/'+info.barsRect.right);
   assert.ok(info.tableScrollWidth>info.tableClient,'480 table horizontal scroll');
   assert.ok(info.headRects[1].x<info.tableRect.right,'480 second column partly visible');
   assert.ok(info.headRects[2].x>=info.tableRect.right-1,'480 third column initially off-screen: '+info.headRects[2].x+'/'+info.tableRect.right);
  }else{
   assert.ok(info.barRects[1].right<=info.barsRect.right+1,'1440 both bars visible');
  }
  await shot('initial',width);
  // open details and compare every line with the common calculation
  await b.evaluate(`document.querySelector('.v2-plan-money details summary').click()`);
  await b.wait(`document.querySelector('.v2-plan-money details').open`,'details opens '+width);
  const detailRows=await b.evaluate(`[...document.querySelectorAll('.v2-plan-money details tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent))`);
  assert.deepEqual(detailRows,lines.map(l=>[moneyKinds[l.kind],l.label,yen(l.value)]),'details lines match common calculation '+width+' ('+lines.length+' rows)');
  await shot('details-open',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }
 // nav transition at 1440
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();
 await b.evaluate(`[...document.querySelectorAll('.v2-compare43-nav a')].find(a=>a.textContent.trim()==='年次・財務明細').click()`);
 await b.wait(`location.pathname==='/v2/purchase-plan/statements'`,'nav transition to statements');
 await go();
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records},null,2));
 console.log('PASS screen43 alignment: full-width year select, white one-line nav, 3+2 money summary (all-properties total) before metrics, details lines match common calculation, man 1 decimal, 480 bars/table horizontal scroll with second bar/third column initially off-screen, repayment-reduction explanation, connected footer, year switch, nav transition, view does not write.');
}finally{b.close();}
