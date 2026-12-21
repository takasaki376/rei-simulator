import fs from 'node:fs';
let code=fs.readFileSync('scripts/old/finance13/audit-13-live-states.mjs','utf8').replaceAll('audit13','audit14').replaceAll('[data-finance13]','.v2-assessment-page').replaceAll('/v2/financing','/v2/assessment');
const start=code.indexOf('function fixture(name)'),end=code.indexOf('let b=await');
code=code.slice(0,start)+"const a=await mods.load('propertyAssessment');\nfunction fixture(name){return fixture14(name,c,p,m,a);}\n"+code.slice(end);
code="import {fixture14} from './lib/audit-assessment-fixtures.mjs';\n"+code;
code=code.replace("if(records.some(r=>r.file===e.file&&r.status==='captured'))continue;", "if(records.some(r=>r.file===e.file&&r.status==='captured')&&!(process.argv.includes('--refresh-normal-480')&&e.file.endsWith('14-通常-480.svg')))continue;");
code=code.replace("if(a.kind==='type')",`if(a.kind==='openSections')result=await b.evaluate(\`(()=>{const titles=\${JSON.stringify(a.titles)};return [...document.querySelectorAll('.v2-assessment-page > details')].map(e=>{e.open=titles.includes(e.querySelector('summary').textContent);return {title:e.querySelector('summary').textContent,open:e.open}})})()\`);else if(a.kind==='type')`);
fs.writeFileSync('scripts/audit-14-live-states.mjs',code);
