import fs from 'node:fs';
import {startBrowserCheck} from './lib/browser-check.mjs';

const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8').replace(/^\uFEFF/,''));
const routes=manifest.screens.map(s=>s.route);
const audit={date:'2026-11-26',scope:'v2 design preview',pages:[],edges:[],missing:[],unreachable:[],notes:[]};
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');
 await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 for(const screen of manifest.screens){
  await cdp('Page.navigate',{url:`http://127.0.0.1:${port}${screen.route}`});
  await wait(`location.pathname===${JSON.stringify(screen.route)}&&document.querySelector('.rei-v2')?.dataset.ready==='true'`,'ready '+screen.route);
  const page=await evaluate(`(()=>{const visible=e=>!e.closest('[inert]')&&!!e.getClientRects().length;return {title:document.querySelector('h1')?.textContent,links:Array.from(document.querySelectorAll('.rei-v2 a[href]')).filter(visible).map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),kind:a.closest('.v2-header')?'header':a.closest('.v2-sidebar')?'sidebar':'content'})),buttons:Array.from(document.querySelectorAll('.rei-v2 button')).filter(visible).map(b=>({text:b.textContent.trim(),disabled:b.disabled}))};})()`);
  const httpStatus=await evaluate('fetch(location.href).then(r=>r.status)');
  audit.pages.push({route:screen.route,source:screen.archive,httpStatus,...page});
  for(const link of page.links){const url=new URL(link.href,`http://127.0.0.1:${port}${screen.route}`);if(url.origin!==`http://127.0.0.1:${port}`)continue;audit.edges.push({from:screen.route,to:url.pathname,label:link.text,kind:link.kind,href:link.href});}
 }
 // onClick-driven route changes are not anchors. Confirmed against these source handlers.
 const add=(from,to,label,source)=>audit.edges.push({from,to,label,kind:'handler',source});
 for(const from of ['/v2','/v2/sale-applied'])add(from,'/v2/nisa','NISAと比較','src/v2/common/preview/ResultsPage.tsx');
 add('/v2','/v2/sale-reference/confirm','この価格を想定売却価格へ反映（未反映時）','src/v2/common/preview/ResultsPage.tsx');
 add('/v2/sale-applied','/v2','反映を取り消す','src/v2/common/preview/ResultsPage.tsx');
 add('/v2/sale-reference','/v2/sale-reference/confirm','この価格を想定売却価格へ反映','src/v2/screens/12-sale-reference/SaleReferencePage.tsx');
 add('/v2/sale-reference/confirm','/v2/sale-reference','キャンセル / Escape','src/v2/screens/50-sale-confirmation/SaleConfirmation.tsx');
 add('/v2/sale-reference/confirm','/v2/sale-applied','反映して再計算（表示のみ）','src/v2/screens/50-sale-confirmation/SaleConfirmation.tsx');
 add('/v2/compare','/v2/compare/cashflow','収支・売却','src/v2/screens/03-property-comparison/ComparePage.tsx');add('/v2/compare','/v2/compare/financing','融資・評価','src/v2/screens/03-property-comparison/ComparePage.tsx');
 add('/v2/purchase-plan','/v2/purchase-plan/repayment-comparison','繰上返済なしと比較','src/v2/screens/04-purchase-plan/PurchasePlanPage.tsx');
 const known=new Set([...routes,'/']);audit.missing=audit.edges.filter(e=>!known.has(e.to));
 const reachable=new Set(['/v2']);let size=0;while(size!==reachable.size){size=reachable.size;for(const e of audit.edges)if(reachable.has(e.from)&&known.has(e.to))reachable.add(e.to);}
 audit.unreachable=routes.filter(r=>!reachable.has(r));
 const unique=[...new Map(audit.edges.map(e=>[[e.from,e.to,e.label,e.kind].join('|'),e])).values()];audit.edges=unique;
 fs.mkdirSync('doc',{recursive:true});fs.writeFileSync('doc/v2-navigation-evidence.json',JSON.stringify(audit,null,2)+'\n');
 console.log(JSON.stringify({pages:audit.pages.length,edges:audit.edges.length,missing:audit.missing,unreachable:audit.unreachable}));
}finally{close();}
