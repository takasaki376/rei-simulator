import fs from 'node:fs';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {fixture14} from './lib/audit-assessment-fixtures.mjs';

const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),m=await mods.load('management'),a=await mods.load('propertyAssessment');
const folder='tmp/assessment14-alignment';fs.mkdirSync(folder,{recursive:true});
const b=await startBrowserCheck();let seedId;
const q=s=>JSON.stringify(s);
const click=async text=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent===${q(text)});if(!e||e.disabled)throw Error('Button unavailable: '+${q(text)});e.click();})()`);
const change=async(label,value)=>b.evaluate(`(()=>{const e=document.querySelector('[aria-label='+${q(JSON.stringify(label))}+']');if(!e)throw Error('Missing '+${q(label)});if(e.tagName==='SELECT'){e.value=${q(value)};e.dispatchEvent(new Event('change',{bubbles:true}));}else if(e.type==='checkbox'||e.type==='radio')e.click();else{Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${q(value)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
const open=async id=>b.evaluate(`(()=>{const e=document.querySelector('[data-assessment-section=${id}]');if(!e.open)e.querySelector('summary').click();})()`);
const stored=()=>b.evaluate('JSON.parse(localStorage.getItem("rei-portfolio-v2"))');
async function load(name,width=1440,patch){
 const f=fixture14(name,c,p,m,a);patch?.(f);
 if(seedId)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedId});
 seedId=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${q(JSON.stringify(f.portfolio))});localStorage.setItem('rei-profile-v1',${q(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${q(JSON.stringify(f.settings))});}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`})).identifier;
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/assessment`});
 await b.wait('!!document.querySelector("[data-assessment-section=basic]")','normal assessment');await b.evaluate('document.fonts.ready');
 assert.deepEqual(await b.evaluate('[...document.querySelectorAll("[data-assessment-section][open]")].map(e=>e.dataset.assessmentSection)'),['basic']);
 return f;
}
async function shot(name,width){
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name+' overflow');
 const {cssContentSize:l}=await b.cdp('Page.getLayoutMetrics');
 fs.writeFileSync(`${folder}/${name}-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(l.height),scale:1}})).data,'base64'));
 assert.deepEqual(await b.evaluate('window.__errors'),[]);
}
try{
 await b.cdp('Page.enable');
 // Exercise real stored facts at both required widths, including zero and missing values.
 for(const width of [1440,480]){
  await load('通常',width);const baseline=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');await shot('initial',width);
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),baseline,'viewing does not save');
  await open('repair');await click('長期資金計画を開く');await shot('funded',width);
  await click('計算結果を確認');await b.wait('!!document.querySelector("dialog[open]")','result dialog');
  const expected=a.assessProperty((await stored()).properties[0].facts.assessment).funding;
  assert.ok((await b.evaluate('document.querySelector("dialog").innerText')).includes(Math.round(expected.min).toLocaleString('ja-JP')));
  await shot('dialog',width);await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await b.wait('!document.querySelector("dialog")','Esc');
  await change('この物件の所有者負担分','');
  await b.wait('document.querySelector("[aria-label=期首残高・初期基金]").value===""&&!document.querySelector(".v2-assessment-work")','basis clear');
  await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.assessment.funding.basis==="property"','basis save');
  const cleared=(await stored()).properties[0].facts.assessment.funding;assert.equal(cleared.balance,undefined);assert.equal(cleared.annualContribution,undefined);assert.equal(cleared.complete,false);assert.equal(cleared.works.length,0);
  assert.ok(await b.evaluate('document.body.innerText.includes("取り込み元の個人修繕計画がありません")'));await shot('owner-empty',width);
  await change('期首残高・初期基金','0');await change('初年度の年間積立収入','0');await click('＋ 工事予定を追加');await shot('zero',width);
  await change('基準年','1899');await b.wait('!!document.querySelector("input[aria-invalid=true]")','numeric invalid');
  const beforeInvalid=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');
  await change('資料名・提供者・参照URLなど','エラー中の下書き');
  await b.wait('document.querySelector(".v2-page-data-controls").innerText.includes("入力エラー")','invalid blocks auto save');
  assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),beforeInvalid,'invalid draft must not overwrite storage');
  assert.equal(await b.evaluate('[...document.querySelectorAll("button")].find(e=>e.textContent==="計算結果を確認").disabled'),true);await shot('error',width);
  await change('基準年','2026');await change('工事予定1 実施年','2300');assert.ok(await b.evaluate('document.querySelector(".v2-assessment-work").innerText.includes("計画期間外")'));await shot('outside',width);
  await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.assessment.funding.works[0]?.year===2300','save outside');
 }
 await load('未確認中心の初期状態');const noFunding=await b.evaluate('localStorage.getItem("rei-portfolio-v2")');await open('repair');await click('長期資金計画を開く');
 assert.equal(await b.evaluate('localStorage.getItem("rei-portfolio-v2")'),noFunding,'opening default funding is read only');
 await change('期首残高・初期基金','1,,000');await b.wait('!!document.querySelector("input[aria-invalid=true]")','invalid grouping');
 await change('この物件の所有者負担分','');await b.wait('!document.querySelector("input[aria-invalid=true]")','basis clears optional numeric drafts too');
 // Actual import, second amount fallback, property isolation, multiline round trip.
 const initial=await load('通常',1440,f=>{
  f.portfolio.properties[0].facts.repairEvents=[{id:'source',name:'屋根',year:2034,month:7,amount:480000,second:{year:2046,month:8}}];
  f.portfolio.properties.push({...structuredClone(f.portfolio.properties[0]),id:'other',facts:{...structuredClone(f.portfolio.properties[0].facts),name:'別物件'}});
 });
 await open('repair');await click('長期資金計画を開く');await change('この物件の所有者負担分','');await click('②の個人修繕計画から置き換える');
 await b.wait('document.querySelectorAll(".v2-assessment-work").length===2','two imports');
 await change('期首残高・初期基金','0');await change('初年度の年間積立収入','0');await shot('imported',1440);
 await click('修繕の確認５項目へ戻る');await change(a.assessmentChecks[0].label+'の確認結果','na');await change(a.assessmentChecks[0].label+'の根拠・メモ','');
 assert.ok(await b.evaluate('document.body.innerText.includes("理由が未入力のため未確認扱い")'));
 await change('資料名・提供者・参照URLなど','資料１\n資料２');await open('notes');await change('購入判断のメモ・懸念点・設備の対象戸数','判断１\n判断２');
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.assessment.notes==="判断１\\n判断２"','multiline save');
 const out=await stored(),saved=out.properties[0].facts.assessment;
 assert.deepEqual(saved.funding.works.map(({name,year,month,amount})=>({name,year,month,amount})),[{name:'屋根',year:2034,month:7,amount:480000},{name:'屋根（２回目）',year:2046,month:8,amount:480000}]);
 assert.equal(new Set(saved.funding.works.map(w=>w.id)).size,2);assert.equal(saved.funding.complete,false);assert.equal(saved.funding.balance,0);
 assert.deepEqual(p.normalizePortfolio(out).properties[1],p.normalizePortfolio(initial.portfolio).properties[1]);
 await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedId});seedId=undefined;
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/assessment`});await b.wait(`!!document.querySelector(${q('textarea[data-saved-path="assessment.evidence"]')})`,'reload');
 assert.equal(await b.evaluate(`document.querySelector(${q('textarea[data-saved-path="assessment.evidence"]')}).value`),'資料１\n資料２');
 await b.evaluate('window.__errors=[];addEventListener("error",e=>__errors.push(e.message))');await open('notes');assert.equal(await b.evaluate(`document.querySelector(${q('textarea[data-saved-path="assessment.notes"]')}).value`),'判断１\n判断２');
 await change('評価する物件の状態','new');await open('repair');assert.ok(await b.evaluate('document.body.innerText.includes("初期基金・入居後の積立開始額・徴収方法を確認")'));
 await b.wait('JSON.parse(localStorage.getItem("rei-portfolio-v2")).properties[0].facts.assessment.lifecycle==="new"','lifecycle save');
 const next=(await stored()).properties[0].facts.assessment;assert.equal(next.checks.collection.status,'unknown');assert.equal(next.checks.condition.status,'unknown');
 await open('management');await open('documents');await open('amenities');
 assert.equal(await b.evaluate('document.querySelectorAll("[data-assessment-section=management] select").length'),16);
 assert.equal(await b.evaluate('document.querySelectorAll("[data-assessment-section=documents] select").length'),14);
 assert.equal(await b.evaluate('document.querySelectorAll("[data-assessment-section=amenities] select").length'),26);
 for(const [id,label]of a.costDrivers)await change(label,'no');
 assert.equal(await b.evaluate('document.querySelectorAll("[data-assessment-section=management] input[type=checkbox]").length'),0);
 assert.ok(await b.evaluate('document.body.innerText.includes("全設備の「なし」を確認済み")'));
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await shot('all-sections',width);}
 assert.equal(await b.evaluate('[...document.querySelectorAll("button")].some(e=>e.textContent==="物件評価を保存")'),false);
 console.log('PASS normal 1440/480: initial folds, read-only viewing, real results/dialog/Esc, basis clearing/autosave, missing/zero/errors/outside, real first/second import, multiline reload, lifecycle reset, other-property isolation, catalogs and conditional budgets.');
}finally{b.close();}
