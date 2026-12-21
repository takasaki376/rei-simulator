import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {startBrowserCheck} from './lib/browser-check.mjs';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';
import {fixture14} from './lib/audit-assessment-fixtures.mjs';
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),m=await mods.load('management'),a=await mods.load('propertyAssessment');
const folder='tmp/assessment14-svg-review';fs.mkdirSync(folder,{recursive:true});
const pending=fs.readdirSync('ui').filter(n=>n.startsWith('14-')&&n.endsWith('.svg')).map(n=>'ui/'+n);
const files=process.argv.slice(2).length?process.argv.slice(2):pending.length?pending:JSON.parse(fs.readFileSync('docs/svg-finish-moves-14-2026-12-21.json','utf8')).moves.map(x=>x.to);
const b=await startBrowserCheck();let seedId;const records=[];
try{await b.cdp('Page.enable');for(const [i,file]of files.entries()){
 const name=file.split('/').at(-1),width=name.includes('480')?480:1440,{portfolio,settings}=fixture14(name,c,p,m,a);
 if(/所有者負担分|個人修繕計画/.test(name))portfolio.properties[0].facts.assessment.funding.basis='building';
 if(/所有者負担分へ|置き換え後/.test(name))portfolio.properties[0].facts.repairEvents=[{id:'source',name:'個人修繕計画・初回',year:2034,month:7,amount:480000,second:{year:2046,month:7,amount:620000}}];
 if(seedId)await b.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedId});
 seedId=(await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:'){localStorage.setItem('rei-portfolio-v2',${JSON.stringify(JSON.stringify(portfolio))});localStorage.setItem('rei-profile-v1',${JSON.stringify(JSON.stringify(c.defaultProfile))});localStorage.setItem('rei-projection-v1',${JSON.stringify(JSON.stringify(settings))});}`})).identifier;
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
 await b.cdp('Page.navigate',{url:`http://127.0.0.1:${b.port}/v2/assessment`});await b.wait('!!document.querySelector("[data-assessment-section=basic]")','14');await b.evaluate('document.fonts.ready');
 const section=/管理・会計|維持費9/.test(name)?'management':/書類7|災害/.test(name)?'documents':/設備・入居/.test(name)?'amenities':/資金|修繕|新築|工事|残高|所有者|個人|確認チェック|対象外/.test(name)?'repair':'basic';
 const funding=section==='repair'&&!/中古|新築/.test(name);
 await b.evaluate(`(()=>{for(const e of document.querySelectorAll('[data-assessment-section]')){if(e.open!==(e.dataset.assessmentSection===${JSON.stringify(section)}))e.querySelector('summary').click();}})()`);
 if(funding)await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent==='長期資金計画を開く').click()`);
 if(/所有者負担分|個人修繕計画/.test(name))await b.evaluate(`document.querySelector('input[name=assessment-basis][value=property]').click()`);
 if(name.includes('置き換え後'))await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent==='②の個人修繕計画から置き換える').click()`);
 if(name.includes('対象外')){await b.evaluate(`document.querySelector('[data-assessment-section=management]>summary').click()`);for(const [label,value]of [['基準年','1899'],['計画期間','61'],['期首残高・初期基金','1000000000001'],['工事予定1 実施年','2301'],['工事予定1 実施月','13']])await b.evaluate(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);}
 const overflow=await b.evaluate('document.documentElement.scrollWidth>innerWidth+1');if(overflow)throw Error(name+' overflow');
 const stem=String(i+1).padStart(2,'0'),live=`${folder}/${stem}-live.png`,svg=`${folder}/${stem}-svg.png`;
 let {cssContentSize:l}=await b.cdp('Page.getLayoutMetrics');fs.writeFileSync(live,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(l.height),scale:width===1440?.6:1}})).data,'base64'));
 // Render the actual SVG bytes at the same viewport; comparison never uses the design-preview route.
 await b.cdp('Page.navigate',{url:pathToFileURL(file).href});await b.wait('document.documentElement.tagName==="svg"','SVG');
 l=(await b.cdp('Page.getLayoutMetrics')).cssContentSize;fs.writeFileSync(svg,Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(l.height),scale:width===1440?.6:1}})).data,'base64'));
 records.push({file,width,section,funding,live,svg,overflow});console.log(stem,name);
 fs.writeFileSync(folder+'/captures.json',JSON.stringify({date:'2026-12-21',mode:'normal',records},null,2));
 }}finally{b.close();}
