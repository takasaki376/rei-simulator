import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-17-live-states.mjs','utf8').replaceAll('fixture17','fixture20').replaceAll('audit-timeline-fixtures','audit-bs-fixtures').replaceAll('audit17','audit20').replaceAll('[data-timeline-connected]','[data-bs20]').replaceAll('/v2/timeline','/v2/bs');
fs.writeFileSync('scripts/audit-20-live-states.mjs',code);
