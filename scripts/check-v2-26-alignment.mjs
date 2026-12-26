import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults');
const p=normalizePortfolio(undefined);p.properties[0].facts={...p.properties[0].facts,name:'毎月CF26登録物件'};p.finance.vacancy=5;
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data;
const r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);
const sim=label=>r.moneyRows.find(x=>x.label===label)?.simulation??0;
const expectedSim=[sim('家賃収入（満額）'),sim('空室リスク'),sim('管理費（管理組合）')+sim('管理委託費')+sim('税理士費用')+sim('保証料')+sim('その他費用'),sim('修繕積立金（管理組合）'),sim('ローン利息')+sim('元金返済・その他の確定返済')];
assert.ok(Math.abs(expectedSim.reduce((a,b)=>a+b,0)-r.money.simulation)<0.01,'5 rows sum to monthly simulation total');
const yen=n=>Math.round(n).toLocaleString('ja-JP')+'円',signed=n=>(Math.round(n)>0?'+':'')+yen(n);
const folder='tmp/operating26-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-operating26")','operating26 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("operating26-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("operating26-seed","1");}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/operating-basis?resultForecast=standard');
 await b.wait('document.body.innerText.includes("収支3区分サマリー")&&document.body.innerText.includes("シミュレーション増減（未確定）")','summary+sim table');
 const text=await b.evaluate('document.body.innerText');
 for(const s of ['収支3区分サマリー','毎月の収支の３区分','運営費用：管理組合への支払い・会社費用・保険・税金等','予測込みの月額目安','内部積立は支払いとは別の資金確保です。購入時の一時負担は通常月へ含めません。','空室リスク（予測上の控除）','家賃変動','管理費','修繕積立金','金利変動','保存済みの入力条件に基づく概算です'])assert.ok(text.includes(s),s);
 assert.ok(!text.includes('計算・実データ保存は未接続'),'no stale footer');
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-timeline-money [data-money-classification] dl>div").length'),5,'3+2 cards');
 const tables=await b.evaluate('Array.from(document.querySelectorAll(".v2-operating26-costs table,.v2-operating26-separate table")).map(t=>Array.from(t.tBodies[0].rows).map(row=>Array.from(row.cells).map(c=>c.textContent)))');
 assert.equal(tables.length,3,'three tables');
 assert.equal(tables[0].length,9,'8 costs + total kept');
 assert.equal(tables[0].at(-1)[1],yen(r.current.totalCosts),'cost total matches common calc');
 assert.equal(tables[1].length,5,'separate rows kept incl vacancy');
 assert.deepEqual(tables[2].slice(0,5).map(row=>row[0]),['家賃変動','空室','管理費','修繕積立金','金利変動'],'sim 5 rows');
 assert.deepEqual(tables[2].slice(0,5).map(row=>row[1]),expectedSim.map(signed),'sim amounts match common calc');
 assert.equal(tables[2][5][1],signed(r.money.simulation),'sim total = monthly simulation');
 if(width===480){
  assert.ok(await b.evaluate('(()=>{const e=document.querySelector(".v2-operating26-costs .v2-detail-table");return e.scrollWidth>e.clientWidth})()'),'480 costs h-scroll');
  assert.ok(await b.evaluate('(()=>{const th=document.querySelectorAll(".v2-operating26-costs th");return th[1].getBoundingClientRect().right<=innerWidth&&th[2].getBoundingClientRect().right>innerWidth})()'),'480 initial visible fee+monthly');
  assert.ok(await b.evaluate('(()=>{const e=document.querySelectorAll(".v2-operating26-separate .v2-detail-table")[1];return e.scrollWidth>e.clientWidth})()'),'480 sim h-scroll');
 }
 await shot('initial',width);
 await b.evaluate('document.querySelector(".money-classification summary")?.click()');
 await b.wait('document.querySelector("details.money-classification")?.open','breakdown open');
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seed['rei-portfolio-v2'],'no writes');
}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS operating26 1440/480: 3+2 cards, monthly frame kept, green notes, 8 costs kept, sim 5 rows sum to monthly total, 480 h-scroll with fee+monthly initially visible, breakdown details, no writes. SVG not checked (sparse).');
}finally{b.close();}
