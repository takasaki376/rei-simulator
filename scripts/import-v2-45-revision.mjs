import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const files=fs.readdirSync('ui').filter(f=>f.startsWith('45-')&&f.endsWith('.svg'));
if(!files.length)throw Error('No incoming screen 45 SVGs');
const manifestPath='docs/v2-design-sources.json',manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const screen=manifest.screens.find(s=>s.route==='/v2/purchase-plan/contributions');
const main='45-2040年末・費目別内訳-1440.svg';
if(!files.includes(main))throw Error('Missing main design');
const records=files.map(file=>({source:'ui/'+file,archive:'ui/finish/'+file,sha256:crypto.createHash('sha256').update(fs.readFileSync('ui/'+file)).digest('hex'),route:screen.route,status:'implemented-and-reviewed',previewUrl:screen.route+'?state='+encodeURIComponent(file)}));
// Check every absolute destination before moving; archive collisions require review.
const root=path.resolve('ui/finish');
for(const r of records){const dest=path.resolve(r.archive);if(!dest.startsWith(root+path.sep)||fs.existsSync(dest))throw Error('Unsafe/existing archive '+dest);}
screen.previousVersions??=[];
screen.previousVersions.push({archive:screen.archive,sha256:screen.sha256,status:'superseded',variants:screen.variants??[]});
Object.assign(screen,records.find(r=>r.source==='ui/'+main));
screen.variants=records.filter(r=>r.source!=='ui/'+main);
for(const r of records)fs.renameSync(r.source,r.archive);
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log(`Archived ${files.length} screen 45 SVGs; retained previous versions.`);


