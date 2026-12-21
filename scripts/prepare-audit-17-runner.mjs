import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-16-live-states.mjs','utf8').replaceAll('fixture16','fixture17').replaceAll('audit-maintenance-fixtures','audit-timeline-fixtures').replaceAll('audit16','audit17').replaceAll('[data-maintenance-connected]','[data-timeline-connected]').replaceAll('/v2/maintenance','/v2/timeline');
code=code.replace("if(a.kind==='calendarField')","if(a.kind==='eval'){result=await b.evaluate(a.code);await b.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');}else if(a.kind==='calendarField')");
fs.writeFileSync('scripts/audit-17-live-states.mjs',code);
