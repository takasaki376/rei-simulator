import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-17-live-states.mjs','utf8').replaceAll('fixture17','fixture18').replaceAll('audit-timeline-fixtures','audit-annual-fixtures').replaceAll('audit17','audit18').replaceAll('[data-timeline-connected]','[data-annual18]').replaceAll('/v2/timeline','/v2/annual');
fs.writeFileSync('scripts/audit-18-live-states.mjs',code);
