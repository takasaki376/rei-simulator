import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio'),building=await m.load('building');
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'償却29登録物件',price:6000,buildingRatio:55,structure:'wood',constructionYear:2020,constructionMonth:1,acquisitionYear:2026,depreciationMode:'auto',depreciation:720000.25,reserveDeductible:true,siteArea:1234.5,grossFloorArea:2345.6,landShareNumerator:35,landShareDenominator:1000.5,landUnitPrice:800000.25});
delete portfolio.properties[0].facts.buildingConsumptionTax;
const facts=portfolio.properties[0].facts;
const expected=building.depreciationForYear(p.withSharedFinance(facts,portfolio.finance),2026,2026);
const seed=JSON.stringify(portfolio),q=JSON.stringify;
const folder='tmp/depreciation29-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)})?.value`);
const fill=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
const choose=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')===${q(label)});e.value=${q(v)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
const stored=expr=>b.evaluate(`(()=>{const f=JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts;return ${expr};})()`);
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/depreciation'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-depreciation29")','loaded');await b.wait('document.body.innerText.includes("償却29登録物件")','property');await b.evaluate('document.fonts.ready');}
async function reload(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.reload');await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-depreciation29")','reloaded');await b.wait('document.body.innerText.includes("償却29登録物件")','property after reload');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("depreciation29-seed")){localStorage.setItem('rei-portfolio-v2',${q(seed)});sessionStorage.setItem("depreciation29-seed","1");}`});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go();
 const text=await b.evaluate('document.body.innerText');
 // N01 back link with property name, help kept, 24px margin, title size
 assert.ok(text.includes('← 償却29登録物件の物件情報に戻る'),'back link');
 assert.equal(await b.evaluate('Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("物件情報に戻る"))?.getAttribute("href")'),'/v2/conditions');
 assert.ok(await b.evaluate('!!Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("使い方・ヘルプ"))'),'help kept');
 const geo=await b.evaluate('(()=>{const card=document.querySelector(".v2-depreciation29 .v2-card"),main=document.querySelector(".v2-main"),h1=document.querySelector(".v2-depreciation29 h1");return{margin:card.getBoundingClientRect().left-main.getBoundingClientRect().left,title:getComputedStyle(h1).fontSize};})()');
 assert.ok(Math.abs(geo.margin-24)<2,'margin 24 '+width+' '+geo.margin);
 assert.equal(geo.title,'28px','title size '+width);
 // N02 explanation positions and hints, F01 grouped inputs with decimals kept
 for(const s of ['専有面積とは区別して、建物全体の敷地面積を入力します。','任意・小数も入力できます。','任意・小数を含む金額を保持します。表示は3桁区切りです。','未入力と0円は異なります。未入力の場合は土地情報から概算します。','例：3／100'])assert.ok(text.includes(s),s);
 assert.ok(text.indexOf('専有面積とは区別して、建物全体の敷地面積')<text.indexOf('土地の共有持分'),'exclusive-area hint position');
 assert.equal(await value('敷地面積（建物全体）'),'1,234.5');
 assert.equal(await value('建物全体の延床面積'),'2,345.6');
 assert.equal(await value('共有持分（分母）'),'1,000.5');
 assert.equal(await value('土地の平均単価'),'800,000.25');
 // N03 readonly light green, explanation, 3 columns / vertical, real data
 assert.ok(text.includes('建物割合は読み取り専用の算出結果です。'),'readonly explanation');
 assert.ok(text.includes('手入力値と税額・土地情報は、切り替え後も保持します。'),'retention note');
 const ratioBg=await b.evaluate('(()=>{const e=[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="建物割合");return getComputedStyle(e.closest(".v2-input-wrap")).backgroundColor;})()');
 assert.equal(ratioBg,'rgb(238, 246, 241)','readonly light green '+ratioBg);
 const cols=await b.evaluate('getComputedStyle(document.querySelector(".v2-land-editor .v2-grid.three")).gridTemplateColumns.split(" ").length');
 assert.equal(cols,width===1440?3:1,'result columns '+width+' '+cols);
 assert.notEqual(await value('土地評価額'),'—','land value connected');
 assert.notEqual(await value('建物評価額'),'—','building value connected');
 // N04 heading toggle, edit link width, mode candidates, registered manual amount
 for(const s of ['減価償却の設定','この物件だけ','償却方式は「構造・建築年から自動計算」「年間額を手入力」「償却なし・償却済み（0円）」の3候補','登録済みの年間手入力額（保持中）','税務上の経費ですが、同額の現金支出は発生しません'])assert.ok(text.includes(s),s);
 assert.equal(await value('年間減価償却費'),Math.round(expected.annual).toLocaleString('ja-JP'),'auto annual matches common calc');
 assert.equal(await value('登録済みの年間手入力額（保持中）'),'720,000.25');
 assert.equal(await value('適用する取得・賃貸開始日'),'2026年1月1日','date display kept');
 const editW=await b.evaluate('(()=>{const a=Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("建築年月・構造を編集"));const card=a.closest(".v2-card");return{ratio:a.getBoundingClientRect().width/(card.getBoundingClientRect().width-44)};})()');
 if(width===480)assert.ok(editW.ratio>0.95,'480 edit link full width '+editW.ratio);
 // N05 three paragraphs, back button, footnote, no green save button
 for(const s of ['新規登録時はONが初期値です。既存物件では登録済みのON／OFFを保持し','管理規約で修繕積立金の使途や返還の定めを確認してください。','オーナーが自分の口座で確保する内部メンテ積立とは別です。','入力は自動保存されます。税務上の取扱いは、契約書・管理規約と税理士等の確認に基づいて判断してください。'])assert.ok(text.includes(s),s);
 assert.ok(!text.includes('この物件に保存'),'no save button');
 const backW=await b.evaluate('(()=>{const a=Array.from(document.querySelectorAll(".v2-depreciation29-actions a")).find(a=>a.textContent.includes("物件情報へ戻る"));return a.getBoundingClientRect().width;})()');
 if(width===480)assert.ok(backW>400,'480 back full width '+backW);
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow '+width);
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seed,'no writes on view '+width);
 await shot('initial',width);
}
// Interactions at 1440
await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await go();
// heading toggle
await b.evaluate('document.querySelector(".v2-depreciation29-toggle").click()');
await b.wait('document.querySelector(".v2-depreciation29-toggle").getAttribute("aria-expanded")==="false"&&document.body.innerText.includes("▼（閉じています）")','toggle closed');
assert.ok(!(await b.evaluate('document.body.innerText.includes("償却費の指定方法")')),'closed hides fields');
await b.evaluate('document.querySelector(".v2-depreciation29-toggle").click()');
await b.wait('document.body.innerText.includes("償却費の指定方法")','toggle open');
// mode switching keeps registered manual amount
await choose('償却費の指定方法','none');
await b.wait('[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="年間減価償却費")?.value==="0"','none annual 0');
assert.equal(await value('登録済みの年間手入力額（保持中）'),'720,000.25','registered amount shown when none');
await choose('償却費の指定方法','manual');
await b.wait('[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="年間減価償却費")?.value==="720,000.25"','manual grouped value');
await fill('年間減価償却費','730,000.5');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.depreciation===730000.5','manual save');
await reload();
assert.equal(await value('年間減価償却費'),'730,000.5','manual value after reload');
// grouped land unit price editing and invalid grouping
await fill('土地の平均単価','810,000.25');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.landUnitPrice===810000.25','grouped save');
await fill('土地の平均単価','81,00');
await b.wait('[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="土地の平均単価")?.getAttribute("aria-invalid")==="true"','invalid grouping');
assert.equal(await stored('f.landUnitPrice'),810000.25,'invalid grouping not saved');
await fill('土地の平均単価','810,000.25');
// share > 1: error inside the share frame, both fields and frame red, not saved
await fill('共有持分（分子）','2,000');
await b.wait('document.querySelector(".v2-land-panel-error")?.innerText.includes("共有持分は1以下になるように入力してください。")','share error in frame');
const shareState=await b.evaluate('(()=>{const fs=document.querySelector(".v2-land-panel-error");const inputs=["共有持分（分子）","共有持分（分母）"].map(l=>[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")===l).getAttribute("aria-invalid"));return{border:getComputedStyle(fs).borderTopColor,inputs,note:Array.from(document.querySelectorAll(".v2-note")).some(n=>n.innerText.includes("共有持分は1以下"))};})()');
assert.match(shareState.border,/^rgb\(1[0-9]{2}, [0-9]{2}, [0-9]{2}\)$/,'share frame red '+shareState.border);
assert.deepEqual(shareState.inputs,['true','true'],'both share fields invalid');
assert.equal(shareState.note,false,'share error not in distant note');
assert.equal(await stored('f.landShareNumerator'),35,'share error not saved');
await fill('共有持分（分子）','35');
await b.wait('!document.querySelector(".v2-land-panel-error")','share error cleared');
// checkbox save and reload
await b.evaluate('[...document.querySelectorAll("input[type=checkbox]")].find(e=>e.getAttribute("aria-label")==="修繕積立金が必要経費の要件を満たしている").click()');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.reserveDeductible===false','checkbox save');
await reload();
assert.equal(await b.evaluate('[...document.querySelectorAll("input[type=checkbox]")].find(e=>e.getAttribute("aria-label")==="修繕積立金が必要経費の要件を満たしている").checked'),false,'checkbox after reload');
// registered out-of-range value beyond safe integer: kept, explained, not rewritten on view
await b.evaluate('(()=>{const d=JSON.parse(localStorage.getItem("rei-portfolio-v2"));d.properties[0].facts.landUnitPrice=9999999999999999;localStorage.setItem("rei-portfolio-v2",JSON.stringify(d));})()');
const outSeed=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
await reload();
const outText=await b.evaluate('document.body.innerText');
assert.ok(outText.includes('登録済みの範囲外値を保持しています。読込時に削除・0円置換しません。'),'out-of-range kept note');
assert.ok(outText.includes('安全な整数範囲を超える場合があり'),'safe integer note');
assert.equal(await value('土地の平均単価'),'10,000,000,000,000,000','out-of-range grouped display');
await b.evaluate('new Promise(r=>setTimeout(r,600))');
assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),outSeed,'out-of-range not rewritten on view');
records.push({name:'out-of-range',note:'landUnitPrice beyond safe integer kept and explained'});
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS depreciation29 1440/480: back link, 24px margin, hints, grouped decimal inputs, share error in frame, readonly light green, heading toggle, mode switching with registered manual amount, checkbox save/reload, out-of-range kept. SVG not checked (sparse).');
}finally{b.close();}
