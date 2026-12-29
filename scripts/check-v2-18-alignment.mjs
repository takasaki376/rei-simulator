import {skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),{calculateV2PropertyResults}=await mods.load('v2PropertyResults'),{annual18Data}=await mods.load('annual18Data');
const projection={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:66,rentGrowth:5,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:.2}]};
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'18 実データ検証',rent:107500},2026,projection);
portfolio.properties[0].forecasts={optimistic:projection,pessimistic:{...projection,rentGrowth:-5}};
portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'other-property',facts:{...portfolio.properties[0].facts,name:'別物件'}});
const data={portfolio,profile:{...c.defaultProfile,birthYear:undefined},projection},expected=annual18Data(calculateV2PropertyResults(data,false,'standard').result.property,calculateV2PropertyResults(data,false,'standard').result.sold);
const folder='tmp/annual18-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),q=JSON.stringify,records=[];
const select=async(label,value)=>{await b.evaluate(`(()=>{const e=document.querySelector('select[aria-label='+${q(q(label))}+']');e.value=${q(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');};
const click=async(text)=>{await b.evaluate(`Array.from(document.querySelectorAll('button,a')).find(e=>e.textContent.trim()===${q(text)}).click()`);await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');};
async function shot(name,width){assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' document overflow');const {cssContentSize:d}=await b.cdp('Page.getLayoutMetrics');await b.evaluate('scrollTo(0,0)');const file=`${folder}/${name}-${width}.png`;fs.writeFileSync(file,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(d.height),scale:1}})).data,'base64'));records.push({name,width,file});}
async function navigate(route){await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});}
async function link(href){await b.evaluate(`document.querySelector('a[href='+${q(q(href))}+']').click()`);}
let seed;
async function fixture(value=portfolio,profile=data.profile){if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});seed=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${q(q(value))});localStorage.setItem('rei-profile-v1',${q(q(profile))});localStorage.setItem('rei-projection-v1',${q(q(projection))});}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`})).identifier;}
try{
 await b.cdp('Page.enable');await fixture();
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await navigate('/v2/annual');await b.wait('document.querySelectorAll("[data-year]").length===12','normal annual rows');await b.evaluate('document.fonts.ready');
  const baseline=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'standard');
  const values=await b.evaluate('Array.from(document.querySelectorAll("[data-year]")).map(e=>({year:Number(e.dataset.year),cf:Number(e.querySelector("[data-column=cf]").dataset.value),vacancy:Number(e.querySelector("[data-column=vacancyLoss]").dataset.value)}))');
  assert.deepEqual(values,expected.map(r=>({year:r.year,cf:r.cf,vacancy:r.vacancyLoss||0})));
  assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-annual18-money dl")).gridTemplateColumns.split(" ").length'),width===480?1:6);
  if(width===480){assert.ok(await b.evaluate('Array.from(document.querySelector(".v2-detail-filters").children).every(e=>Math.abs(e.getBoundingClientRect().width-document.querySelector(".v2-detail-filters").getBoundingClientRect().width)<1)'));assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-annual18-bottom-links a")).every(e=>Math.abs(e.getBoundingClientRect().width-document.querySelector(".v2-annual18-bottom-links").getBoundingClientRect().width)<1)'));}
  await shot('normal',width);
  await b.evaluate('document.querySelector(".v2-annual18-money details summary").click()');assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-annual18-money td")).every(e=>e.getBoundingClientRect().right<=innerWidth)'));await shot('breakdown',width);
  await click('表示列を選択');await b.wait('!!document.querySelector(".v2-annual18-columns")','columns');assert.equal(await b.evaluate('document.querySelectorAll(".v2-annual18-columns input").length'),28);assert.equal(await b.evaluate('document.querySelectorAll(".v2-annual18-columns input:checked").length'),10);await shot('columns',width);
  await b.evaluate('document.querySelector("input[aria-label=\\\"購入時自己負担を表示\\\"]").click()');await b.wait('!!document.querySelector("td[data-column=initial]")','initial column');
  assert.equal(await b.evaluate('document.querySelector("td[data-column=initial]").textContent'),(expected[0].initial/10000).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1}));
  await b.evaluate('document.querySelector("input[aria-label=\\\"賃貸収入（満額）を表示\\\"]").click()');await b.wait('!document.querySelector("td[data-column=income]")','hide column');await shot('some-hidden',width);
  await b.evaluate('for(const e of document.querySelectorAll(".v2-annual18-columns input"))if(!e.checked)e.click()');await click('表示列を選択');await b.wait('document.querySelectorAll("thead [data-column]").length===28','all columns');
  for(const key of ['initial','rate','grossRent','remaining','age','buildingAge','incomeTax','residentTax','taxCumulative','saleNet']){await b.evaluate(`(()=>{const s=document.querySelector('.v2-annual18-scroll'),h=s.querySelector('thead [data-column=${key}]');s.scrollLeft=Math.max(0,h.offsetLeft-100);})()`);await shot('column-'+key,width);}
  assert.match(await b.evaluate('document.querySelector("td[data-column=age]").textContent'),/未登録/);assert.match(await b.evaluate('document.querySelector("td[data-column=saleNet]").textContent'),/売却なし/);assert.equal(await b.evaluate('document.querySelector("td[data-column=vacancyLoss]").textContent'),'0.0');
  await b.evaluate('document.querySelector("[data-year=\\\"2029\\\"] button").click()');await b.wait('!!document.querySelector(".v2-annual18-detail")','detail');await shot('detail',width);assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-annual18-detail a")).every(e=>e.search.includes("year=2029")&&e.search.includes("resultForecast=standard"))'));await click('詳細を閉じる');
  await click('2026〜2037年⌄');await shot('period',width);await select('開始年','2028');await select('終了年','2030');await b.wait('document.querySelectorAll("[data-year]").length===3','period filter');await shot('filtered',width);await select('開始年','2031');await b.wait('document.body?.innerText.includes("開始年は終了年以前")','reverse');await shot('reverse',width);await click('全期間に戻す');
  await select('予測シナリオ','pessimistic');await b.wait('document.querySelector("td[data-column=vacancyLoss]").dataset.value!=="0"','pessimistic calculated');await shot('pessimistic',width);
  // Next links preserve selection, including navigation without a forecast query.
  await link('/v2/monthly?resultForecast=pessimistic');await b.wait('!!document.querySelector("[data-monthly19]")','monthly');assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'pessimistic');
  await select('予測シナリオ','standard');await link('/v2/bs?year=2026&resultForecast=standard');await b.wait('!!document.querySelector("[data-bs20]")','standard BS');assert.match(await b.evaluate('document.querySelector(".v2-statement-context").innerText'),/標準/);
  await link('/v2/pl?year=2026&resultForecast=standard');await b.wait('!!document.querySelector("[data-financial-kind=pl]")','standard PL');assert.match(await b.evaluate('document.body.innerText'),/使用予測：標準/);
  await link('/v2/annual?year=2026&resultForecast=standard');await b.wait('!!document.querySelector("[data-annual18]")','return annual');await select('予測シナリオ','optimistic');
  await b.evaluate('document.querySelector("a[href=\\\"/v2/tax-effects\\\"]").click()');await b.wait('!!document.querySelector(".v2-tax27")','tax without query');
  await b.evaluate('document.querySelector("a[href=\\\"/v2\\\"]").click()');await b.wait('!!document.querySelector(".v2-scenario")','result01');assert.equal(await b.evaluate('document.querySelector(".v2-scenario button[aria-pressed=true]").textContent'),'楽観');
  await b.evaluate('Array.from(document.querySelectorAll(".v2-scenario button")).find(e=>e.textContent==="悲観").click()');await b.evaluate('document.querySelector("a[href=\\\"/v2/annual?resultForecast=pessimistic\\\"]").click()');await b.wait('!!document.querySelector("[data-annual18]")','annual from result01');assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'pessimistic');
  await b.evaluate('Array.from(document.querySelectorAll(".v2-result-tabs a")).find(e=>e.pathname==="/v2/timeline").click()');await b.wait('!!document.querySelector("[data-timeline-connected]")','timeline');
  await click('標準');await b.wait('document.querySelector(".v2-timeline-money").innerText.includes("年の収支")','standard timeline');await shot('timeline-shared-summary',width);
  await b.evaluate('Array.from(document.querySelectorAll(".v2-result-tabs a")).find(e=>e.pathname==="/v2/annual").click()');await b.wait('!!document.querySelector("[data-annual18]")','annual from timeline');assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'standard');
  await click('出力・コピー');await b.wait('!!document.querySelector(".v2-export47")','export standard');assert.match(await b.evaluate('document.querySelector(".v2-report-paper").innerText'),/標準シナリオ/);
  await b.evaluate('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("clipboard denied test")}}})');await click('Excel用にコピー');await b.wait('!!document.querySelector("textarea")','standard copy fallback');assert.match(await b.evaluate('document.querySelector("textarea").value'),/\t標準\n年次一覧/);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),baseline,'display controls must never save V1 forecasts');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 // Actual calculation failure: finite registered rent overflows annual results.
 const broken=structuredClone(portfolio);broken.properties[0].facts.rent=1e308;
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await fixture(broken);await navigate('/v2/annual');await b.wait('document.body?.innerText.includes("計算に必要な条件を確認")','calculation error');assert.equal(await b.evaluate('document.querySelectorAll("[data-year]").length'),0);await shot('calculation-error',width);}
 for(const [name,value] of [['missing-input',(()=>{const v=structuredClone(portfolio);delete v.finance.rate;return v;})()],['unregistered',{...portfolio,properties:[]}]]){await fixture(value);await navigate('/v2/annual');await b.wait('document.body?.innerText.includes("登録物件の形式を確認")',name);assert.equal(await b.evaluate('document.querySelectorAll("[data-year]").length'),0);await shot(name,480);}
 // Render received SVGs independently for human visual review, not as proof of equality.
 if(seed)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed});
 const moves=fs.existsSync('docs/svg-finish-moves-18-2026-12-22.json')?JSON.parse(fs.readFileSync('docs/svg-finish-moves-18-2026-12-22.json','utf8')).moves:[];
 const sources=[...fs.readdirSync('ui').filter(n=>/^18-.*\.svg$/.test(n)).map(name=>({name,file:'ui/'+name})),...moves.map(m=>({name:m.from.split('/').at(-1),file:m.to}))].filter(r=>!skipMissingExternalSvg(r.file));
 for(const {name,file}of sources){const width=Number(name.match(/-(\d+)\.svg$/)[1]);await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:pathToFileURL(path.resolve(file)).href});await b.wait('document.documentElement.tagName.toLowerCase()==="svg"','SVG');const d=await b.evaluate('({width:document.documentElement.width.baseVal.value,height:document.documentElement.height.baseVal.value})');fs.writeFileSync(`${folder}/svg-${name.replace('.svg','.png')}`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:d.width,height:d.height,scale:1}})).data,'base64'));}
 fs.writeFileSync(`${folder}/verification.json`,JSON.stringify({date:'2026-12-22',mode:'normal',records,renderedSources:sources.length,notes:['No synthetic normal-mode states.','Missing input/unregistered are rejected by existing saved-data loader, without sample replacement.','SVG renders still require visual review.']},null,2));
 console.log('PASS screen 18: normal 1440/480, standard/optimistic/pessimistic, units, columns, period, details, summary, navigation, error/load rejection, no saved forecast writes.');
}finally{b.close();}
