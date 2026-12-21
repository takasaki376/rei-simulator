import fs from 'node:fs';import {startAuditBrowser} from './lib/audit-browser.mjs';import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const folder='tmp/audit02',svg=JSON.parse(fs.readFileSync(folder+'/svg-deltas.json','utf8'));
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),m=await mods.load('management');
const settings={...c.defaultProjection,startYear:2026,horizon:10,saleAfterMonths:120};
const base={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,area:25.2,layout:'1K',structure:'rc',constructionYear:2008,constructionMonth:3,propertyType:'condominium',mansionRegion:'東京23区内',railwayLine:'JR中央線',nearestStation:'中野駅',unitCount:48,groundFloors:8,grossFloorArea:2400,siteArea:400,landShareNumerator:3,landShareDenominator:100,landUnitPrice:800000,buildingRatio:60,buildingAllocationMode:'auto',costs:{management:6000,reserve:7500,other:750.5,tax:7500,insurance:1000},closing:140,acquisitionTax:20,assessment:{stationMinutes:8},otherCostDescription:'見守りサービス料',insuranceBilling:{amount:74070,period:'multiYear',years:5},propertyTaxAnnual:90000,url:'https://example.jp/property/nakano'};
function fixture(name){const f=structuredClone(base),actions=[];
 if(name.includes('一棟'))f.propertyType='apartmentBuilding';
 if(name.includes('その他構造')||name.includes('構造その他')){f.structure='other';f.statutoryLife=30;}
 if(name.includes('構造未登録'))delete f.structure;
 if(name.includes('徒歩0分'))f.assessment.stationMinutes=0;
 if(name.includes('月未登録'))delete f.constructionMonth;
 if(name.includes('旧駅名')){delete f.railwayLine;f.nearestStation='中央線 中野駅 徒歩8分';}
 if(name.includes('路線未選択')){delete f.railwayLine;delete f.nearestStation;}
 if(/^02-手入力-/.test(name)){f.railwayLine='地域線';f.nearestStation='新しい駅';actions.push({kind:'manualRail'});}
 if(name.includes('任意欄')||name==='02-未登録-1440.svg'){for(const key of ['structure','constructionYear','constructionMonth','unitCount','groundFloors','grossFloorArea','siteArea','landShareNumerator','landShareDenominator','landUnitPrice','buildingConsumptionTax','mansionRegion','railwayLine','nearestStation'])delete f[key];delete f.assessment.stationMinutes;}
 if(name==='02-未登録-1440.svg'){Object.assign(f,structuredClone(base));for(const key of ['landShareNumerator','landShareDenominator','landUnitPrice','buildingConsumptionTax'])delete f[key];}
 if(name.includes('分母0'))actions.push({kind:'type',label:'共有持分（分母）',value:'0'});
 if(name.includes('分子0'))actions.push({kind:'type',label:'共有持分（分子）',value:'0'});
 if(name.includes('1を超える')){f.landShareNumerator=101;f.landShareDenominator=100;}
 if(name.includes('小数入力')){f.landShareNumerator=3.5;f.landShareDenominator=100.5;f.landUnitPrice=800000.25;f.buildingConsumptionTax=50000.5;}
 if(name.includes('土地の平均単価0円')){f.landUnitPrice=0;f.buildingConsumptionTax=0;}
 if(name.includes('消費税額0円'))f.buildingConsumptionTax=0;
 if(name.includes('建物割合を手入力')){f.buildingAllocationMode='manual';f.buildingRatio=43;}
 if(name.includes('金額が負数'))actions.push({kind:'type',label:'土地の平均単価',value:'-800000.5'},{kind:'type',label:'建物の消費税額（地方消費税を含む）',value:'-100.5'});
 if(name.includes('保険月額'))f.insuranceBilling={amount:3000,period:'month',years:5};
 if(name.includes('保険年額'))f.insuranceBilling={amount:36000,period:'year',years:5};
 if(name.includes('概算参照')){delete f.insuranceBilling;delete f.propertyTaxAnnual;delete f.costs.insurance;delete f.costs.tax;delete f.costs.other;}
 if(name.includes('手入力0円')){f.insuranceBilling={amount:0,period:'multiYear',years:5};f.propertyTaxAnnual=0;f.costs.other=0;}
 if(name.includes('年数小数'))actions.push({kind:'type',label:'保険料の対象年数',value:'1.5'});
 if(name.includes('年数範囲外'))actions.push({kind:'type',label:'保険料の対象年数',value:'101'});
 if(name.includes('年数未入力'))actions.push({kind:'type',label:'保険料の対象年数',value:''});
 if(name.includes('対象年数の入力エラー'))actions.push({kind:'type',label:'保険料の対象年数',value:'2.5'});
 if(name.includes('登録済み保険料'))f.insuranceBilling.amount=1000000001.25;
 if(name.includes('登録済み範囲外'))f.landUnitPrice=9999999999999999;
 if(name.includes('必要情報未入力')){delete f.groundFloors;delete f.grossFloorArea;}
 if(name.includes('比較区分を指定')||name.includes('比較区分5区分'))actions.push({kind:'missing',label:'比較区分の指定方法／手動区分select'});
 if(name.includes('入力エラー・')){f.structure='other';actions.push({kind:'type',label:'駅から徒歩 任意',value:'8.5'},{kind:'type',label:'法定耐用年数（その他の構造用）',value:'201'},{kind:'type',label:'総戸数（マンション全体）任意',value:'0'},{kind:'type',label:'建物の地上階数 任意',value:'201'});}
 if(name.includes('新しい物件')||name.includes('02-new'))actions.push({kind:'new'});
 for(const [fragment,label]of [['間取り9区分','間取り 任意'],['構造8区分','構造'],['構造未登録・選択肢','構造'],['購入地域20区分','購入地域'],['路線展開','路線 任意'],['駅候補展開','駅名 任意']])if(name.includes(fragment))actions.push({kind:'select',label});
 if(name.includes('建築年月カレンダー'))actions.push({kind:'calendar',label:'建築年月をカレンダーで選択'});
 if(name.includes('保存中'))actions.push({kind:'saving'});
 if(name.includes('保存できません'))actions.push({kind:'saveFailure'});
 if(name.includes('別の画面で変更'))actions.push({kind:'conflict'});
 const portfolio=p.normalizePortfolio(null,f,2026,settings),company={...m.newManagementCompany('audit-company','青葉プロパティ')};portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;portfolio.properties[0].forecasts={optimistic:settings,pessimistic:settings};portfolio.properties[0].selectedForecast='optimistic';portfolio.railwayCatalog=[{id:'chuo',name:'JR中央線',stations:[{id:'nakano',name:'中野駅'},{id:'shinjuku',name:'新宿駅'}]},{id:'sobu',name:'JR総武線',stations:[{id:'koenji',name:'高円寺駅'}]}];return {portfolio,actions};
}
let b=await startAuditBrowser();const records=fs.existsSync(folder+'/live-states.json')?JSON.parse(fs.readFileSync(folder+'/live-states.json','utf8')).records:[];let seedId;
const type=async(label,value)=>{const found=await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="${label}"]');if(!e)return false;e.scrollIntoView({block:'center'});e.focus();e.select();return true;})()`);if(!found)return false;await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});await b.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});if(value)await b.cdp('Input.insertText',{text:value});return true;};
try{
 await b.cdp('Page.enable');
 for(const [i,file]of svg.files.entries()){
  const retryDetails=process.argv.includes('--retry-state-details')&&/保険年額|保険月額|対象年数の入力エラー|小数入力|土地の平均単価0|登録済み|入力エラー・|金額が負数|別の画面|構造未登録/.test(file.file);
  if(records.some(r=>r.file===file.file&&r.status==='captured'&&(!retryDetails||r.fixtureRevision===2)))continue;
  const name=file.file.split('/').at(-1),{portfolio,actions}=fixture(name),record={file:file.file,width:file.width,actions:[],status:'captured',fixtureRevision:2};
  try{
   if(seedId)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedId});
   seedId=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.addEventListener('beforeunload',e=>e.stopImmediatePropagation(),true);if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});}` })).identifier;
   await b.cdp('Emulation.setDeviceMetricsOverride',{width:file.width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/conditions`});await b.wait('!!document.querySelector(".v2-conditions-page")','conditions');await b.evaluate('document.fonts.ready');
   for(const action of actions){let result;
    if(action.kind==='type')result=await type(action.label,action.value);
    else if(action.kind==='new')result=await b.evaluate(`(()=>{const b=document.querySelector('[aria-label="新しい物件を登録"]');if(!b||b.disabled)return false;b.click();return true;})()`);
    else if(action.kind==='manualRail')result=await b.evaluate(`!!document.querySelector('input[aria-label="路線名を入力"]')`);
    else if(action.kind==='missing')result=await b.evaluate(`({manualSelect:!!document.querySelector('select[aria-label="建物規模の比較区分"]'),fieldsets:[...document.querySelectorAll('fieldset legend')].map(e=>e.textContent)})`);
    else if(action.kind==='select'){
     result=await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label="${action.label}"]');if(!e)return {missing:true};e.scrollIntoView({block:'center'});e.focus();return {options:[...e.options].map(o=>o.textContent),rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.clientWidth,height:e.clientHeight}};})()`);
     if(result?.rect){const r=result.rect;await b.cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:r.x+r.width/2,y:r.y+r.height/2,button:'left',clickCount:1});await b.cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:r.x+r.width/2,y:r.y+r.height/2,button:'left',clickCount:1});}
    }else if(action.kind==='calendar'){
     result=await b.evaluate(`(()=>{const e=document.querySelector('[aria-label="${action.label}"]');if(!e)return {missing:true};e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
     if(result?.x){await b.cdp('Input.dispatchMouseEvent',{type:'mousePressed',...result,button:'left',clickCount:1});await b.cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...result,button:'left',clickCount:1});}
    }else if(action.kind==='saveFailure'){
     await b.evaluate(`Storage.prototype.setItem=function(){throw new DOMException('audit quota','QuotaExceededError')}`);result=await type('月額家賃 必須','100100');await b.wait('!!document.querySelector(".v2-page-data-controls [role=alert]")','save failure');
    }else if(action.kind==='saving'){result=await type('月額家賃 必須','100100');}
    else if(action.kind==='conflict'){
     result=await type('月額家賃 必須','100100');await b.evaluate(`(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.properties[0].facts.rent=100200;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));})()`);await b.evaluate('new Promise(r=>setTimeout(r,650))');
    }
    record.actions.push({...action,result});
   }
   if(!actions.some(a=>a.kind==='select'||a.kind==='calendar'))await b.evaluate('window.scrollTo(0,0)');await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');record.regions=await b.evaluate("[...document.querySelectorAll('.v2-card,.v2-page-data-controls')].map(e=>({label:e.querySelector('h2,h3,summary')?.textContent??e.textContent.slice(0,40),top:e.getBoundingClientRect().top+scrollY,height:e.getBoundingClientRect().height}))");record.dom=await b.evaluate(`({body:document.querySelector('[data-connected-page]').innerText,inputs:[...document.querySelectorAll('[data-connected-page] input,[data-connected-page] select')].map(e=>({label:e.getAttribute('aria-label'),value:e.value,type:e.type,readOnly:e.readOnly,invalid:e.getAttribute('aria-invalid'),options:e.tagName==='SELECT'?[...e.options].map(o=>({value:o.value,label:o.textContent})):undefined})),alerts:[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent),headings:[...document.querySelectorAll('[data-connected-page] h1,[data-connected-page] h2,[data-connected-page] h3')].map(e=>e.textContent),saveControls:[...document.querySelectorAll('.v2-page-data-controls [role=status]')].map(e=>e.textContent)})`);
   const layout=await b.cdp('Page.getLayoutMetrics'),height=Math.min(20000,Math.ceil(layout.cssContentSize.height));
   record.image=`${folder}/live-${String(i+1).padStart(2,'0')}.png`;
   fs.writeFileSync(record.image,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:file.width,height,scale:1}})).data,'base64'));
   // Capture the actual viewport as well: native select/calendar popups may be
   // composited only there, and their absence must not be called a visual match.
   record.viewportImage=`${folder}/viewport-${String(i+1).padStart(2,'0')}.png`;fs.writeFileSync(record.viewportImage,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }catch(error){record.status='not-reproduced';record.error=String(error);b.close();b=await startAuditBrowser();seedId=undefined;await b.cdp('Page.enable');}
  const priorIndex=records.findIndex(r=>r.file===record.file);if(priorIndex>=0){record.previousAttempts=records[priorIndex].previousAttempts??[];if(records[priorIndex].error)record.previousAttempts.push(records[priorIndex].error);records[priorIndex]=record;}else records.push(record);fs.writeFileSync(folder+'/live-states.json',JSON.stringify({date:'2026-12-06',mode:'normal',fixtureOnly:true,records},null,2)+'\n');console.log(i+1,name,record.status,record.error??'');
 }
}finally{b.close();}
