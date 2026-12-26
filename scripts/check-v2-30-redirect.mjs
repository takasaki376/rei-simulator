import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

// Screen 30 (renewal costs) is retired: the old URL redirects to screen 02,
// where the renewal-fee card (mode / amount / interval) remains editable.
const modules=createTypeScriptModules();
const {normalizePortfolio}=await modules.load('portfolio');
const {defaultProfile,defaultProjection}=await modules.load('calculator');
const portfolio=normalizePortfolio(undefined,undefined,2026,defaultProjection);
portfolio.properties[0].facts={...portfolio.properties[0].facts,renewalTerms:{mode:'months',amount:1.1,intervalMonths:18}};
const original=JSON.stringify(portfolio);
const records=[];
const b=await startBrowserCheck();
try{
  await b.cdp('Page.enable');
  await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('renewal30-fixture')){localStorage.clear();localStorage.setItem('rei-portfolio-v2',${JSON.stringify(original)});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(defaultProjection))});sessionStorage.setItem('renewal30-fixture','yes');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
  const go=async route=>{
    await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});
    await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration '+route);
    if(!route.includes('preview=design'))await b.wait(`!!document.querySelector('[data-connected-page]')`,'normal '+route);
  };
  const value=label=>b.evaluate(`document.querySelector('[aria-label=${JSON.stringify(label)}]')?.value`);
  const change=async(label,v)=>{await b.evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');if(!e)throw Error('Missing '+${JSON.stringify(label)});if(e.tagName==='SELECT'){e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('change',{bubbles:true}));}else{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);};
  for(const query of ['','?preview=design']){
    const response=await fetch(`http://127.0.0.1:${b.port}/v2/renewal-costs${query}`,{redirect:'manual'});
    assert.equal(response.status,307,'status '+query);
    assert.equal(response.headers.get('location'),'/v2/conditions'+query,'location '+query);
    await go('/v2/renewal-costs'+query);
    await b.wait(`location.pathname==='/v2/conditions'`,'redirect '+query);
    assert.equal(await b.evaluate('location.search'),query);
    assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/renewal-costs"]').length`),0,'no link back to retired 30 '+query);
    records.push({name:'redirect'+(query?'-preview':'-normal'),status:307,location:'/v2/conditions'+query});
  }
  // Renewal-fee input is complete on screen 02 with the saved values.
  await go('/v2/conditions');
  assert.equal(await value('更新料の指定方法'),'months');
  assert.equal(await value('更新料'),'1.1');
  assert.equal(await value('更新間隔'),'18');
  assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),original,'viewing does not rewrite saved data');
  fs.mkdirSync('tmp/renewal30-redirect',{recursive:true});
  for(const width of [1440,480]){
    await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    for(const route of ['/v2/conditions','/v2','/v2/depreciation','/v2/companies/edit']){
      await go(route);
      assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/renewal-costs"]').length`),0,'no retired link '+route+' '+width);
      assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+route+' '+width);
    }
    await go('/v2/conditions');
    await b.evaluate(`[...document.querySelectorAll('details')].find(d=>d.textContent.includes('更新料・募集・退去費用'))?.setAttribute('open','')`);
    const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(`tmp/renewal30-redirect/conditions-${width}.png`,Buffer.from(shot.data,'base64'));
    records.push({name:'initial',width,file:`tmp/renewal30-redirect/conditions-${width}.png`});
  }
  await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  // Mode switch, amount and interval edits autosave on screen 02 and survive reload via the old URL.
  await change('更新料の指定方法','fixed');
  await b.wait(`!!document.querySelector('[aria-label="更新料"]')`,'fixed amount field');
  await change('更新料','50000');
  await change('更新間隔','24');
  await b.wait(`(()=>{const t=JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.renewalTerms;return t.mode==='fixed'&&t.amount===50000&&t.intervalMonths===24;})()`,'autosave renewal terms');
  const expected=JSON.parse(original);expected.properties[0].facts.renewalTerms={mode:'fixed',amount:50000,intervalMonths:24};
  assert.deepEqual(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`),expected,'only renewalTerms changed');
  await go('/v2/renewal-costs');
  assert.equal(await value('更新料の指定方法'),'fixed');
  assert.equal(await value('更新料'),'50000');
  assert.equal(await value('更新間隔'),'24');
  await change('更新料の指定方法','months');
  await change('更新料','1.1');
  await change('更新間隔','18');
  await b.wait(`(()=>{const t=JSON.parse(localStorage.getItem('rei-portfolio-v2')).properties[0].facts.renewalTerms;return t.mode==='months'&&t.amount===1.1&&t.intervalMonths===18;})()`,'restore renewal terms');
  assert.deepEqual(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`),JSON.parse(original),'saved data restored exactly');
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  fs.writeFileSync('tmp/renewal30-redirect/verification.json',JSON.stringify({records},null,2)+'\n');
  console.log('PASS retired 30: 307 redirect to 02 (normal/preview, query preserved), renewal input complete on 02 (mode switch, amount, interval, autosave, reload via old URL), no links to /v2/renewal-costs, 1440/480 no overflow, saved data otherwise unchanged.');
}finally{b.close();}
