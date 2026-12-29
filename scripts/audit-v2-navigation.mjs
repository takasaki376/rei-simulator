import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';

const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8').replace(/^\uFEFF/,''));
const routes=fs.readdirSync('src/app/v2',{recursive:true}).filter(f=>path.basename(f)==='page.tsx')
  .map(f=>'/v2'+('/'+f.replaceAll('\\','/')).replace(/\/page\.tsx$/,'')).sort();
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
const audit={date,scope:'v2 design preview; browser anchor/button inventory at 1440px',mode:'design',width:1440,pages:[],edges:[],missing:[],unreachable:[],notes:[
  'All current App Router v2 entries are included. Preview is explicitly selected with ?preview=design.',
  'Anchor links and visible button labels are browser observations. onClick destinations are not inferred from labels or historical handlers, and are not included in the reachability graph.',
  'Redirect entries have no independent page content. httpStatus is the initial response; finalRoute and redirectTo identify the destination.',
  'This inventory does not certify SVG layout matching, normal-mode data connections, or every link click. Normal financing regression: scripts/check-v2-financing-redirect.mjs. Retired renewal-costs regression: scripts/check-v2-30-redirect.mjs. Retired sale-applied regression: scripts/check-v2-51-deletion.mjs.',
]};
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
const origin=`http://127.0.0.1:${port}`;
try{
  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  for(const route of routes){
    const source=manifest.screens.find(s=>s.route===route)?.archive??null;
    const requestedUrl=route+'?preview=design';
    const response=await fetch(origin+requestedUrl,{redirect:'manual'});
    const redirect=response.headers.get('location');
    const finalRoute=redirect?new URL(redirect,origin).pathname:route;
    assert.ok(response.ok||[301,302,303,307,308].includes(response.status),route+' HTTP '+response.status);
    await cdp('Page.navigate',{url:origin+requestedUrl});
    await wait(`location.pathname===${JSON.stringify(finalRoute)}&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'ready '+route);
    await wait(`!document.querySelector('[data-connected-page]')`,'design mode '+route);
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    if(redirect){
      audit.pages.push({route,source,requestedUrl,httpStatus:response.status,finalRoute,redirectTo:redirect,title:null,links:[],buttons:[]});
      audit.edges.push({from:route,to:finalRoute,label:'Redirect',kind:'redirect',href:redirect});
      continue;
    }
    const page=await evaluate(`(()=>{const visible=e=>!e.closest('[inert]')&&!!e.getClientRects().length;return {title:document.querySelector('h1')?.textContent??null,links:Array.from(document.querySelectorAll('.rei-v2 a[href]')).filter(visible).map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),kind:a.closest('.v2-header')?'header':a.closest('.v2-sidebar')?'sidebar':'content'})),buttons:Array.from(document.querySelectorAll('.rei-v2 button')).filter(visible).map(b=>({text:b.textContent.trim(),disabled:b.disabled}))};})()`);
    audit.pages.push({route,source,requestedUrl,httpStatus:response.status,finalRoute,...page});
    for(const link of page.links){const url=new URL(link.href,origin+route);if(url.origin!==origin)continue;audit.edges.push({from:route,to:url.pathname,label:link.text,kind:link.kind,href:link.href});}
  }
  audit.edges=[...new Map(audit.edges.map(e=>[[e.from,e.to,e.label,e.kind,e.href].join('|'),e])).values()];
  const known=new Set([...routes,'/']);
  audit.missing=audit.edges.filter(e=>!known.has(e.to));
  const reachable=new Set(['/v2']);let size=0;
  while(size!==reachable.size){size=reachable.size;for(const edge of audit.edges)if(reachable.has(edge.from)&&known.has(edge.to))reachable.add(edge.to);}
  audit.unreachable=routes.filter(route=>!reachable.has(route));
  assert.deepEqual(audit.missing,[],'Internal anchor/redirect targets must exist');
  assert.ok(!audit.edges.some(e=>e.kind!=='redirect'&&['/v2/financing','/v2/renewal-costs','/v2/sale-applied'].some(r=>e.from===r||e.to===r)),'Retired screens must not have content links');
  for(const route of ['/v2/pl','/v2/cf'])assert.ok(audit.pages.find(p=>p.route===route).links.some(l=>l.text==='融資条件・自己負担を確認'&&l.href==='/v2/finance-conditions'),route);
  assert.ok(!audit.pages.find(p=>p.route==='/v2/maintenance').links.some(l=>l.text==='融資・運用の詳細へ戻る'));
  for(const [route,destination] of [['/v2/financing','/v2/finance-conditions'],['/v2/renewal-costs','/v2/conditions'],['/v2/sale-applied','/v2']]){
    const retired=audit.pages.find(p=>p.route===route);
    assert.equal(retired.httpStatus,307,route);assert.equal(retired.finalRoute,destination,route);assert.equal(retired.links.length,0,route);
  }
  fs.writeFileSync('doc/v2-navigation-evidence.json',JSON.stringify(audit,null,2)+'\n');
  const csvCell=value=>'"'+String(value??'').replaceAll('"','""')+'"';
  const csv=[['遷移元','遷移先','入口の表示','種別','hrefまたは実装'],...audit.edges.map(e=>[e.from,e.to,e.label,e.kind,e.href??e.source])]
    .map(row=>row.map(csvCell).join(',')).join('\n')+'\n';
  fs.writeFileSync('doc/v2-navigation-links.csv',csv);
  console.log(JSON.stringify({pages:audit.pages.length,edges:audit.edges.length,redirects:audit.pages.filter(p=>p.redirectTo).length,missing:audit.missing,unreachable:audit.unreachable}));
}finally{close();}
