import fs from 'node:fs';
let code=fs.readFileSync('scripts/audit-21-live-states.mjs','utf8').replaceAll('audit21','audit22').replaceAll('[data-financial-kind=pl]','[data-financial-kind=cf]').replaceAll('/v2/pl','/v2/cf');
fs.writeFileSync('scripts/audit-22-live-states.mjs',code);
