import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults'),{income23Data}=await m.load('income23Data'),{monthlyBreakdownTsv}=await m.load('monthlyBreakdownTsv');
const p=normalizePortfolio(undefined),entry=p.properties[0];entry.facts={...entry.facts,name:'明細23登録物件'};
entry.forecasts={optimistic:{...defaultProjection,startYear:2027,horizon:10},pessimistic:{...defaultProjection,startYear:2027,horizon:10,rentGrowth:-2}};entry.selectedForecast='optimistic';entry.projection=entry.forecasts.optimistic;
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data,r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);
const expectedTsv=monthlyBreakdownTsv(r.property,r.sold,false);
const folder='tmp/income23-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),records=[];
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector("[data-income23]")','income23 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("income23-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("income23-seed","1");}Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{if(window.__deny)throw Error("denied");window.__copied=text;}}});'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/income-details?resultForecast=standard');await b.wait('document.body.innerText.includes("収支3区分サマリー")','summary card');const before=await b.evaluate('JSON.stringify({...localStorage})');
 const year=await b.evaluate('Number(document.querySelector(\'select[aria-label="表示年"]\').value)'),expected=income23Data(r.property,r.sold).find(v=>v.year===year);assert.ok(expected);
 // N01 cards + margin
 assert.ok(await b.evaluate('document.querySelectorAll(".v2-timeline-money .money-summary-card, .v2-timeline-money dl>div").length>=5'),'3+2 cards');
 const margin=await b.evaluate('document.querySelector("[data-income23]").getBoundingClientRect().left');assert.ok(Math.abs(margin-(width===480?24:216))<=2,'left margin 24 from main, got '+margin);
 // N02 metrics separation
 const text=await b.evaluate('document.body.innerText');assert.ok(text.includes('家賃収入（満額）')&&text.includes('空室リスクは別行')&&text.includes('購入・売却の一時収支も含む'));
 // N03 header, sections 11+5, all lines retained, no overlap of first two cells
 assert.equal(await b.evaluate('document.querySelector(".v2-income23-scroll thead th").textContent'),'金額区分');
 const counts=await b.evaluate('(()=>{const secs=[...document.querySelectorAll("[data-income23-section]")];const rows=[...document.querySelectorAll("[data-income23-line]")];const idx=s=>secs.findIndex(e=>e.dataset.income23Section===s);const pos=e=>[...document.querySelectorAll(".v2-income23-scroll tbody tr")].indexOf(e);const basic=rows.filter(e=>pos(e)>pos(secs[idx("basic")])&&pos(e)<pos(secs[idx("sim-note")])).length;const sim=rows.filter(e=>pos(e)>pos(secs[idx("sim-note")])&&(idx("rest")<0||pos(e)<pos(secs[idx("rest")]))).length;return{basic,sim,total:rows.length};})()');
 assert.equal(counts.basic,11,'basic 11');assert.equal(counts.sim,5,'sim 5');assert.equal(counts.total,expected.lines.length,'all lines retained');
 const annuals=await b.evaluate('[...document.querySelectorAll("[data-income23-line]")].map(e=>Number(e.dataset.annual))');
 assert.deepEqual([...annuals].sort((a,b2)=>a-b2),expected.lines.map(l=>l.annual+0).sort((a,b2)=>a-b2));
 assert.ok(await b.evaluate('(()=>{const tr=document.querySelector("[data-income23-line]");const a=tr.children[0].getBoundingClientRect(),c=tr.children[1].getBoundingClientRect();return a.right<=c.left+1})()'),'no cell overlap');
 // N04 footnote order + copy
 assert.ok(await b.evaluate('(()=>{const btn=document.querySelector(".v2-income23-copy"),note=document.querySelector(".v2-income23-monthly-note");return btn.compareDocumentPosition(note)&Node.DOCUMENT_POSITION_FOLLOWING})()'),'monthly note below copy');
 if(width===480)assert.ok(await b.evaluate('document.querySelector(".v2-income23-copy").getBoundingClientRect().width>=document.querySelector(".v2-income23 .v2-card").clientWidth-60'),'copy full width');
 await shot('initial',width);
 // mode switches
 await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="月ごとの支払予定").click()');await b.wait('document.body.innerText.includes("家賃・更新料収入（満額）")','monthly mode');
 await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="月額平均").click()');await b.wait('!!document.querySelector("[data-income23-section=basic]")','back to lines');
 // copy success + fallback exact TSV
 await b.evaluate('document.querySelector(".v2-income23-copy").click()');await b.wait('window.__copied!==undefined','copied');
 assert.equal(await b.evaluate('window.__copied'),expectedTsv);
 await b.evaluate('window.__deny=true;document.querySelector(".v2-income23-copy").click()');await b.wait('!!document.querySelector("textarea")','fallback');
 assert.equal(await b.evaluate('document.querySelector("textarea").value'),expectedTsv);
 if(width===480){assert.ok(await b.evaluate('document.querySelector(".v2-income23-scroll").scrollWidth>document.querySelector(".v2-income23-scroll").clientWidth'),'table local scroll');}
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
 assert.ok(await b.evaluate('document.body.innerText.includes("自動保存")'));
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS income23 1440/480: 3+2 cards, 24px margin, metric separation, 11+5 sections with all lines, exact TSV copy + fallback, modes, scroll, storage unchanged. SVG files not checked (sparse checkout).');
}finally{b.close();}
