import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults'),{nisaComparison}=await m.load('nisaComparison');
const p=normalizePortfolio(undefined);p.properties[0].facts={...p.properties[0].facts,name:'NISA25登録物件'};p.nisaReturn=5;
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data;
const r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);
const n=nisaComparison(r.property,r.settings,r.holding).selected;
const man=v=>{const s=(v/10000).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});return (s==='-0.0'?'0.0':s)+'万円';};
const expected=[man(r.sale.saleProfitAfterTransferTax),man(n.profit),man(r.sale.saleProfitAfterTransferTax-n.profit)];
const folder='tmp/nisa25-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-nisa25")','nisa25 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("nisa25-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("nisa25-seed","1");}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/nisa?resultForecast=standard');
 await b.wait('document.body.innerText.includes("収支3区分サマリー")&&document.body.innerText.includes('+JSON.stringify(expected[1])+')','summary+metrics');
 const text=await b.evaluate('document.body.innerText');
 for(const s of [...expected,'不動産：売却時の総損益','NISA：同期間の運用利益','利益の差','待機現金','制度の利用枠・対象商品・手数料は別途確認','税の扱い','同じ自己資金でもリスクは同じではありません'])assert.ok(text.includes(s),s);
 assert.ok(!text.includes('-0.0万円')&&!text.includes('-0万円'),'no -0');
 assert.ok(!/最終手元資金|ROI/.test(text),'no ROI/final funds rows');
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-nisa25-table tbody tr").length'),10,'all rows kept');
 assert.ok(await b.evaluate('(()=>{const e=document.querySelector(".v2-nisa25-table");return e.scrollHeight<=e.clientHeight+1})()'),'no vertical table scroll');
 if(width===480){assert.ok(await b.evaluate('(()=>{const e=document.querySelector(".v2-nisa25-table");return e.scrollWidth>e.clientWidth})()'),'480 table h-scroll');
  assert.ok(await b.evaluate('(()=>{const a=[...document.querySelectorAll(".v2-nisa25-actions>*")];return a.length===2&&a[1].getBoundingClientRect().top>a[0].getBoundingClientRect().bottom-1&&a[0].getBoundingClientRect().width>300})()'),'480 buttons full width 2 rows');}
 await shot('initial',width);
 // edit return rate (480 only, avoid persisting into next width)
 if(width===480)await b.evaluate('(()=>{const i=document.querySelector("#portfolio\\\\.nisaReturn")||[...document.querySelectorAll("input")].find(e=>e.closest("label")?.textContent.includes("想定利回り"));i.focus();i.select();document.execCommand("insertText",false,"6");i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}));i.blur();})()');
 await b.wait('document.body.innerText.includes("NISA：同期間の運用利益")','after edit');
 // details open/close (money breakdown + graph)
 await b.evaluate('document.querySelector(".money-classification summary")?.click()');
 await b.evaluate('document.querySelector(".v2-nisa25-detail summary")?.click()');
 await b.wait('!!document.querySelector(".v2-nisa25-detail svg")','graph shown');
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS nisa25 1440/480: 3+2 cards, man 1-decimal metrics match common calc, all 10 rows visible, 480 table h-scroll + full-width buttons, rate edit, breakdown/graph details. SVG not checked (sparse).');
}finally{b.close();}
