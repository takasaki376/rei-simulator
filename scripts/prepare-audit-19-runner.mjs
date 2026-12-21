import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-17-live-states.mjs','utf8').replaceAll('fixture17','fixture19').replaceAll('audit-timeline-fixtures','audit-monthly-fixtures').replaceAll('audit17','audit19').replaceAll('[data-timeline-connected]','[data-monthly19]').replaceAll('/v2/timeline','/v2/monthly');
fs.writeFileSync('scripts/audit-19-live-states.mjs',code);
