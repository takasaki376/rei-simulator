import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

const modules=createTypeScriptModules();
const {normalizePortfolio}=await modules.load('portfolio');
const {defaultProfile,defaultProjection}=await modules.load('calculator');
const {newManagementCompany}=await modules.load('management');
const portfolio=normalizePortfolio(undefined,undefined,2026,defaultProjection);
const company=newManagementCompany('redirect-company','転送確認会社');
company.finance={...portfolio.finance,rate:1.23};
portfolio.managementCompanies=[company];
portfolio.properties[0].managementCompanyId=company.id;
const original=JSON.stringify(portfolio);
const b=await startBrowserCheck();
try{
  await b.cdp('Page.enable');
  await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.getItem('redirect-fixture')){localStorage.clear();localStorage.setItem('rei-portfolio-v2',${JSON.stringify(original)});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(defaultProjection))});sessionStorage.setItem('redirect-fixture','yes');}window.__errors=[];addEventListener('error',e=>__errors.push(e.message));`});
  const go=async route=>{
    await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${route}`});
    await b.wait(`document.querySelector('.rei-v2')?.dataset.ready==='true'`,'hydration '+route);
    if(!route.includes('preview=design'))await b.wait(`!!document.querySelector('[data-connected-page]')`,'normal '+route);
  };
  for(const query of ['', '?preview=design']){
    const response=await fetch(`http://127.0.0.1:${b.port}/v2/financing${query}`,{redirect:'manual'});
    assert.equal(response.status,307);
    assert.equal(response.headers.get('location'),'/v2/finance-conditions'+query);
    await go('/v2/financing'+query);
    await b.wait(`location.pathname==='/v2/finance-conditions'`,'redirect');
    assert.equal(await b.evaluate('location.search'),query);
    assert.equal(await b.evaluate(`document.querySelectorAll('[data-finance13]').length`),0);
    if(!query)assert.ok(await b.evaluate(`document.querySelector('input[aria-label="金利"]')?.value==='1.23'`));
    assert.equal(await b.evaluate(`localStorage.getItem('rei-portfolio-v2')`),original);
  }
  fs.mkdirSync('tmp/financing-redirect',{recursive:true});
  for(const width of [1440,480]){
    await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    for(const query of ['', '?preview=design']){
      for(const route of ['/v2/bs','/v2/pl','/v2/cf']){
        await go(route+query);
        const selector=`[...document.querySelectorAll('a')].find(e=>e.textContent.includes('融資条件・自己負担を確認'))`;
        // The dedicated BS screen has no financing link; preserve that layout.
        if(route==='/v2/bs'){
          assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/financing"]').length`),0);
          continue;
        }
        await b.wait(`!!${selector}`,'finance link '+route+query);
        assert.equal(await b.evaluate(`${selector}?.getAttribute('href')`),'/v2/finance-conditions',route+query);
        await b.evaluate(`${selector}.click()`);
        await b.wait(`location.pathname==='/v2/finance-conditions'`,'finance link');
      }
      await go('/v2/maintenance'+query);
      assert.equal(await b.evaluate(`document.querySelectorAll('a[href="/v2/financing"]').length`),0);
      assert.ok(await b.evaluate(`!!document.querySelector('a[href="/v2/finance-conditions"]')`));
    }
    await go('/v2/finance-conditions');
    assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'overflow '+width);
    if(width===480)assert.ok(await b.evaluate(`getComputedStyle(document.querySelector('#v2-menu-toggle')).display!=='none'`));
    const shot=await b.cdp('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(`tmp/financing-redirect/${width}.png`,Buffer.from(shot.data,'base64'));
  }
  await b.evaluate(`(()=>{const e=document.querySelector('input[aria-label="金利"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'1.37');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).managementCompanies[0].finance.rate===1.37`,'company autosave');
  const expected=JSON.parse(original);expected.managementCompanies[0].finance.rate=1.37;
  assert.deepEqual(await b.evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`),expected);
  await go('/v2/financing');
  assert.equal(await b.evaluate(`document.querySelector('input[aria-label="金利"]').value`),'1.37');
  // This regression previously lived in the mixed screen 13 check.
  await go('/v2/compare/settings');
  await b.wait(`!!document.querySelector('[data-property-search]')`,'37');
  assert.equal(await b.evaluate(`document.querySelectorAll('[data-property-search] table').length`),0);
  assert.deepEqual(await b.evaluate('window.__errors'),[]);
  console.log('PASS redirects (normal/preview), BS/PL/CF and maintenance links (normal/preview, 1440/480), 15 display/company autosave/reload/data preservation, 37 no table.');
}finally{b.close();}
