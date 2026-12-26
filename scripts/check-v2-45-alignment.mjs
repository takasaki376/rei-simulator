import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const modules=createTypeScriptModules();
const {normalizePortfolio}=await modules.load('portfolio');
const {defaultProperty,defaultProjection,defaultProfile}=await modules.load('calculator');
const {calculateV2PurchaseResults}=await modules.load('v2PurchaseResults');
const {multiInvestmentDetailsTsv}=await modules.load('multiInvestmentDetailsTsv');
const {mergeClassifiedLines}=await modules.load('classifiedCashFlows');
const {moneyKinds,moneyTotal,addMoney,emptyMoney}=await modules.load('moneyClassification');
const {investmentOutlay}=await modules.load('investmentOutlay');
const {ownerCostLabels}=await modules.load('ownerContributions');

const projection={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144};
const portfolio=normalizePortfolio(null,{...defaultProperty,name:'拠出物件A',acquisitionYear:2027,constructionYear:2017,constructionMonth:3,price:2400,rent:100000},2026,projection);
portfolio.finance.yearsMode='manual';
portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'second',facts:{...structuredClone(portfolio.properties[0].facts),name:'拠出物件B'}});
const plan={forecast:'optimistic',items:[
 {propertyId:portfolio.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2035,month:9}},
 {propertyId:'second',year:2028,month:4,initialCash:500000,saleDate:{year:2038,month:4}}],
 prepayments:[
  {id:'owner-payment',targetPropertyId:portfolio.properties[0].id,funding:'owner',year:2030,month:6,amount:1000000},
  {id:'property-payment',targetPropertyId:'second',sourcePropertyId:portfolio.properties[0].id,funding:'property',propertySource:'sale',year:2035,month:10,amount:null}]};
portfolio.purchasePlans=[{id:'plan',name:'拠出計画45',plan}];
portfolio.selectedPurchasePlanId='plan';
portfolio.purchasePlan=structuredClone(plan);
const expected=calculateV2PurchaseResults({portfolio,profile:defaultProfile,projection},plan);
assert(expected.result,expected.error);
const result=expected.result;
const outlay=investmentOutlay(result.rows);
const targetYear=2036;
const cumulativeRows=result.rows.filter(r=>r.calendarYear<=targetYear);
const cumulativeMoney=cumulativeRows.reduce((n,r)=>addMoney(n,r.money),emptyMoney());
const cumulativeLines=mergeClassifiedLines([],cumulativeRows.flatMap(r=>r.parts.flatMap(p=>p.moneyLines))).filter(l=>Math.round(l.value)!==0);
const shown=outlay.find(v=>v.calendarYear===targetYear);
assert(shown&&shown.owner>0,'fixture owner cumulative');
assert(shown.withTransfers>shown.owner,'fixture executed transfer by 2036: '+JSON.stringify(shown));
const purchases=result.components.filter(p=>p.choice.year<=targetYear);
const transferRows=result.prepayments.filter(p=>p.funding==='property'&&p.year<=targetYear&&p.amount>0);
assert.equal(purchases.length,2,'fixture purchases');
assert.ok(transferRows.length>=1,'fixture transfer rows');
const output=multiInvestmentDetailsTsv(result);
const yen=n=>{const r=Math.round(n)||0;return (r>0?'+':'')+r.toLocaleString('ja-JP')+' 円';};
const man=n=>(n/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円';
const folder='tmp/contributions45-alignment';
fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[],q=JSON.stringify;
async function go(path='/v2/purchase-plan/contributions'){
 const old=await b.evaluate('performance.timeOrigin');
 await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+path});
 await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-owner45")','loaded 45 '+path);
}
async function shot(name,width){
 await b.evaluate('scrollTo(0,0)');
 const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');
 const file=folder+'/'+name+'-'+width+'.png';
 fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));
 records.push({name,width,file});
}
const selectYear=async y=>{
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="集計する年"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'${y}');s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await b.wait(`document.querySelector('.v2-owner45-nav-year')?.textContent.includes('${y}年末')`,'year '+y);
};
try{
 await b.cdp('Page.enable');
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("contributions45-seed")){localStorage.setItem('rei-portfolio-v2',${q(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${q(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${q(JSON.stringify(projection))});sessionStorage.setItem("contributions45-seed","1");}Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.__copied=text;}}});window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  await go();
  const raw=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  await selectYear(targetYear);
  const info=await b.evaluate(`(()=>{
   const root=document.querySelector('.v2-owner45');
   const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,centerY:r.y+r.height/2};};
   const nav=root.querySelector('.v2-owner45-nav'),money=root.querySelector('.v2-plan-money'),planCard=root.querySelector('.v2-owner45-plan-card'),metrics=root.querySelector('.v2-owner45-metrics');
   const yearSelect=root.querySelector('select[aria-label="集計する年"]');
   const details=[...root.querySelectorAll('[data-owner45-detail]')];
   return{
    back:root.querySelector(':scope > a')?.textContent.trim(),
    headingGap:rect(root.querySelector('.v2-page-heading')).y-rect(root.querySelector(':scope > a')).bottom,
    navTexts:[...nav.children].map(e=>e.textContent.trim()),
    navLinks:[...nav.querySelectorAll('a')].map(e=>e.textContent.trim()),
    navCurrent:nav.querySelector('[aria-current="page"]')?.textContent.trim(),
    navBg:getComputedStyle(nav).backgroundColor,
    navCenters:[...nav.querySelectorAll('a')].map(e=>rect(e).centerY),
    order:[rect(nav).y,rect(money).y,rect(planCard).y,rect(metrics).y],
    moneyPeriod:money.querySelector('[data-money-classification]').dataset.period,
    moneyHeading:money.querySelector('h3')?.textContent,
    moneyText:money.textContent,
    primary:[...money.querySelectorAll('.v2-plan-money-primary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    secondary:[...money.querySelectorAll('.v2-plan-money-secondary>div')].map(e=>[e.querySelector('b').textContent,e.querySelector('strong').textContent]),
    moneySummary:money.querySelector('details summary')?.textContent.trim(),
    planText:planCard.textContent,
    yearValue:yearSelect.value,
    yearOptions:[...yearSelect.options].map(o=>o.textContent),
    yearUnit:root.querySelector('.v2-owner45-year-unit')?.textContent,
    yearUnitAfterSelect:yearSelect.compareDocumentPosition(root.querySelector('.v2-owner45-year-unit'))&Node.DOCUMENT_POSITION_FOLLOWING,
    outputInPlanCard:!!planCard.querySelector('.v2-owner45-output'),
    outputButton:planCard.querySelector('.v2-owner45-output > button')?.textContent.trim(),
    metricTexts:[...metrics.querySelectorAll('.v2-metric')].map(e=>e.textContent),
    metricValues:[...metrics.querySelectorAll('.v2-metric strong')].map(e=>e.textContent),
    legendRows:[...root.querySelectorAll('.v2-owner45-list button')].map(e=>({text:e.textContent,height:rect(e).height,category:e.dataset.category})),
    detailKinds:details.map(e=>e.dataset.owner45Detail),
    detailSummaries:details.map(e=>e.querySelector('summary').textContent.trim()),
    detailClosedLabels:details.map(e=>e.querySelector('.v2-owner45-closed-label')?.textContent),
    detailOpen:details.map(e=>e.querySelector('details').open),
    explanationBg:getComputedStyle(root.querySelector('[data-owner45-detail="explanation"]').closest('.v2-note')).backgroundColor,
    explanationNestedWhite:!!root.querySelector('[data-owner45-detail="explanation"] .v2-owner45-detail'),
    text:root.textContent,
    buttons:[...root.querySelectorAll('button')].map(e=>e.textContent.trim()),
    help:document.querySelector('a[href="/v2/help"]')?.textContent??'',
    rootRect:rect(root),clientWidth:document.documentElement.clientWidth,
    pageOverflow:document.documentElement.scrollWidth>innerWidth+1};
  })()`);
  assert.ok(info.back.startsWith('← 購入計画へ戻る'),'back link '+width+': '+info.back);
  assert.ok(info.headingGap>=16,'heading gap widened '+width+': '+info.headingGap);
  assert.deepEqual(info.navLinks,['CF比較','年次・財務明細','拠出内訳','変更履歴'],'nav links '+width);
  assert.ok(info.navTexts[0].includes('指定年：2036年末'),'nav year '+width+': '+info.navTexts);
  assert.equal(info.navCurrent,'拠出内訳','nav current '+width);
  assert.equal(info.navBg,'rgb(255, 255, 255)','nav white '+width);
  assert.ok(Math.max(...info.navCenters)-Math.min(...info.navCenters)<6,'nav one line '+width);
  assert.ok(info.order[0]<info.order[1]&&info.order[1]<info.order[2]&&info.order[2]<info.order[3],'order nav<money<plan<metrics '+width+': '+info.order);
  assert.equal(info.moneyPeriod,'cumulative','money period cumulative '+width);
  assert.ok(info.moneyHeading.includes('2026年から2036年末までの累計収支'),'cumulative heading '+width+': '+info.moneyHeading);
  assert.ok(info.moneyText.includes('指定年の1年分ではなく'),'cumulative explanation '+width);
  assert.ok(!info.moneyHeading.includes('2036年の収支'),'not annual label '+width);
  assert.deepEqual(info.primary,Object.keys(moneyKinds).map(k=>[moneyKinds[k],yen(cumulativeMoney[k])]),'cumulative 3 cards common calculation '+width);
  assert.deepEqual(info.secondary,[['確定分から内部積立を確保した残額',yen(cumulativeMoney.confirmed+cumulativeMoney.internal)],['シミュレーション反映後の使える金額',yen(moneyTotal(cumulativeMoney))]],'cumulative 2 cards '+width);
  assert.equal(info.moneySummary,'累計・３区分の費目別内訳','money details summary '+width);
  assert.ok(info.planText.includes('拠出計画45')&&info.planText.includes('使用予測：楽観'),'plan card '+width);
  assert.equal(info.yearValue,'2036','year select value '+width);
  assert.ok(info.yearOptions.includes('2036')&&!info.yearOptions.includes('2036年末'),'year options numeric only '+width);
  assert.equal(info.yearUnit,'年末','year unit '+width);
  assert.ok(info.yearUnitAfterSelect,'year unit after select '+width);
  assert.ok(info.outputInPlanCard,'output inside plan card '+width);
  assert.equal(info.outputButton,'出力・コピー','output button '+width);
  assert.deepEqual(info.metricValues,[man(shown.owner),man(shown.withTransfers-shown.owner),man(shown.withTransfers)],'owner metrics common calculation '+width);
  assert.ok(info.metricTexts.every(t=>t.includes('2036年末までの累計')),'metric cumulative detail '+width+': '+info.metricTexts);
  assert.ok(info.legendRows.length>0,'legend rows '+width);
  assert.ok(info.legendRows.every(r=>r.height<=56),'legend row height compact '+width+': '+JSON.stringify(info.legendRows));
  const expectedLegend=Object.entries(shown.ownerBreakdown).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  assert.deepEqual(info.legendRows.map(r=>r.category),expectedLegend.map(([k])=>k),'legend order common calculation '+width);
  for(const [i,[key,value]] of expectedLegend.entries()){
   assert.ok(info.legendRows[i].text.includes(ownerCostLabels[key])&&info.legendRows[i].text.includes(man(value)),'legend value '+width+' '+key+': '+info.legendRows[i].text);
  }
  assert.deepEqual(info.detailKinds,['source','purchase','transfers','explanation'],'detail cards '+width);
  assert.ok(info.detailSummaries.slice(0,3).every(t=>t.includes('（閉じています）')),'closed labels '+width+': '+info.detailSummaries);
  assert.deepEqual(info.detailClosedLabels,['（閉じています）','（閉じています）','（閉じています）','（閉じています）'],'closed label elements '+width);
  assert.deepEqual(info.detailOpen,[false,false,false,false],'details initially closed '+width);
  assert.ok(!info.explanationNestedWhite,'explanation not nested white card '+width);
  assert.ok(info.text.includes('家賃は元金、次に利息へ先に充当します'),'explanation short text '+width);
  assert.ok(!info.buttons.some(t=>t.includes('PDF')),'no PDF button '+width+': '+info.buttons);
  assert.ok(info.help.includes('使い方'),'help kept '+width);
  assert.ok(!info.pageOverflow,'no page overflow '+width);
  if(width===480){
   assert.ok(info.rootRect.x>=23&&info.rootRect.x<=25,'480 left margin 24px: '+info.rootRect.x);
   assert.ok(info.clientWidth-info.rootRect.right>=23&&info.clientWidth-info.rootRect.right<=25,'480 right margin 24px: '+(info.clientWidth-info.rootRect.right));
  }
  await shot('initial',width);

  // cumulative money details match common calculation, zero lines omitted
  await b.evaluate(`document.querySelector('.v2-plan-money details summary').click()`);
  await b.wait(`document.querySelector('.v2-plan-money details').open`,'money details opens '+width);
  const detailRows=await b.evaluate(`[...document.querySelectorAll('.v2-plan-money details tbody tr')].map(tr=>[...tr.children].map(td=>td.textContent))`);
  assert.deepEqual(detailRows,cumulativeLines.map(l=>[moneyKinds[l.kind],l.label,yen(l.value)]),'cumulative money details '+width);
  assert.ok(detailRows.every(r=>r[2]!=='0 円'&&r[2]!=='+0 円'),'zero money lines omitted '+width);

  // category selection: full-width light-green band below chart total, full-width close button
  await b.evaluate(`document.querySelector('.v2-owner45-list button').click()`);
  await b.wait(`!!document.querySelector('.v2-owner45-selected')`,'selected band '+width);
  const selected=await b.evaluate(`(()=>{
   const band=document.querySelector('.v2-owner45-selected'),chart=document.querySelector('.v2-owner45-chart'),total=document.querySelector('.v2-owner45-chart-total'),list=document.querySelector('.v2-owner45-list');
   const r=e=>e.getBoundingClientRect();
   return{text:band.textContent,bg:getComputedStyle(band).backgroundColor,width:r(band).width,chartWidth:r(chart).width,buttonWidth:r(band.querySelector('button')).width,bandInnerWidth:band.clientWidth-36,belowTotal:r(band).y>=r(total).bottom-1,aboveList:r(band).bottom<=r(list).y+1};
  })()`);
  const [firstKey,firstValue]=expectedLegend[0];
  assert.ok(selected.text.includes(ownerCostLabels[firstKey])&&selected.text.includes(man(firstValue)),'selected content '+width+': '+selected.text);
  assert.equal(selected.bg,'rgb(234, 244, 238)','selected light green '+width);
  assert.ok(Math.abs(selected.width-selected.chartWidth)<2,'selected full width '+width+': '+selected.width+'/'+selected.chartWidth);
  assert.ok(Math.abs(selected.buttonWidth-selected.bandInnerWidth)<2,'selected close full width '+width+': '+selected.buttonWidth+'/'+selected.bandInnerWidth);
  assert.ok(selected.belowTotal&&selected.aboveList,'selected below total above legend '+width);
  await b.evaluate(`document.querySelector('.v2-owner45-selected button').click()`);
  await b.wait(`!document.querySelector('.v2-owner45-selected')`,'selected closes '+width);

  // open purchase and transfer details; 1440 table, 480 row cards
  await b.evaluate(`document.querySelector('[data-owner45-detail="purchase"] summary').click()`);
  await b.evaluate(`document.querySelector('[data-owner45-detail="transfers"] summary').click()`);
  await b.wait(`document.querySelector('[data-owner45-detail="purchase"] details').open&&document.querySelector('[data-owner45-detail="transfers"] details').open`,'details open '+width);
  const tables=await b.evaluate(`(()=>{
   const read=kind=>{const table=document.querySelector('[data-owner45-table="'+kind+'"]');const rows=[...table.querySelectorAll('tbody tr')];const foot=table.querySelector('tfoot tr');
    return{headers:[...table.querySelectorAll('thead th')].map(e=>e.textContent),rows:rows.map(tr=>[...tr.children].map(td=>td.textContent)),labels:rows.map(tr=>[...tr.children].map(td=>td.dataset.label)),foot:foot?[...foot.children].map(td=>td.textContent):null,
     theadDisplay:getComputedStyle(table.querySelector('thead')).display,rowDisplay:rows[0]?getComputedStyle(rows[0]).display:'',cellDisplay:rows[0]?getComputedStyle(rows[0].children[0]).display:'',cellBefore:rows[0]?getComputedStyle(rows[0].children[0],'::before').content:''};};
   return{purchase:read('purchase'),transfers:read('transfers')};
  })()`);
  assert.deepEqual(tables.purchase.headers,['購入時期','物件名','購入時の現金支出','区分'],'purchase headers '+width);
  assert.deepEqual(tables.purchase.rows,purchases.map((p,i)=>[p.choice.year+'/'+String(p.choice.month).padStart(2,'0'),p.name,man(p.initial),(i+1)+'件目の初期自己負担']),'purchase rows current data '+width);
  assert.deepEqual(tables.purchase.foot,['合計','購入時の自己負担のみ',man(purchases.reduce((s,p)=>s+p.initial,0)),'オーナー拠出累計の全額ではありません'],'purchase total '+width);
  assert.deepEqual(tables.transfers.headers,['実行月','資金元 → 返済先','金額','資金の種類'],'transfer headers '+width);
  assert.equal(tables.transfers.rows.length,transferRows.length,'transfer row count '+width);
  for(const [i,p] of transferRows.entries()){
   assert.deepEqual(tables.transfers.rows[i].slice(0,3),[p.year+'/'+String(p.month).padStart(2,'0'),p.sourceName+' → '+p.targetName,man(p.amount)],'transfer row current data '+width+' '+i);
  }
  if(width===480){
   for(const kind of ['purchase','transfers']){
    assert.equal(tables[kind].theadDisplay,'none','480 '+kind+' thead hidden');
    assert.equal(tables[kind].rowDisplay,'block','480 '+kind+' row card');
    assert.equal(tables[kind].cellDisplay,'grid','480 '+kind+' labelled cell');
    assert.ok(tables[kind].cellBefore.includes(tables[kind].headers[0]),'480 '+kind+' cell label: '+tables[kind].cellBefore);
    assert.deepEqual(tables[kind].labels[0],tables[kind].headers,'480 '+kind+' data labels');
   }
  }else{
   assert.notEqual(tables.purchase.theadDisplay,'none','1440 purchase table header visible');
   assert.equal(tables.purchase.rowDisplay,'table-row','1440 purchase table row');
  }
  await shot('details-open',width);

  // explanation opens inside green band with maintained method text
  await b.evaluate(`document.querySelector('[data-owner45-detail="explanation"] summary').click()`);
  await b.wait(`document.querySelector('[data-owner45-detail="explanation"] details').open`,'explanation opens '+width);
  const explanation=await b.evaluate(`document.querySelector('[data-owner45-detail="explanation"]').textContent`);
  assert.ok(explanation.includes('残りを運営費へ金額比で配分'),'explanation allocation '+width);
  assert.ok(explanation.includes('減価償却は現金支出ではありません'),'explanation depreciation '+width);
  assert.ok(explanation.includes('（展開中）'),'explanation open label '+width);

  // output menu inside year card, Excel copy only, clipboard equals shared TSV
  await b.evaluate(`document.querySelector('.v2-owner45-output > button').click()`);
  await b.wait(`!!document.querySelector('.v2-owner45-output-menu')`,'output menu '+width);
  const menu=await b.evaluate(`(()=>{const m=document.querySelector('.v2-owner45-output-menu');return{insidePlanCard:!!m.closest('.v2-owner45-plan-card'),text:m.textContent,buttons:[...m.querySelectorAll('button')].map(e=>e.textContent.trim())};})()`);
  assert.ok(menu.insidePlanCard,'output menu inside year card '+width);
  assert.ok(menu.text.includes('全期間・全物件'),'output scope '+width);
  assert.ok(menu.buttons.includes('Excel用コピー'),'Excel copy button '+width+': '+menu.buttons);
  assert.ok(!menu.buttons.some(t=>t.includes('PDF')),'no PDF in output menu '+width);
  await b.evaluate(`window.__copied=undefined;[...document.querySelectorAll('.v2-owner45-output-menu button')].find(e=>e.textContent.trim()==='Excel用コピー').click()`);
  await b.wait('!!window.__copied','copy '+width);
  assert.equal(await b.evaluate('window.__copied'),output,'copy equals shared TSV '+width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),raw,'view does not write '+width);
 }

 // no-target vs calculated zero distinction
 await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await go();
 await selectYear(2026);
 const noTarget=await b.evaluate(`document.querySelector('.v2-owner45').textContent`);
 assert.ok(noTarget.includes('集計対象はありません'),'normal no-target before first purchase');
 assert.ok(noTarget.includes('算定済み0円とは区別'),'no-target distinguished from zero');
 assert.ok(!noTarget.includes('算定済み：0円'),'no-target is not calculated zero');
 await go('/v2/purchase-plan/contributions?preview=design&state='+encodeURIComponent('算定済み0円'));
 await b.wait(`document.querySelector('.v2-owner45')?.textContent.includes('算定済み：0円')`,'preview calculated zero');
 const zeroText=await b.evaluate(`document.querySelector('.v2-owner45').textContent`);
 assert.ok(zeroText.includes('算定済み：0円'),'calculated zero shown');
 assert.ok(!zeroText.includes('集計対象はありません。算定済み0円とは区別'),'zero is not no-target');
 await go('/v2/purchase-plan/contributions?preview=design&state='+encodeURIComponent('集計対象なし'));
 await b.wait(`document.querySelector('.v2-owner45')?.textContent.includes('集計対象はありません')`,'preview no-target');
 // pending / unavailable state: amounts are dashes, no chart, no copy/PDF
 await go('/v2/purchase-plan/contributions?preview=design&state='+encodeURIComponent('未算出'));
 await b.wait(`document.querySelector('.v2-owner45')?.textContent.includes('未算出です')`,'preview pending');
 const pending=await b.evaluate(`(()=>{const root=document.querySelector('.v2-owner45');return{text:root.textContent,metrics:[...root.querySelectorAll('.v2-owner45-metrics strong')].map(e=>e.textContent),money:[...root.querySelectorAll('.v2-plan-money strong')].map(e=>e.textContent),chart:!!root.querySelector('.v2-owner45-chart'),buttons:[...root.querySelectorAll('button')].map(e=>e.textContent.trim())};})()`);
 assert.ok(pending.metrics.every(v=>v==='—'),'pending metrics dash: '+pending.metrics);
 assert.ok(pending.money.every(v=>v==='—'),'pending money dash: '+pending.money);
 assert.ok(!pending.chart,'pending no chart');
 assert.ok(!pending.buttons.some(t=>t.includes('PDF')),'pending no PDF');
 await b.evaluate(`document.querySelector('.v2-owner45-output > button').click()`);
 await b.wait(`!!document.querySelector('.v2-owner45-output-menu')`,'pending output menu');
 const pendingMenu=await b.evaluate(`document.querySelector('.v2-owner45-output-menu').textContent`);
 assert.ok(pendingMenu.includes('実際のExcelコピーは行いません'),'preview output does not copy');
 assert.deepEqual(await b.evaluate('window.__errors'),[],'no page errors');
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({records,targetYear,cumulativeMoney,shown,purchases:purchases.map(p=>({name:p.name,initial:p.initial})),transferRows},null,2));
 console.log('PASS screen45 alignment: cumulative 3+2 money summary after nav matching common calculation, year+年末 unit, output menu inside year card with Excel copy equal to shared TSV and no PDF, owner metrics/legend matching common calculation, closed labels, explanation without nested white card, 480 margins 24px and purchase/transfer row cards, selected band full-width light-green, no-target vs calculated-zero distinction, pending dashes without chart, help kept, view does not write.');
}finally{b.close();}
