import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),p=await m.load('portfolio'),{newManagementCompany}=await m.load('management');
let portfolio=p.normalizePortfolio(null);
portfolio.managementCompanies=[{...newManagementCompany('a','対象会社32'),managementMode:'percent',managementRate:5,managementMonthly:5500.5,advertising:30000.5,accountant:60000,renewalOwnerPercent:0,equipmentWarranty:{provided:true,amount:1000.5,period:'month',coverage:[{targetId:'aircon',mode:'full',limit:0}]}}];
portfolio.properties[0].managementCompanyId='a';
portfolio.properties[0].facts.name='影響確認物件32';
portfolio.properties[0].facts.repairWarranty={enabled:true,startDate:'2026-01-15',amount:1111,period:'month',coverage:[{targetId:'aircon',mode:'limited',limit:20000}]};
portfolio=p.normalizePortfolio(portfolio);
const seed=JSON.stringify(portfolio),q=JSON.stringify;
const folder='tmp/company32-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)})?.value`);
const fill=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
const choose=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('select')].find(e=>e.getAttribute('aria-label')===${q(label)});e.value=${q(v)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/companies/edit?company=a'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-company32")','loaded');await b.wait('document.body.innerText.includes("対象会社32の共通条件を編集")','company');}
async function reload(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.reload');await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-company32")','reloaded');await b.wait('document.body.innerText.includes("対象会社32の共通条件を編集")','company after reload');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("company32-seed")){localStorage.setItem('rei-portfolio-v2',${q(seed)});sessionStorage.setItem("company32-seed","1");}`});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go();
 const text=await b.evaluate('document.body.innerText');
 // N01 margin, real status, help kept
 assert.ok(text.includes('保存済みの会社共通条件'),'real status');
 assert.ok(!text.includes('未保存の会社共通条件'),'no fixed unsaved sample');
 assert.ok(await b.evaluate('!!Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("使い方・ヘルプ"))'),'help kept');
 const margin=await b.evaluate('(()=>{const card=document.querySelector(".v2-company32 .v2-card"),main=document.querySelector(".v2-main");return card.getBoundingClientRect().left-main.getBoundingClientRect().left;})()');
 assert.ok(Math.abs(margin-24)<2,'margin 24 '+width+' '+margin);
 // N02 grouped, decimal trailing, readonly color, order percent first, 480 one column
 assert.equal(await value('月額賃料に対する割合'),'5.0');
 assert.equal(await value('非適用の登録済み固定金額'),'5,500.5');
 assert.equal(await value('広告費（AD）'),'30,000.5');
 assert.equal(await value('税理士費用の月額換算'),'5,000');
 assert.equal(await value('更新料のオーナー受取割合'),'0.0');
 const order=await b.evaluate('[...document.querySelectorAll(".v2-cost-panel input")].slice(0,2).map(e=>e.getAttribute("aria-label"))');
 assert.deepEqual(order,['月額賃料に対する割合','非適用の登録済み固定金額'],'percent order '+width);
 const roBg=await b.evaluate('(()=>{const e=[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="非適用の登録済み固定金額");return getComputedStyle(e.closest(".v2-input-wrap")).backgroundColor;})()');
 assert.equal(roBg,'rgb(238, 246, 241)','readonly light green '+roBg);
 const cols=await b.evaluate('getComputedStyle(document.querySelector(".v2-cost-panel .v2-grid.two")).gridTemplateColumns.split(" ").length');
 assert.equal(cols,width===1440?2:1,'fee columns '+width+' '+cols);
 // N03 nested white card, check方式, full limit target-outside, monthly conversion kept
 assert.ok(await b.evaluate('!!document.querySelector(".v2-cost-panel > [data-company-equipment-warranty]")'),'warranty nested in fee panel');
 const wBg=await b.evaluate('getComputedStyle(document.querySelector("[data-company-equipment-warranty]")).backgroundColor');
 assert.equal(wBg,'rgb(255, 255, 255)','warranty white card '+wBg);
 assert.ok(text.includes('会社共通'),'company common label');
 assert.equal(await value('会社の設備保証料'),'1,000.5');
 assert.equal(await value('エアコン交換の会社補償上限'),'対象外（全額補償）');
 assert.ok(text.includes('月額換算：1,000.5円／月'),'monthly conversion kept');
 assert.ok(text.includes('月額・年額の切り替えでは同じ契約額になるよう12倍／12分の1に換算します'),'unit change note kept');
 assert.ok(!text.includes('行を追加'),'no row add');
 // N04 legacy wording and short line (open details)
 await b.evaluate('document.querySelector(".v2-company32-legacy").open=true');
 const legacyText=await b.evaluate('document.querySelector(".v2-company32-legacy").innerText');
 assert.ok(legacyText.includes('以前の物件別登録値（参照のみ）'),'legacy label');
 assert.ok(legacyText.includes('影響確認物件32：保証料1,111円／月'),'legacy short line');
 assert.ok(!text.includes('旧物件別の保証入力値'),'old legacy label gone');
 // N05 impact table, buttons, footer, no discard
 assert.ok(text.includes('影響確認物件32'),'impact row');
 assert.ok(!text.includes('変更を破棄して戻る'),'no discard');
 assert.ok(text.includes('保存済みの会社共通条件に接続し、変更は自動保存されます'),'footer connected');
 assert.ok(!text.includes('計算・実データ保存は未接続'),'footer not unconnected');
 const impact=await b.evaluate('(()=>{const t=document.querySelector(".v2-company32-impact");const td=t.querySelector("tbody td");return{overflow:getComputedStyle(t).overflowX,tdDisplay:getComputedStyle(td).display,before:getComputedStyle(td,"::before").content};})()');
 if(width===480){assert.equal(impact.tdDisplay,'flex','480 impact stacked');assert.ok(impact.before.includes('編集開始時の管理委託費'),'480 impact label '+impact.before);}
 const btns=await b.evaluate('[...document.querySelectorAll(".v2-company32-actions .v2-button")].map(e=>({text:e.textContent.trim(),width:e.getBoundingClientRect().width,top:e.getBoundingClientRect().top}))');
 assert.deepEqual(btns.map(x=>x.text),['管理会社一覧へ戻る','会社共通条件を保存'],'buttons');
 if(width===480){assert.ok(btns[0].width>320&&btns[1].width>320,'480 buttons full width '+JSON.stringify(btns));assert.ok(btns[1].top>btns[0].top,'480 buttons two rows');}
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow '+width);
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seed,'no writes on view '+width);
 await shot('initial',width);
}
// Interactions at 1440
await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await go();
// fixed mode swaps field order, values retained
await choose('管理委託費の方式','fixed');
await b.wait('[...document.querySelectorAll(".v2-cost-panel input")][0]?.getAttribute("aria-label")==="登録済み固定金額"','fixed first');
assert.equal(await value('登録済み固定金額'),'5,500.5');
assert.equal(await value('非適用の登録済み割合'),'5.0');
await fill('登録済み固定金額','6,500.5');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].managementMonthly===6500.5','fixed autosave');
// individual error message, not saved
await fill('広告費（AD）','100,000,001');
await b.wait('document.body.innerText.includes("広告費（AD）は0～100,000,000円で入力してください。")','individual fee error');
assert.equal(await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].advertising'),30000.5,'error not saved');
await fill('広告費（AD）','31,000.5');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].advertising===31000.5','fee autosave');
await choose('管理委託費の方式','percent');
await b.wait('[...document.querySelectorAll(".v2-cost-panel input")][0]?.getAttribute("aria-label")==="月額賃料に対する割合"','percent first again');
await fill('月額賃料に対する割合','101');
await b.wait('document.body.innerText.includes("月額賃料に対する割合は0～100％で入力してください。")','individual rate error');
assert.equal(await b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].managementRate'),5,'rate error not saved');
await fill('月額賃料に対する割合','5.5');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].managementRate===5.5','rate autosave');
// warranty provision toggle retains values; limited shows grouped limit
await b.evaluate('[...document.querySelectorAll("input[type=checkbox]")].find(e=>e.getAttribute("aria-label")==="この会社は設備保証を提供する").click()');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].equipmentWarranty.provided===false','provision off');
assert.ok(await b.evaluate('document.body.innerText.includes("提供しない設定です。登録済みの保証料・補償内容は削除せず保持します。")'),'off retention note');
await b.evaluate('[...document.querySelectorAll("input[type=checkbox]")].find(e=>e.getAttribute("aria-label")==="この会社は設備保証を提供する").click()');
await b.wait('[...document.querySelectorAll("input")].find(e=>e.getAttribute("aria-label")==="会社の設備保証料")?.value==="1,000.5"','provision on retains fee');
await choose('エアコン交換の会社補償方法','limited');
await fill('エアコン交換の会社補償上限','50,000');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).managementCompanies[0].equipmentWarranty.coverage[0].limit===50000','limit autosave');
await reload();
assert.equal(await value('月額賃料に対する割合'),'5.5','rate after reload');
assert.equal(await value('広告費（AD）'),'31,000.5','fee after reload');
assert.equal(await value('エアコン交換の会社補償上限'),'50,000','limit after reload');
records.push({name:'interactions',note:'mode order swap, individual errors, provision toggle retention, autosave/reload'});
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS company32 1440/480: 24px margin, real status, grouped decimal inputs, readonly light green, fixed-mode order swap, nested white warranty card with check方式 and full-limit target-outside, legacy short reference, stacked impact table, full-width buttons, connected footer, autosave/reload. SVG not checked (sparse).');
}finally{b.close();}
