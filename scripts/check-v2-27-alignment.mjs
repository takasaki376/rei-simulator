import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults');
const p=normalizePortfolio(undefined);p.properties[0].facts={...p.properties[0].facts,name:'税効果27登録物件'};
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data;
const r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);assert.equal(r.taxes.length,2);
const man=n=>{const v=Math.round((n||0)/1000)/10;return (v===0?0:v).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});};
const yen=n=>(Math.round(n)||0).toLocaleString('ja-JP');
const folder='tmp/tax27-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(url){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector(".v2-tax27")','tax27 loaded');await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("tax27-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("tax27-seed","1");}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/tax-effects');
 await b.wait('document.body.innerText.includes("取得初年度・翌年の税効果")&&document.body.innerText.includes("税負担の増減")','tax27 content');
 const text=await b.evaluate('document.body.innerText');
 for(const s of ['税務情報・減価償却の設定を確認','税負担の増減','マイナスは軽減','還付見込みと税負担軽減は別の値です','還付と税効果の説明を開く'])assert.ok(text.includes(s),s);
 assert.ok(!/-0\.0万円/.test(text),'no -0 man');
 // N04: 万円 values are 1 decimal and match common calc
 const manValues=await b.evaluate('Array.from(document.querySelectorAll(".v2-tax27-pair .v2-tax27-ref>div")).filter(e=>e.textContent.includes("万円")).map(e=>e.querySelector("span,strong").textContent)');
 assert.ok(manValues.length>=18,'man refs '+manValues.length);
 for(const v of manValues.slice(0,18))assert.match(v,/^-?[\d,]+\.\d$/,'1 decimal '+v);
 assert.equal(manValues[0],man(r.taxes[0].result.annualIncome),'income man matches');
 assert.equal(manValues[1],man(r.taxes[1].result.annualIncome),'income man y2 matches');
 // N01 full width link
 const fw=await b.evaluate('(()=>{const a=document.querySelector(".v2-tax27-full");const card=a.closest(".v2-card");return [a.getAttribute("href"),a.getBoundingClientRect().width,card.clientWidth,a.parentElement.clientWidth,getComputedStyle(card).paddingLeft]})()');assert.equal(fw[0],'/v2/depreciation');assert.ok(Math.abs(fw[1]-(fw[2]-2*parseFloat(fw[4])))<3,'full width link '+fw);
 // N02 increase inside gray frame, visible while details closed
 assert.equal(await b.evaluate('document.querySelectorAll(".v2-tax27-compare-frame").length'),2,'compare frames');
 assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-tax27-compare-frame")).every(f=>!f.querySelector("details").open&&f.querySelector(".v2-positive").offsetParent!==null&&f.querySelector(".v2-positive").textContent.includes("税負担の増減"))'),'increase visible closed');
 const inc=await b.evaluate('document.querySelector(".v2-tax27-compare-frame .v2-positive").textContent');
 assert.ok(inc.includes(yen(-r.taxes[0].result.taxDifference-r.taxes[0].result.residentDifference)),'increase value '+inc);
 // N03 plain details (transparent bg)
 assert.ok(await b.evaluate('getComputedStyle(document.querySelector(".v2-tax27-plain-details")).backgroundColor==="rgba(0, 0, 0, 0)"'),'plain details');
 // N05 bold totals + refund
 assert.equal(await b.evaluate('Array.from(document.querySelectorAll(".v2-tax27-pair")).filter(s=>s.querySelector("h4").textContent==="合計").flatMap(s=>Array.from(s.querySelectorAll("strong"))).length'),6,'total 3x2 bold');
 assert.equal(await b.evaluate('Array.from(document.querySelectorAll(".v2-tax27-ref")).filter(e=>e.querySelector("b").textContent.startsWith("還付見込み（")).filter(e=>e.querySelector("strong")).length'),2,'refund bold');
 // details open/close
 await b.evaluate('document.querySelector(".v2-tax27-compare-frame summary").click()');
 await b.wait('document.querySelector(".v2-tax27-compare-frame details").open','compare open');
 await b.evaluate('document.querySelector(".v2-tax27-plain-details summary").click()');
 await b.wait('document.querySelector(".v2-tax27-plain-details").open','help open');
 assert.ok((await b.evaluate('document.body.innerText')).includes('還付０円だけで税効果なしとは判断しません'),'help text kept');
 await shot('initial',width);
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seed['rei-portfolio-v2'],'no writes');
 // link navigation
 await b.evaluate('document.querySelector(".v2-tax27-full").click()');
 await b.wait('location.pathname==="/v2/depreciation"','link to depreciation');
}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',records},null,2));
console.log('PASS tax27 1440/480: full-width link+navigation, increase in gray frame visible closed, plain help details, man 1 decimal matching common calc, bold totals/refund, details open, no writes. SVG not checked (sparse).');
}finally{b.close();}
