import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),{calculateV2PropertyResults}=await mods.load('v2PropertyResults'),{monthly19Data}=await mods.load('monthly19Data');
const projection={...c.defaultProjection,startYear:2026,horizon:12,saleAfterMonths:66,rentGrowth:5,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:.2}]};
const portfolio=p.normalizePortfolio(null,{...c.defaultProperty,name:'19 実データ検証',rent:107500},2026,projection);
portfolio.properties[0].forecasts={optimistic:projection,pessimistic:{...projection,rentGrowth:-5}};
portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'other-property',facts:{...portfolio.properties[0].facts,name:'別物件'}});
const data={portfolio,profile:{...c.defaultProfile,birthYear:undefined},projection},expected=monthly19Data(calculateV2PropertyResults(data,false,'standard').result.property,calculateV2PropertyResults(data,false,'standard').result.sold);
const folder='tmp/monthly19-alignment';fs.mkdirSync(folder,{recursive:true});const b=await startBrowserCheck(),q=JSON.stringify,records=[];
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
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await navigate('/v2/monthly');await b.wait('document.querySelectorAll("[data-month]").length===12','normal monthly rows');await b.evaluate('document.fonts.ready');
  const baseline=await b.evaluate('JSON.stringify({...localStorage})');
  assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'standard');
  const count=await b.evaluate('document.querySelectorAll("thead [data-column]").length');assert.equal(count,42);
  const values=await b.evaluate('Array.from(document.querySelectorAll("[data-month]")).map(e=>Object.fromEntries([["date",e.dataset.month],...Array.from(e.querySelectorAll("td[data-column]")).map(c=>[c.dataset.column,c.dataset.value])]))');
  for(const row of values){const exp=expected.find(r=>r.date===row.date);for(const [key,value]of Object.entries(row))if(key!=='date')assert.equal(value,String(exp[key]??''),row.date+' '+key);}
  await b.wait('document.querySelector(".v2-monthly19-scroll").scrollLeft>0','initial classification position');
  assert.ok(await b.evaluate('(()=>{const s=document.querySelector(".v2-monthly19-scroll"),h=s.querySelector("thead [data-column=confirmed]"),a=s.getBoundingClientRect();return Math.abs(h.getBoundingClientRect().left-a.left-113)<4;})()'),"classification first visible");
  assert.equal(await b.evaluate('getComputedStyle(document.querySelector(".v2-monthly19-money dl")).gridTemplateColumns.split(" ").length'),width===480?1:6);
  const rects=await b.evaluate('Array.from(document.querySelector(".v2-detail-filters").children).map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width}))');
  if(width===1440)assert.ok(rects.every(r=>Math.abs(r.y-rects[0].y)<2),'five controls one row');
  else{
   assert.ok(rects.every(r=>Math.abs(r.w-rects[0].w)<2),'five full width controls');assert.ok(rects.every((r,i)=>!i||r.y>rects[i-1].y));
   assert.ok(await b.evaluate('Math.abs(document.querySelector(".v2-page-heading a").getBoundingClientRect().width-document.querySelector(".v2-page-heading").getBoundingClientRect().width)<2'),'full width output');
   assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-bottom-links a")).every(e=>Math.abs(e.getBoundingClientRect().width-document.querySelector(".v2-monthly19-bottom-links").getBoundingClientRect().width)<1)'));
   const y=await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-groups button")).map(e=>e.getBoundingClientRect().y)');assert.ok(y.every((v,i)=>!i||v>y[i-1]));
  }
  await shot('normal',width);
  await b.evaluate('document.querySelector(".v2-monthly19-money details summary").click()');await shot('breakdown',width);assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-money td")).every(e=>e.getBoundingClientRect().right<=innerWidth)'));
  await click('表示列を選択⌄');await b.wait('!!document.querySelector(".v2-monthly19-columns")','columns');assert.equal(await b.evaluate('document.querySelectorAll(".v2-monthly19-columns input").length'),count);await shot('columns',width);
  await b.evaluate('document.querySelector("input[aria-label=\\\"金利を表示\\\"]").click()');await b.wait('!document.querySelector("thead [data-column=rate]")','hide column');await shot('some-hidden',width);
  await b.evaluate('document.querySelector("input[aria-label=\\\"金利を表示\\\"]").click()');await click('表示列を選択⌄');
  for(const i of [0,1,2,3,4]){await b.evaluate('document.querySelectorAll(".v2-monthly19-groups button")['+i+'].click()');await shot('group-'+i,width);}
  for(const key of ['fundBalance','tax','insurance','repair','balance','saleNet']){await b.evaluate('(()=>{const s=document.querySelector(".v2-monthly19-scroll"),h=s.querySelector("thead [data-column='+key+']");s.scrollLeft=Math.max(0,s.scrollLeft+h.getBoundingClientRect().left-s.getBoundingClientRect().left-113);})()');await shot('column-'+key,width);}
  assert.equal(await b.evaluate('document.querySelector("td[data-column=vacancyLoss]").textContent'),'0');assert.match(await b.evaluate('document.querySelector("td[data-column=saleNet]").textContent'),/売却なし/);
  await b.evaluate('document.querySelector("[data-month=\\\"2026-03\\\"] button").click()');await b.wait('!!document.querySelector(".v2-monthly19-detail")','detail');await shot('detail',width);assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-detail a")).every(e=>e.search.includes("year=2026")&&e.search.includes("resultForecast=standard"))'));await click('詳細を閉じる');
  await click('表示期間：01月〜12月⌄');await b.wait('!!document.querySelector(".v2-monthly19-period")','period');await shot('period',width);
  const input=async(label,value)=>{await b.evaluate('(()=>{const e=document.querySelector("input[aria-label=\\\"'+label+'\\\"]");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,"'+value+'");e.dispatchEvent(new Event("input",{bubbles:true}));})()');};
  await input('表示開始年月','2026-03');await input('表示終了年月','2026-06');await b.wait('document.querySelectorAll("[data-month]").length===4','period filter');await shot('filtered',width);await input('表示開始年月','2026-09');await b.wait('document.body?.innerText.includes("開始年月は終了年月以前")','reverse');await shot('reverse',width);assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-money dd")).every(e=>e.textContent==="—")'));
  await select('表示年','2027');await b.wait('document.querySelectorAll("[data-month]").length===12','reset by year');assert.match(await b.evaluate('document.querySelector(".v2-monthly19-money").textContent'),/2027年の収支/);
  await select('移動する年月','2028-12');await b.wait('!!document.querySelector("[data-month=\\\"2028-12\\\"]")','outside period jump');await b.wait('document.querySelector(".v2-monthly19-scroll").scrollTop>0','vertical jump');
  assert.ok(await b.evaluate('(()=>{const s=document.querySelector(".v2-monthly19-scroll"),h=s.querySelector("thead th"),a=s.getBoundingClientRect();return Math.abs(h.getBoundingClientRect().left-a.left-1)<2&&Math.abs(h.getBoundingClientRect().top-a.top-1)<2;})()'),'sticky month/header');await shot('jump',width);
  await select('表示年','2031');await b.wait('!!document.querySelector("[data-month=\\\"2031-06\\\"]")','sale year');assert.equal(await b.evaluate('Number(document.querySelector("[data-month=\\\"2031-06\\\"] [data-column=saleNet]").dataset.value)'),expected.find(r=>r.date==='2031-06').saleNet);await shot('sale-month',width);
  await select('予測シナリオ','pessimistic');await b.wait('document.querySelector("td[data-column=vacancyLoss]").dataset.value!=="0"','pessimistic calculated');await shot('pessimistic',width);
  await link('/v2/annual?year=2031&resultForecast=pessimistic');await b.wait('!!document.querySelector("[data-annual18]")','annual');assert.equal(await b.evaluate('document.querySelector("select[aria-label=\\\"予測シナリオ\\\"]").value'),'pessimistic');
  await link('/v2/monthly?year=2031&resultForecast=pessimistic');await b.wait('!!document.querySelector("[data-monthly19]")','monthly return');await select('予測シナリオ','standard');await b.evaluate('document.querySelector("[data-month=\\\"2031-01\\\"] button").click()');await link('/v2/bs?year=2031&resultForecast=standard');await b.wait('!!document.querySelector("[data-bs20]")','BS');
  await link('/v2/monthly?year=2031&resultForecast=standard');await b.wait('!!document.querySelector("[data-monthly19]")','return');await select('予測シナリオ','optimistic');await click('出力・コピー');await b.wait('!!document.querySelector(".v2-export47")','export');assert.match(await b.evaluate('document.querySelector(".v2-report-paper").innerText'),/楽観/);
  assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),baseline,'display controls never save');assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 const broken=structuredClone(portfolio);broken.properties[0].facts.rent=1e308;
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await fixture(broken);await navigate('/v2/monthly');await b.wait('document.body?.innerText.includes("計算に必要な条件を確認")','calculation error');assert.equal(await b.evaluate('document.querySelectorAll("[data-month]").length'),0);assert.ok(await b.evaluate('Array.from(document.querySelectorAll(".v2-monthly19-money dd")).every(e=>e.textContent==="—")'));await shot('calculation-error',width);}
 for(const [name,value]of [['missing-input',(()=>{const v=structuredClone(portfolio);delete v.finance.rate;return v;})()],['unregistered',{...portfolio,properties:[]}]] ){await fixture(value);await navigate('/v2/monthly');await b.wait('document.body?.innerText.includes("登録物件の形式を確認")',name);assert.equal(await b.evaluate('document.querySelectorAll("[data-month]").length'),0);await shot(name,480);}
 fs.writeFileSync(folder+'/verification.json',JSON.stringify({date:'2026-12-22',mode:'normal',records,notes:['No synthetic normal-mode error or mixed states.','Missing input and unregistered are rejected by existing loader.','SVG state-by-state visual review is separate.']},null,2));
 console.log('PASS screen19 normal 1440/480, 42 calculated columns, shared summary, controls, fixed headers, real sale, forecasts/navigation/export, errors and no storage writes.');
}finally{b.close();}
