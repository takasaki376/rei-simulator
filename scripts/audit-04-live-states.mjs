import fs from 'node:fs';import {startAuditBrowser} from './lib/audit-browser.mjs';import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const folder='tmp/audit04',svg=JSON.parse(fs.readFileSync(folder+'/svg-deltas.json','utf8'));
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),m=await mods.load('management');
const settings={...c.defaultProjection,startYear:2026,horizon:40,saleAfterMonths:120};
function fixture(name){
 const facts={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,constructionYear:2008,constructionMonth:3,propertyType:'condominium',closing:140,acquisitionTax:20,costs:{management:6000,reserve:7500,other:0,tax:7500,insurance:1000}},portfolio=p.normalizePortfolio(null,facts,2026,settings),first=portfolio.properties[0],company=m.newManagementCompany('audit-company','青葉プロパティ');
 first.id='p1';portfolio.selectedId='p1';first.managementCompanyId=company.id;first.forecasts={optimistic:settings,pessimistic:settings};first.selectedForecast='optimistic';portfolio.managementCompanies=[company];
 const second=structuredClone(first),third=structuredClone(first);second.id='p2';second.facts.name='三軒茶屋ハイツ';third.id='p3';third.facts.name='大宮ガーデン';portfolio.properties.push(second,third);
 const plan={forecast:'optimistic',items:[{propertyId:'p1',year:2026,month:1,initialCash:null,saleDate:{year:2036,month:12}},{propertyId:'p2',year:2028,month:1,initialCash:null,saleDate:{year:2038,month:12}},{propertyId:'p3',year:2030,month:1,initialCash:null,saleDate:{year:2055,month:12}}],prepayments:[{id:'pre1',funding:'property',propertySource:'sale',sourcePropertyId:'p1',targetPropertyId:'p3',year:2037,month:1,amount:null}]};
 const actions=[];
 if(name.includes('繰上返済なし'))plan.prepayments=[];
 if(name.includes('充当額0円')){plan.items[0].saleDate={year:2035,month:9};plan.prepayments=[{id:'owner-zero',funding:'owner',targetPropertyId:'p1',year:2036,month:6,repeat:true,amount:100000},{id:'sale-zero',funding:'property',propertySource:'sale',sourcePropertyId:'p2',targetPropertyId:'p1',year:2037,month:1,amount:null},{id:'rent-zero',funding:'property',propertySource:'rent',sourcePropertyId:'p3',targetPropertyId:'p1',year:2037,month:1,amount:null}];}
 if(name.includes('初期自己負担0円')){plan.items[0].initialCash=0;plan.items[0].buildingAtPurchase='sameAge';}
 if(name.includes('１件目の初期自己負担'))plan.items[0].initialCash=3000000;
 if(name.includes('購入日と金利')){first.facts.purchaseTerms={date:'2027-06-15',rate:1.8,initialCash:4400000};plan.items[0].saleDate=null;first.forecasts={optimistic:{...settings,saleAfterMonths:100},pessimistic:{...settings,saleAfterMonths:100}};}
 if(name.includes('全物件を折りたたみ'))actions.push({kind:'accordion',open:false});
 if(name.includes('３物件の条件'))actions.push({kind:'accordion',open:true});
 if(name.includes('年間収支'))actions.push({kind:'mode',text:'年間収支（③と同じ基準）'});
 if(name.includes('累計収支'))actions.push({kind:'mode',text:'累計収支'});
 if(name.includes('拡大OFF'))actions.push({kind:'checkbox',text:'通常年',checked:false});
 if(name.includes('拡大ON')){first.forecasts={optimistic:{...settings,salePriceRatio:500},pessimistic:{...settings,salePriceRatio:500}};plan.prepayments=[];actions.push({kind:'checkbox',text:'通常年',checked:true});}
 if(name.includes('税効果ON'))actions.push({kind:'checkbox',text:'本業の税効果',checked:true});
 if(name.includes('ツールチップ')||name.includes('内訳と'))actions.push({kind:'hover',year:name.includes('2045')?2045:2035});
 if(/年間CF・拡大|年間収支/.test(name)&&!actions.some(a=>a.kind==='hover'))actions.push({kind:'hover',year:2035});
 if(name.includes('2045年末'))actions.push({kind:'year',year:2045});
 if(name.includes('３区分内訳展開'))actions.push({kind:'classificationDetails'});
 if(name.includes('物件・金利優遇'))actions.push({kind:'select',label:'1件目 金利優遇'});
 if(name.includes('年月カレンダー'))actions.push({kind:'calendar',label:'1件目 購入年月をカレンダーで選択'});
 if(name.includes('入力エラー'))actions.push({kind:'invalidCash'});
 if(name.includes('入力不足')){delete first.facts.constructionYear;delete first.facts.constructionMonth;actions.push({kind:'missingMonth'});}
 if(name.includes('計算エラー'))plan.items[1].propertyId='p1';
 if(name.includes('結果なし'))plan.items=[];
 if(name.includes('結果未算出')||name.includes('結果更新中')||name.includes('計算エラー'))actions.push({kind:'unavailableResultState',state:name});
 if(/自動保存/.test(name))actions.push({kind:'accordion',open:false});
 if(name.includes('保存中'))actions.push({kind:'saving'});
 if(name.includes('保存できません'))actions.push({kind:'saveFailure'});
 if(name.includes('別の画面で変更'))actions.push({kind:'conflict'});
 if(name.includes('算定済み全額0円')){
  plan.prepayments=[];portfolio.finance={...portfolio.finance,down:2400};company.finance={...portfolio.finance,down:2400,rate:0,vacancy:0};
  for(const property of portfolio.properties){property.facts.rent=0;property.facts.closing=0;property.facts.acquisitionTax=0;property.facts.costs={management:0,reserve:0,other:0,tax:0,insurance:0};property.forecasts={optimistic:{...settings,salePriceRatio:0,saleCosts:0},pessimistic:{...settings,salePriceRatio:0,saleCosts:0}};}
  for(const row of plan.items)row.initialCash=0;
 }
 portfolio.purchasePlans=[{id:'audit-plan',name:'段階購入・3物件プラン',plan}];portfolio.selectedPurchasePlanId='audit-plan';portfolio.purchasePlan=plan;
 return {portfolio,actions};
}
let b=await startAuditBrowser();const records=fs.existsSync(folder+'/live-states.json')?JSON.parse(fs.readFileSync(folder+'/live-states.json','utf8')).records:[];let seedId;
const type=async(label,value)=>{const exists=await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="${label}"]');if(!e)return false;e.scrollIntoView({block:'center'});e.focus();e.select();return true;})()`);if(!exists)return false;await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});await b.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});if(value)await b.cdp('Input.insertText',{text:value});return true;};
try{
 await b.cdp('Page.enable');
 for(const [i,file]of svg.files.entries()){
  if(records.some(r=>r.file===file.file&&r.status==='captured'))continue;
  const name=file.file.split('/').at(-1),{portfolio,actions}=fixture(name),record={file:file.file,width:file.width,status:'captured',actions:[]};
  try{
   if(seedId)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedId});seedId=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.addEventListener('beforeunload',e=>e.stopImmediatePropagation(),true);if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});}` })).identifier;
   await b.cdp('Emulation.setDeviceMetricsOverride',{width:file.width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/purchase-plan`});await b.wait('!!document.querySelector(".v2-purchase04")','purchase04');await b.evaluate('document.fonts.ready');
   for(const a of actions){let result;
    if(a.kind==='accordion')result=await b.evaluate(`[...document.querySelectorAll('.v2-purchase04-property')].map(e=>e.open=${a.open})`);
    else if(a.kind==='mode')result=await b.evaluate(`(()=>{const e=[...document.querySelectorAll('.v2-inline-tabs button')].find(e=>e.textContent===${JSON.stringify(a.text)});if(!e)return false;e.click();return true;})()`);
    else if(a.kind==='checkbox')result=await b.evaluate(`(()=>{const e=[...document.querySelectorAll('.v2-plan-results label')].find(e=>e.textContent.includes(${JSON.stringify(a.text)}))?.querySelector('input');if(!e)return false;if(e.checked!==${a.checked})e.click();return {checked:e.checked};})()`);
    else if(a.kind==='year')result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="内訳を見る年"]');if(!e)return false;e.value='${a.year}';e.dispatchEvent(new Event('change',{bubbles:true}));return {value:e.value};})()`);
    else if(a.kind==='hover')result=await b.evaluate(`(()=>{const e=document.querySelector('[data-year="${a.year}"]');if(!e)return false;e.scrollIntoView({block:'center'});e.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));return true;})()`);
    else if(a.kind==='select')result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="${a.label}"]');if(!e)return {missing:true};e.scrollIntoView({block:'center'});e.focus();return {options:[...e.options].map(o=>o.textContent)};})()`);
    else if(a.kind==='calendar')result=await b.evaluate(`(()=>{const e=document.querySelector('[aria-label="${a.label}"]');if(!e)return {missing:true};e.scrollIntoView({block:'center'});try{e.click();return {clicked:true}}catch(error){return {error:String(error)}}})()`);
    else if(a.kind==='classificationDetails')result=await b.evaluate(`({found:[...document.querySelectorAll('details summary')].some(e=>e.textContent.includes('３区分'))})`);
    else if(a.kind==='invalidCash'){
     await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="1件目 初期自己負担の指定方法"]');if(e){e.value='manual';e.dispatchEvent(new Event('change',{bubbles:true}));}})()`);await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');result=await type('1件目 初期自己負担','-20');
    }else if(a.kind==='missingMonth')result=await b.evaluate("(()=>{const e=document.querySelector('input[aria-label=\"1件目 購入年月\"]');if(!e)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
    else if(a.kind==='saving')result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="1件目 金利優遇"]');if(!e)return false;e.value='-0.1';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
    else if(a.kind==='saveFailure'){
     await b.evaluate(`Storage.prototype.setItem=function(){throw new DOMException('audit quota','QuotaExceededError')}`);result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="1件目 金利優遇"]');if(!e)return false;e.value='-0.2';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);await b.wait("[...document.querySelectorAll('[role=status]')].some(e=>e.textContent.includes('audit quota'))",'save failure');
    }else if(a.kind==='conflict'){
     result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="1件目 金利優遇"]');e.value='-0.1';e.dispatchEvent(new Event('change',{bubbles:true}));const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.purchasePlans[0].plan.items[0].rateAdjustment=-0.3;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));return true})()`);await b.evaluate('new Promise(r=>setTimeout(r,650))');
    }else if(a.kind==='unavailableResultState')result={reproduced:false,reason:'通常モードはuseMemoの同期計算。該当stateパラメータを指定するのはプレビューだけのため使用しない。'};
    record.actions.push({...a,result});
   }
   await b.evaluate('window.scrollTo(0,0)');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');record.regions=await b.evaluate("[...document.querySelectorAll('.v2-purchase04-property,.v2-plan-save,.v2-plan-results,.v2-plan-results .v2-card,[role=status],[role=alert]')].map(e=>({label:e.querySelector('summary,h2,h3')?.textContent??e.textContent.slice(0,90),top:e.getBoundingClientRect().top+scrollY,height:e.getBoundingClientRect().height}))");record.dom=await b.evaluate(`({body:document.querySelector('.v2-purchase04').innerText,alerts:[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent),status:[...document.querySelectorAll('[role=status]')].map(e=>e.textContent),fields:[...document.querySelectorAll('.v2-purchase04 input,.v2-purchase04 select')].map(e=>({label:e.getAttribute('aria-label'),value:e.value,disabled:e.disabled,readOnly:e.readOnly,type:e.type,invalid:e.getAttribute('aria-invalid'),options:e.tagName==='SELECT'?[...e.options].map(o=>o.textContent):undefined})),open:[...document.querySelectorAll('.v2-purchase04-property')].map(e=>e.open),ready:!!document.querySelector('[data-calculation=ready]'),tooltips:[...document.querySelectorAll('.v2-plan-tooltip')].map(e=>e.textContent)})`);
   const layout=await b.cdp('Page.getLayoutMetrics'),height=Math.min(23000,Math.ceil(layout.cssContentSize.height));record.image=`${folder}/live-${String(i+1).padStart(2,'0')}.png`;record.viewportImage=`${folder}/viewport-${String(i+1).padStart(2,'0')}.png`;
   fs.writeFileSync(record.image,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:file.width,height,scale:1}})).data,'base64'));fs.writeFileSync(record.viewportImage,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }catch(error){record.status='not-reproduced';record.error=String(error);b.close();b=await startAuditBrowser();seedId=undefined;await b.cdp('Page.enable');}
  const priorIndex=records.findIndex(r=>r.file===record.file);if(priorIndex>=0){record.previousAttempts=records[priorIndex].previousAttempts??[];if(records[priorIndex].error)record.previousAttempts.push(records[priorIndex].error);records[priorIndex]=record;}else records.push(record);fs.writeFileSync(folder+'/live-states.json',JSON.stringify({date:'2026-12-06',mode:'normal',fixtureOnly:true,records},null,2)+'\n');console.log(i+1,name,record.status,record.error??'');
 }
}finally{b.close();}

