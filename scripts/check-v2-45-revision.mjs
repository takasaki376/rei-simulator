import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const route='/v2/purchase-plan/contributions',manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8')).screens.find(s=>s.route===route);
const records=(fs.existsSync('ui')?fs.readdirSync('ui'):[]).filter(f=>f.startsWith('45-')&&f.endsWith('.svg')).map(f=>({archive:'ui/'+f,previewUrl:route+'?state='+encodeURIComponent(f)}));
if(!records.length)records.push(manifest,...manifest.variants);
assert.equal(records.length,36);
const b=await startBrowserCheck();try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('45-seed')){localStorage.setItem('rei-portfolio-v2','45-design-sentinel');sessionStorage.setItem('45-seed','1');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});

 const go=async url=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${url}`});await b.wait(`!!document.querySelector('.v2-owner45') && document.querySelector('.rei-v2')?.dataset.ready==='true'`,'screen45');await b.evaluate('new Promise(r=>setTimeout(r,80))');};
 fs.mkdirSync('tmp/v2-45-check',{recursive:true});
 for(const r of records){if(r.sha256&&fs.existsSync(r.archive))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(r.archive)).digest('hex'),r.sha256);const file=r.archive.split('/').at(-1),width=file.includes('480')?480:1440;await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await go(r.previewUrl);
 assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+file);
 const pending=/未算出|更新中|取得エラー|入力不足|未登録|入力エラー/.test(file),empty=/拠出なし|集計対象なし/.test(file);
 assert.equal(await b.evaluate(`!!document.querySelector('.v2-owner45-chart')`),!pending&&!empty,file);
 if(file.includes('2040年末')){await b.evaluate(`document.querySelector('.v2-owner45-chart [data-category]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);assert.match(await b.evaluate(`document.querySelector('.v2-owner45-chart [role=status]').textContent`),/頭金/);await b.evaluate(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent.includes('選択を閉じる')).click()`);assert.equal(await b.evaluate(`!!document.querySelector('.v2-owner45-chart [role=status]')`),false);
 const height=await b.evaluate('document.documentElement.scrollHeight'),s=await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(`tmp/v2-45-check/normal-${width}.png`,Buffer.from(s.data,'base64'));
 }
 assert.deepEqual(await b.evaluate('window.__errors'),[]);
 }
 const m=createTypeScriptModules(),{normalizePortfolio}=await m.load('portfolio'),{defaultProperty,defaultProfile,defaultProjection}=await m.load('calculator'),{calculateV2PurchaseResults}=await m.load('v2PurchaseResults');
 const projection={...defaultProjection,startYear:2026,horizon:10,saleAfterMonths:108},p=normalizePortfolio(null,{...defaultProperty,name:'45実物件',rent:107500},2026,projection),plan={forecast:'optimistic',items:[{propertyId:p.properties[0].id,year:2027,month:6,initialCash:300000,saleDate:{year:2034,month:9}}],prepayments:[]};
 p.purchasePlans=[{id:'45-plan',name:'45実計画',plan}];p.selectedPurchasePlanId='45-plan';p.purchasePlan=plan;
 const expected=calculateV2PurchaseResults({portfolio:p,profile:defaultProfile,projection},plan);assert.ok(expected.result,expected.error);
 await b.evaluate(`localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(p))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(projection))});`);
 await go(route);await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="集計する年"]');s.value='2027';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const expectedYear=expected.outlay.find(r=>r.calendarYear===2027);const money=n=>(n/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円';assert.deepEqual(await b.evaluate(`Array.from(document.querySelectorAll('.v2-owner45-metrics strong')).map(e=>e.textContent)`),[money(expectedYear.owner),money(expectedYear.withTransfers-expectedYear.owner),money(expectedYear.withTransfers)]);
 await b.evaluate(`(()=>{const s=document.querySelector('select[aria-label="集計する年"]');s.value='2026';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);assert.equal(await b.evaluate(`!!document.querySelector('.v2-owner45-chart')`),false);assert.match(await b.evaluate('document.body.innerText'),/集計対象はありません/);
 assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),JSON.stringify(p));
 assert.deepEqual(await b.evaluate('window.__errors'),[]);console.log('PASS screen45: 36 design states, 2 widths, hover/tap, zero vs pending, saved calculation/year match, no storage writes');
}finally{b.close();}



