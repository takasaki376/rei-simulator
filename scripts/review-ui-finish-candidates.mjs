import fs from 'node:fs';import sharp from 'sharp';
import {startBrowserCheck} from './lib/browser-check.mjs';import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const folder='tmp/finish-review';fs.mkdirSync(folder,{recursive:true});
const receipt=JSON.parse(fs.readFileSync('doc/latest-ui-receipt.json','utf8'));
const candidates=receipt.groups.filter(g=>g.route).map(g=>({...g,file:g.primary}));
const modules=createTypeScriptModules(),c=await modules.load('calculator'),p=await modules.load('portfolio'),management=await modules.load('management');
const settings={...c.defaultProjection,startYear:2026,horizon:10,saleAfterMonths:120};
const facts={...c.defaultProperty,name:'中野レジデンス',rent:100000,area:25.2,constructionYear:2008,constructionMonth:3,costs:{management:6000,reserve:7500,other:0,tax:2000,insurance:1000}};
const portfolio=p.normalizePortfolio(null,facts,2026,settings),company={...management.newManagementCompany('review-company','青葉プロパティ')};
portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;
portfolio.properties[0].forecasts={optimistic:settings,pessimistic:settings};portfolio.properties[0].selectedForecast='optimistic';
const plan={forecast:'optimistic',items:[{propertyId:portfolio.selectedId,year:2026,month:1,initialCash:null}]};portfolio.purchasePlans=[{id:'review-plan',name:'比較用の購入計画',plan}];portfolio.selectedPurchasePlanId='review-plan';portfolio.purchasePlan=plan;
const b=await startBrowserCheck(),observations=[];
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'&&!sessionStorage.getItem('finish-review-seeded')){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});sessionStorage.setItem('finish-review-seeded','1');}`});
 for(const [i,g]of candidates.entries()){
  const tag=g.number.replace(/[^\d]/g,'')+(g.route.endsWith('purchase-conditions')?'-purchase':'');
  await b.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}${g.route}`});
  await b.wait(`location.pathname===${JSON.stringify(g.route)}&&!!document.querySelector('[data-connected-page] h1')`,'route '+g.route);await b.evaluate('document.fonts.ready');
  const layout=await b.cdp('Page.getLayoutMetrics'),body=await b.evaluate('document.querySelector("[data-connected-page]").innerText');
  const height=Math.min(24000,Math.ceil(layout.cssContentSize.height));
  fs.writeFileSync(`${folder}/react-${tag}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1440,height,scale:1}})).data,'base64'));
  await sharp(fs.readFileSync(g.file),{limitInputPixels:false}).resize({width:720}).png().toFile(`${folder}/svg-${tag}.png`);
  observations.push({...g,tag,height,body,react:`${folder}/react-${tag}.png`,reference:`${folder}/svg-${tag}.png`,result:'pending-visual-review'});
  console.log('Captured',g.number,g.route);
 }
 // Compare the actual component, with isolated fixture data, not design preview mode.
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2`});await b.wait('!!document.querySelector("[data-monthly-available]")','01');
 await b.evaluate('document.querySelector("[aria-label=物件を切り替え]").click()');await b.wait('!!document.querySelector("dialog[open]")','dialog');
 for(const width of [1440,480]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
  fs.writeFileSync(`${folder}/dialog-${width}.png`,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
 }
}finally{b.close();}
fs.writeFileSync(`${folder}/observations.json`,JSON.stringify({date:'2026-12-05',method:'Isolated normal-mode seeded browser; full desktop capture and SVG raster; no app edits.',observations},null,2)+'\n');
for(let start=0;start<observations.length;start+=4){const list=observations.slice(start,start+4),tiles=[];
 for(const [j,g]of list.entries())for(const [k,source]of [g.reference,g.react].entries()){
  const resized=await sharp(source).resize({width:600}).png().toBuffer(),size=await sharp(resized).metadata();
  const img=await sharp(resized).extract({left:0,top:0,width:600,height:Math.min(520,size.height)}).extend({bottom:Math.max(0,520-size.height),background:'#fff'}).png().toBuffer();
  tiles.push({input:img,left:k*600,top:j*550+30});
  const text=`${g.number} ${k?'React':'SVG'} ${g.route}`.replaceAll('&','&amp;');tiles.push({input:Buffer.from(`<svg width="600" height="30"><rect width="600" height="30" fill="#eee"/><text x="8" y="20" font-size="16">${text}</text></svg>`),left:k*600,top:j*550});
 }
 await sharp({create:{width:1200,height:list.length*550,channels:3,background:'#fff'}}).composite(tiles).png().toFile(`${folder}/pairs-${start/4}.png`);
}
fs.writeFileSync(`${folder}/observations.json`,JSON.stringify({date:'2026-12-05',method:'Isolated normal-mode seeded browser; full desktop capture and SVG raster; no app edits.',observations},null,2)+'\n');
console.log('Captured',observations.length,'route references.');
