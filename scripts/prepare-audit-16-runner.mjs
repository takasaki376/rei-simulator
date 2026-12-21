import fs from 'node:fs';
let code=fs.readFileSync('scripts/old/finance13/audit-13-live-states.mjs','utf8').replaceAll('audit13','audit16').replaceAll('[data-finance13]','[data-maintenance-connected]').replaceAll('/v2/financing','/v2/maintenance');
const start=code.indexOf('function fixture(name)'),end=code.indexOf('let b=await');
code=code.slice(0,start)+"function fixture(name){return fixture16(name,c,p,m);}\n"+code.slice(end);code="import {fixture16} from './lib/audit-maintenance-fixtures.mjs';\n"+code;
code=code.replace("if(a.kind==='type')",`if(a.kind==='calendarField'){result=await b.evaluate(\`(()=>{const e=document.querySelector('input[aria-label="\${a.label}"]');if(!e)return {missing:true};e.scrollIntoView({block:'center'});e.focus();const r=e.getBoundingClientRect();return {x:r.right-15,y:r.y+r.height/2}})()\`);if(!result.missing){for(const type of ['mousePressed','mouseReleased'])await b.cdp('Input.dispatchMouseEvent',{type,x:result.x,y:result.y,button:'left',clickCount:1});}}else if(a.kind==='type')`);
fs.writeFileSync('scripts/audit-16-live-states.mjs',code);
