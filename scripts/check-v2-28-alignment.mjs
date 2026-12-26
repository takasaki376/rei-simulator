import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProjection,defaultProfile}=await m.load('calculator'),{calculateV2PropertyResults}=await m.load('v2PropertyResults');
const p=normalizePortfolio(undefined);p.properties[0].facts={...p.properties[0].facts,name:'売却根拠28登録物件'};
const seed={'rei-portfolio-v2':JSON.stringify(p),'rei-profile-v1':JSON.stringify(defaultProfile),'rei-projection-v1':JSON.stringify(defaultProjection)},q=JSON.stringify,{loadSavedData}=await m.load('v2DataStore'),data=loadSavedData({getItem:k=>seed[k]??null}).data;
const r=calculateV2PropertyResults(data,false,'standard').result;assert.ok(r);
const man=(n,signed=false)=>{const v=Math.round((n||0)/1000)/10;return (signed&&v>0?'+':'')+(v===0?0:v).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});};
const folder='tmp/sale28-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck(),records=[];
async function go(url,sel='.v2-sale28'){const old=await b.evaluate('performance.timeOrigin');await b.cdp('Page.navigate',{url:'http://127.0.0.1:'+b.port+url});await b.wait('performance.timeOrigin!=='+old+'&&!!document.querySelector('+q(sel)+')','loaded '+url);await b.evaluate('document.fonts.ready');}
async function shot(name,width){await b.evaluate('scrollTo(0,0)');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');const file=folder+'/'+name+'-'+width+'.png';fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
try{await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.protocol==="http:"&&!sessionStorage.getItem("sale28-seed")){'+Object.entries(seed).map(([k,v])=>'localStorage.setItem('+q(k)+','+q(v)+');').join('')+'sessionStorage.setItem("sale28-seed","1");}'});
for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await go('/v2/sale-basis');
 await b.wait('document.body.innerText.includes("収支3区分サマリー")&&document.body.innerText.includes("売却手取り")','sale28 content');
 const text=await b.evaluate('document.body.innerText');
 // F01/N01 summary target year = sale year, cards present
 assert.ok(text.includes(r.sale.calendarYear+'年の収支'),'summary sale year '+r.sale.calendarYear);
 assert.ok(text.includes('対象年は売却年です'),'sale year note');
 assert.ok(await b.evaluate('document.querySelectorAll(".v2-timeline-money .money-classification dl>div").length===5'),'summary cards');
 // margin 24px: card left edge
 const left=await b.evaluate('document.querySelector(".v2-sale28 .v2-card").getBoundingClientRect().left');
 assert.ok(Math.abs(left-24)<2||width===1440&&left>24,'left margin '+width+' '+left);
 if(width===480)assert.ok(Math.abs(left-24)<2,'480 margin 24: '+left);
 // N02 metrics 1 decimal matching common calc, renewal note kept
 assert.ok(text.includes('家賃収入は受取更新料を含み'),'renewal note');
 assert.ok(!/-0\.0万円/.test(text),'no -0');
 const metrics=await b.evaluate('Array.from(document.querySelectorAll(".v2-sale28-metrics .v2-metric strong")).map(e=>e.textContent)');
 assert.equal(metrics[0],man(r.sale.saleNetAfterTransferTax)+'万円','metric net '+metrics);
 assert.equal(metrics[2],man(r.sale.saleProfitAfterTransferTax,true)+'万円','metric profit '+metrics);
 for(const v of metrics)assert.match(v,/^[+-]?[\d,]+\.\d万円$/,'1 decimal '+v);
 // N03 closed-state explanations visible, bold totals
 for(const s of ['譲渡所得税の３税目：所得税・復興特別所得税・住民税','実支払合計：','別枠の未払固定資産税：'])assert.ok(text.includes(s),s);
 assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-sale28-detail details")).every(d=>!d.open)'),'details closed initially');
 const bold=await b.evaluate('Array.from(document.querySelectorAll(".v2-sale28-ref")).filter(e=>e.querySelector("strong")).map(e=>e.querySelector("b").textContent)');
 for(const s of ['譲渡所得税控除後の売却手取り','保有中の累計収支（未払税控除後）','初期自己負担の合計','総損益（本業の税効果を除く）'])assert.ok(bold.includes(s),'bold '+s+' '+bold);
 // 5 holding fields kept
 for(const s of ['累計家賃・更新料収入（満額）','累計空室リスク（予測上の控除）','累計運営費（実支払）','累計ローン利息','累計ローン元金返済'])assert.ok(text.includes(s),s);
 // N04 total before breakdown, explanation visible closed
 const order=await b.evaluate('(()=>{const t=document.body.innerText;return [t.indexOf("初期自己負担の合計"),t.indexOf("過去の自己負担です"),t.indexOf("初期自己負担の内訳")]})()');
 assert.ok(order[0]<order[1]&&order[1]<order[2],'initial order '+order);
 // N05 ROI/CCR headings with arrow+closed text, ratio/numerator/denominator visible, breakdown hidden
 for(const s of ['ROIと投資総額','CCRと自己投資額','▶（閉じています）','分子：総損益','分母：投資総額','分子：選択した売却月の月次収支','分母：自己投資額の合計'])assert.ok(text.includes(s),s);
 assert.ok(!text.includes('物件購入価格（土地・建物）'),'roi breakdown hidden closed');
 assert.ok(!text.includes('当初の自己負担'),'ccr breakdown hidden closed');
 // open ROI/CCR
 await b.evaluate('Array.from(document.querySelectorAll(".v2-sale28-ratio-toggle")).forEach(e=>e.click())');
 await b.wait('document.body.innerText.includes("物件購入価格（土地・建物）")&&document.body.innerText.includes("当初の自己負担")','ratio open');
 const text2=await b.evaluate('document.body.innerText');
 for(const s of ['家賃収入','空室リスク（予測上の控除）','運営費','通常のローン返済（元金・利息）','月次収支','二重に加算しません'])assert.ok(text2.includes(s),'ccr/roi '+s);
 // details open
 await b.evaluate('Array.from(document.querySelectorAll(".v2-sale28-detail summary")).forEach(e=>e.click())');
 await b.wait('Array.from(document.querySelectorAll(".v2-sale28-detail details")).every(d=>d.open)','details open');
 await shot('initial',width);
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'no page overflow');
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),seed['rei-portfolio-v2'],'no writes');
 // reference confirm button: current behavior is preview confirmation sample (unconnected)
 await b.evaluate('Array.from(document.querySelectorAll("a")).find(a=>a.textContent.includes("この参考価格の反映を確認")).click()');
 await b.wait('location.pathname==="/v2/sale-reference/confirm"','confirm route');await b.wait('document.body.innerText.length>50','confirm text');
 const confirmText=await b.evaluate('document.body.innerText');
 assert.ok(confirmText.includes('反映'),'confirm dialog: '+confirmText.slice(0,300));
 records.push({name:'confirm-unconnected',width,note:confirmText.includes('未接続')?'preview sample, recalculation unconnected':'no unconnected note'});
}
fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:new Date().toISOString().slice(0,10),mode:'normal',saleYear:r.sale.calendarYear,records},null,2));
console.log('PASS sale28 1440/480: summary sale year, man 1 decimal matching common calc, closed-state explanations, bold totals, initial order, ROI/CCR toggle, details open, confirm route is preview sample (unconnected), no writes. SVG not checked (sparse).');
}finally{b.close();}
