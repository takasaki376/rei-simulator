import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

// Screen 51 (reference price applied) is retired: the old URL redirects to
// screen 01, where the applied state is shown in the design preview.
// Normal mode never linked to 51; reference-price display on 01/12/28 and
// the disabled apply buttons must stay unchanged.
const modules=createTypeScriptModules();
const {normalizePortfolio}=await modules.load('portfolio');
const {defaultProfile,defaultProjection}=await modules.load('calculator');
const portfolio=normalizePortfolio(undefined,undefined,2026,defaultProjection);
const original=JSON.stringify(portfolio);
const records=[];
const b=await startBrowserCheck();
try{
  await b.cdp('Page.enable');
  await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('sale51-fixture')){localStorage.clear();localStorage.setItem('rei-portfolio-v2',${JSON.stringify(original)});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(defaultProjection))});sessionStorage.setItem('sale51-fixture','yes');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
  const go=async route=>{
    await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});
    await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration '+route);
    if(!route.includes('preview=design'))await b.wait(`!!document.querySelector('[data-connected-page]')`,'normal '+route);
  };
  for(const query of ['','?preview=design']){
    const response=await fetch(`http://127.0.0.1:${b.port}/v2/sale-applied${query}`,{redirect:'manual'});
    assert.equal(response.status,307,'status '+query);
    assert.equal(response.headers.get('location'),'/v2'+query,'location '+query);
    await go('/v2/sale-applied'+query);
    await b.wait(`location.pathname==='/v2'`,'redirect '+query);
    assert.equal(await b.evaluate('location.search'),query);
    assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/sale-applied"]').length`),0,'no link back to retired 51 '+query);
    records.push({name:'redirect'+(query?'-preview':'-normal'),status:307,location:'/v2'+query});
  }
  // Normal mode: reference-price display and disabled apply buttons unchanged.
  await go('/v2');
  assert.ok(await b.evaluate(`document.body.innerText.includes('地域モデルの参考価格')`),'01 reference card');
  assert.equal(await b.evaluate(`Array.from(document.querySelectorAll('button')).find(x=>x.textContent.includes('この価格を想定売却価格へ反映'))?.disabled`),true,'01 apply disabled');
  await go('/v2/sale-reference');
  assert.equal(await b.evaluate(`Array.from(document.querySelectorAll('button')).find(x=>x.textContent.includes('この価格を想定売却価格へ反映'))?.disabled`),true,'12 apply disabled');
  await go('/v2/sale-basis');
  assert.ok(await b.evaluate(`!!document.querySelector('a[href="/v2/sale-reference/confirm"]')`),'28 confirm link kept');
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),original,'viewing does not rewrite saved data');
  fs.mkdirSync('tmp/sale51-deletion',{recursive:true});
  for(const width of [1440,480]){
    await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    for(const route of ['/v2','/v2/sale-reference','/v2/sale-basis']){
      await go(route);
      assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/sale-applied"]').length`),0,'no retired link '+route+' '+width);
      assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+route+' '+width);
    }
    await go('/v2');
    const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(`tmp/sale51-deletion/results-${width}.png`,Buffer.from(shot.data,'base64'));
    records.push({name:'initial',width,file:`tmp/sale51-deletion/results-${width}.png`});
  }
  // Design preview: 50 confirmation lands on 01 preview with applied state,
  // and undo returns to the original sample values without leaving 01.
  await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await go('/v2/sale-reference/confirm?preview=design');
  await b.wait(`!!document.querySelector('.v2-sale-confirm')`,'confirm dialog');
  await b.evaluate(`document.querySelector('.v2-sale-confirm button.primary').click()`);
  await b.wait(`location.pathname==='/v2'&&location.search==='?preview=design'&&!!document.querySelector('.v2-scenario')`,'applied state on 01 preview');
  assert.ok(await b.evaluate(`document.querySelector('.v2-sale-cards').textContent.includes('510万円')&&document.querySelector('.v2-yields').textContent.includes('37.7%')`),'applied sample values');
  assert.ok(await b.evaluate(`document.body.innerText.includes('参考価格2,280万円を反映しました')`),'applied note');
  await b.evaluate(`Array.from(document.querySelectorAll('button')).find(x=>x.textContent==='反映を取り消す').click()`);
  await b.wait(`location.pathname==='/v2'&&document.querySelector('.v2-sale-cards').textContent.includes('580万円')`,'undo state');
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),original,'preview does not rewrite saved data');
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  fs.writeFileSync('tmp/sale51-deletion/verification.json',JSON.stringify({records},null,2)+'\n');
  console.log('PASS retired 51: 307 redirect to 01 (normal/preview, query preserved), 01/12 apply buttons disabled, 28 confirm link kept, 50 preview confirmation lands on 01 preview applied state with undo, no links to /v2/sale-applied, 1440/480 no overflow, saved data unchanged.');
}finally{b.close();}
