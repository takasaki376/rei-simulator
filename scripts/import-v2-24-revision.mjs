import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const files=fs.readdirSync('ui').filter(f=>f.startsWith('24-')&&f.endsWith('.svg'));
if(files.length!==48)throw Error('Expected 48 incoming screen24 SVGs');
const manifestPath='docs/v2-design-sources.json',manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8')),screen=manifest.screens.find(s=>s.route==='/v2/scenario-settings'),main='24-自動保存・通常-1440.svg';
const root=path.resolve('ui/finish'),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const records=files.map(file=>({source:'ui/'+file,archive:'ui/finish/'+file,sha256:hash('ui/'+file),route:screen.route,status:'implemented-and-reviewed',previewUrl:screen.route+'?state='+encodeURIComponent(file)}));
const collisions=[];
for(const r of records){const dest=path.resolve(r.archive);if(!dest.startsWith(root+path.sep))throw Error('Unsafe destination');if(fs.existsSync(dest)){const previous=`ui/finish/revisions/${path.basename(r.archive,'.svg')}（画面24修正前-${hash(r.archive).slice(0,8)}）.svg`;if(!path.resolve(previous).startsWith(root+path.sep)||fs.existsSync(previous))throw Error('Unsafe/existing prior version');collisions.push({from:r.archive,to:previous});}}
// Every destination has been checked before moving any file.
for(const move of collisions){fs.renameSync(move.from,move.to);const update=obj=>{if(!obj||typeof obj!=='object')return;if(obj.archive===move.from)obj.archive=move.to;for(const value of Object.values(obj))if(value&&typeof value==='object')update(value);};update(manifest);}
screen.previousVersions??=[];screen.previousVersions.push({archive:screen.archive,sha256:screen.sha256,status:'superseded',variants:screen.variants??[]});
Object.assign(screen,records.find(r=>r.source==='ui/'+main));screen.variants=records.filter(r=>r.source!=='ui/'+main);
for(const r of records)fs.renameSync(r.source,r.archive);
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');console.log(`Archived ${records.length} SVGs; retained ${collisions.length} same-name prior versions.`);
