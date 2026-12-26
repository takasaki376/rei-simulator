import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
const m=createTypeScriptModules(),c=await m.load('calculator'),p=await m.load('portfolio');
const portfolio=p.normalizePortfolio(null,c.defaultProperty,2026,c.defaultProjection),profile=c.normalizeProfile({...c.defaultProfile,saved:true,salary:1000,birthYear:1982,sideRevenue:176,sideCosts:7,withheld:751500,deductionItems:{...c.normalizeProfile(c.defaultProfile).deductionItems,social:{income:1600000,resident:1600000},life:{income:40000,resident:28000}}});
portfolio.nisaReturn=4.5;portfolio.inflation={managementInflation:2,reserveInflation:3,inflationPeriods:[{startYear:2026,endYear:null,managementEveryYears:1,managementRate:2,reserveEveryYears:2,reserveRate:3}]};
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.settings33Seed){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(profile))});sessionStorage.settings33Seed='1';}`});
 const go=async()=>{await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/settings`});await b.wait(`!!document.querySelector('[data-connected-page] input[data-saved-path="profile.salary"]')`,'settings');};
 const value=label=>b.evaluate(`[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)})?.value`);
 const fill=(label,value)=>b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)throw Error('Missing field '+${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await go();assert.equal(await value('給与年収（額面）'),'1,000');assert.equal(await value('源泉徴収税額（所得税）'),'751,500');assert.equal(await value('生命保険料控除（住民税）'),'28,000');
 for(const [label,v] of [['給与年収（額面）','1100'],['生まれ年','1983'],['副業の年間売上','180'],['副業の年間経費','8'],['源泉徴収税額（所得税）','752000'],['社会保険料控除（所得税）','1675621'],['生命保険料控除（所得税）','60000'],['生命保険料控除（住民税）','30000'],['費用期間1 修繕積立金の上昇率','7.5'],['NISAの想定利回り','5.25']])await fill(label,v);
 await b.wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).nisaReturn===5.25&&JSON.parse(localStorage.getItem('rei-profile-v1')).salary===1100`,'shared save');
 const stored=await b.evaluate(`({portfolio:JSON.parse(localStorage.getItem('rei-portfolio-v2')),profile:JSON.parse(localStorage.getItem('rei-profile-v1'))})`);
 assert.equal(stored.profile.birthYear,1983);assert.equal(stored.profile.sideRevenue,180);assert.equal(stored.profile.sideCosts,8);assert.equal(stored.profile.withheld,752000);assert.equal(stored.profile.deductionItems.social.resident,1675621);assert.equal(stored.profile.deductionItems.life.income,60000);assert.equal(stored.profile.deductionItems.life.resident,30000);
 assert.deepEqual(stored.portfolio.properties,JSON.parse(JSON.stringify(portfolio.properties)));assert.deepEqual(stored.portfolio.finance,JSON.parse(JSON.stringify(portfolio.finance)));
 const settings=p.propertyForecasts(stored.portfolio,stored.portfolio.properties[0],c.defaultProjection);for(const key of ['optimistic','pessimistic']){assert.equal(settings[key].nisaReturn,5.25);assert.equal(settings[key].inflationPeriods[0].reserveRate,7.5);}
 await go();assert.equal(await value('給与年収（額面）'),'1,100');assert.equal(await value('費用期間1 修繕積立金の上昇率'),'7.5');assert.equal(await value('NISAの想定利回り'),'5.25');assert.equal(await value('生命保険料控除（住民税）'),'30,000');
 for(const width of [1440,480]){await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});assert.ok(await b.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));}
 console.log('PASS 33: saved income/tax/age/deductions, shared vs separate deductions, inflation periods/NISA, reload, unchanged property/finance, common settings supplied to both forecasts, 1440/480');
}finally{b.close();}
