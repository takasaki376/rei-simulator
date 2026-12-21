import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-17-live-states.mjs','utf8').replaceAll('fixture17','fixture21').replaceAll('audit-timeline-fixtures','audit-pl-fixtures').replaceAll('audit17','audit21').replaceAll('[data-timeline-connected]',"[data-financial-kind=pl]").replaceAll('/v2/timeline','/v2/pl');
fs.writeFileSync('scripts/audit-21-live-states.mjs',code);
