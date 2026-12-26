import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio');
let portfolio=p.normalizePortfolio(null,c.defaultProperty,2026,c.defaultProjection);
const second=structuredClone(portfolio.properties[0]);second.id='second33';second.facts.name='第二物件33';
portfolio.properties.push(second);
portfolio.properties[0].facts.name='第一物件33';
portfolio.properties[0].facts.railwayLine='試験線';portfolio.properties[0].facts.nearestStation='一駅';
portfolio.railwayCatalog=[{id:'line1',name:'試験線',stations:[{id:'s1',name:'一駅'},{id:'s2',name:'二駅'}]}];
portfolio.nisaReturn=4.5;
portfolio.inflation={managementInflation:2,reserveInflation:3,inflationPeriods:[{startYear:2026,endYear:2035,managementEveryYears:5,managementRate:10,reserveEveryYears:10,reserveRate:20}]};
portfolio=p.normalizePortfolio(portfolio);
const profile=c.normalizeProfile({...c.defaultProfile,saved:true,salary:1000,birthYear:1982,sideRevenue:176,sideCosts:7,withheld:751500,
 deductionItems:{...c.normalizeProfile(c.defaultProfile).deductionItems,
  social:{income:1600000,resident:1600000},life:{income:40000,resident:28000},
  donation:{income:10000,resident:9999},legacy:{income:50000,resident:40000}}});
const seedP=JSON.stringify(portfolio),seedQ=JSON.stringify(profile),q=JSON.stringify;
const folder='tmp/settings33-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)})?.value`);
const fill=(label,v)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${q(label)});if(!e)throw Error('missing '+${q(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${q(v)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
const clickText=t=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('button,a')].find(e=>e.textContent.trim()===${q(t)});if(!e)throw Error('missing button '+${q(t)});e.click();})()`);
async function go(){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+'/v2/settings'});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-settings33")','loaded');await b.wait('document.body.innerText.includes("保存時に2物件を再計算")','real property count');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==="http:"&&!sessionStorage.getItem("settings33-seed")){localStorage.setItem('rei-portfolio-v2',${q(seedP)});localStorage.setItem('rei-profile-v1',${q(seedQ)});sessionStorage.setItem("settings33-seed","1");}`});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go();
 const text=await b.evaluate('document.body.innerText');
 // N01 order crumb -> tabs -> heading -> scope -> state, real count, help kept
 const order=await b.evaluate(`(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top+scrollY;return[y('.v2-crumb'),y('.v2-settings33-tabs'),y('h1'),y('.v2-note'),y('.v2-settings-banner')];})()`);
 assert.ok(order.every((v,i)=>i===0||v>order[i-1]),'header order '+width+' '+order);
 assert.ok(text.includes('全物件共通 / 保存時に2物件を再計算'),'scope band');
 assert.ok(!text.includes('保存時に3物件'),'sample count not fixed');
 assert.ok(await b.evaluate('!!Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("使い方・ヘルプ"))'),'help kept');
 const margin=await b.evaluate('(()=>{const el=document.querySelector(".v2-settings33"),main=document.querySelector(".v2-main");return el.getBoundingClientRect().left-main.getBoundingClientRect().left;})()');
 assert.ok(width===480?Math.abs(margin-24)<2:margin>=24,'margin '+width+' '+margin);
 // N02 layout, grouped, readonly side income, 万円維持
 assert.equal(await value('給与年収（額面）'),'1,000');
 assert.equal(await value('源泉徴収税額（所得税）'),'751,500');
 assert.equal(await value('副業所得 自動計算'),'1,690,000');
 assert.ok(text.includes('源泉徴収票の「源泉徴収税額」を入力'),'withheld hint');
 assert.ok(text.includes('給与所得控除・基礎控除は別途自動計算'),'basis note');
 const incomeOrder=await b.evaluate(`[...document.querySelectorAll('.v2-settings33 input')].slice(0,6).map(e=>e.getAttribute('aria-label'))`);
 assert.deepEqual(incomeOrder,['給与年収（額面）','源泉徴収税額（所得税）','副業の年間売上','副業の年間経費','副業所得 自動計算','生まれ年'],'income order '+width);
 // N03 3-col table, legend, shared readonly, donation excluded, totals, legacy shown
 assert.ok(text.includes('住民税欄の確認方法')&&(width===480||text.includes('申告書の項目')),'tax head/note');
 assert.ok(text.includes('白：編集可能'),'legend');
 assert.equal(await value('社会保険料控除（住民税）'),'1,600,000');
 assert.equal(await value('寄附金控除（住民税）'),'—');
 assert.ok(text.includes('住民税の寄附金税額控除は試算対象外'),'donation excluded');
 assert.equal(await value('所得税の控除合計'),'1,700,000');
 assert.equal(await value('住民税の控除合計'),'1,668,000');
 assert.ok(text.includes('旧設定から引き継いだ控除（未分類）'),'legacy shown when amount exists');
 assert.ok(text.includes('不動産以外の課税所得は、所得税と住民税を分けて確認'),'taxable income note');
 const taxCols=await b.evaluate('getComputedStyle(document.querySelector(".v2-tax-row")).gridTemplateColumns.split(" ").length');
 assert.equal(taxCols,width===1440?3:1,'tax columns '+width+' '+taxCols);
 const roBg=await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='社会保険料控除（住民税）');return getComputedStyle(e.closest('.v2-input-wrap')).backgroundColor;})()`);
 assert.equal(roBg,'rgb(236, 245, 239)','shared readonly light green '+roBg);
 // N04 accordion heading summary, end check, dialog button, legacy switch kept
 assert.ok(text.includes('管理費・修繕積立金の改定スケジュール'),'schedule title');
 assert.ok(text.includes('期間 1　2026年〜2035年'),'period heading');
 assert.ok(text.includes('管理費 5年ごと ＋10％'),'period summary');
 assert.ok(text.includes('終了年を設けない'),'no-end check');
 assert.ok(text.includes('この期間の適用結果を確認'),'apply check button');
 assert.ok(text.includes('旧単一設定を使う'),'legacy switch kept');
 // N05 card order, no discard, stale note gone
 const cardOrder=await b.evaluate(`[...document.querySelectorAll('.v2-settings33 .v2-card h2, .v2-settings33 .v2-schedule-editor summary h2')].map(e=>e.textContent)`);
 assert.deepEqual(cardOrder,['収入・税務情報 / 年額','所得から差し引かれる金額','管理費・修繕積立金の改定スケジュール','共通の投資比較条件','共通メンテ対象'],'card order '+width+' '+cardOrder);
 assert.ok(text.indexOf('共通メンテ対象')<text.indexOf('保存前に確認'),'confirm band after maintenance');
 assert.ok(!text.includes('変更を破棄'),'no discard');
 assert.ok(!text.includes('計算結果は次の工程で接続します'),'stale pending note gone');
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no overflow '+width);
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seedP,'no portfolio writes on view '+width);
 assert.equal(await b.evaluate('localStorage.getItem("rei-profile-v1")'),seedQ,'no profile writes on view '+width);
 await shot('initial',width);
}
// Interactions 1440
await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await go();
// error not saved, then autosave
await fill('給与年収（額面）','-1');
await b.wait('document.body.innerText.includes("入力内容を1か所確認してください")','error banner');
assert.equal(await b.evaluate('JSON.parse(localStorage.getItem("rei-profile-v1")).salary'),1000,'error not saved');
await fill('給与年収（額面）','1,100');
await b.wait('JSON.parse(localStorage.getItem("rei-profile-v1")).salary===1100','salary autosave');
// shared deduction sync
await fill('社会保険料控除（所得税）','1,700,000');
await b.wait(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')==='社会保険料控除（住民税）').value==='1,700,000'`,'shared sync');
// period: no-end check, dialog, add/delete, legacy switch
await b.evaluate(`[...document.querySelectorAll('input[type=checkbox]')].find(e=>e.getAttribute('aria-label')==='費用期間1 終了年を設けない').click()`);
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).inflation.inflationPeriods[0].endYear===null','no-end saved');
await clickText('この期間の適用結果を確認');
await b.wait('!!document.querySelector("dialog[open]")&&document.querySelector("dialog").innerText.includes("管理費 改定倍率")','dialog');
await clickText('閉じる');
await clickText('費用期間を追加');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).inflation.inflationPeriods.length===2','period added');
await clickText('費用期間 2を削除');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).inflation.inflationPeriods.length===1','period deleted');
await clickText('旧単一設定を使う');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).inflation.inflationPeriods===undefined','legacy switch');
// railway tab: cards, duplicate errors keep input, add/reorder/rename/delete
await clickText('路線・駅');
await b.wait('!!document.querySelector(".v2-railway-card")','railway cards');
assert.equal(await b.evaluate('document.querySelectorAll(".v2-railway-card").length'),2,'two white cards');
assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-railway-card")).backgroundColor'),'rgb(255, 255, 255)','white card');
await fill('追加する路線名','試験線');await clickText('路線を追加');
await b.wait('document.body.innerText.includes("既に登録されています")','duplicate line error');
assert.equal(await value('追加する路線名'),'試験線','duplicate input kept');
await fill('追加する駅名','一駅');await clickText('駅を追加');
await b.wait('document.body.innerText.includes("既に登録されています")','duplicate station error');
await fill('追加する駅名','三駅');await clickText('駅を追加');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).railwayCatalog[0].stations.length===3','station added');
await b.evaluate(`document.querySelector('button[aria-label="二駅を上へ"]').click()`);
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).railwayCatalog[0].stations[0].name==="二駅"','reordered');
await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="駅名 一駅"]');e.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'改称駅');e.dispatchEvent(new Event('input',{bubbles:true}));e.blur();})()`);
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.nearestStation==="改称駅"','rename reflected to property');
await b.evaluate('window.confirm=()=>true');await clickText('駅を削除');
await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).railwayCatalog[0].stations.length===2','station deleted');
// reload keeps values
const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.reload');
await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-settings33")','reloaded');
assert.equal(await value('給与年収（額面）'),'1,100','salary after reload');
records.push({name:'interactions',note:'error/autosave, shared sync, period no-end/dialog/add/delete/legacy, railway duplicate/add/reorder/rename/delete, reload'});
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS settings33 1440/480: header order and real property count, grouped 万円 income with readonly side income, 3-col deductions with shared/donation/legacy/totals, schedule accordion with no-end/dialog/legacy switch, card order without discard, railway white cards with duplicate errors and property rename reflection, autosave/reload. SVG not checked (sparse).');
}finally{b.close();}
