import fs from 'node:fs';import sharp from 'sharp';import crypto from 'node:crypto';
import {archiveDirectoryEntries,skipMissingExternalSvg} from './lib/external-svg-storage.mjs';
const screen=process.argv[2]??'13';const folder='tmp/audit'+screen;fs.mkdirSync(folder,{recursive:true});
const files=fs.readdirSync('ui').filter(f=>new RegExp('^'+screen+'.*\\.svg$').test(f)).sort();const images=new Map(),entries=[];
for(const name of files){const bytes=fs.readFileSync('ui/'+name),meta=await sharp(bytes,{limitInputPixels:false}).metadata(),png=await sharp(bytes,{limitInputPixels:false}).png().toBuffer();images.set(name,{png,width:meta.width,height:meta.height});await sharp(png).resize({width:meta.width===480?480:960}).png().toFile(`${folder}/${name}.png`);entries.push({file:'ui/'+name,width:meta.width,height:meta.height,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
for(const width of [...new Set(entries.map(e=>e.width))]){const name=screen+'-通常-'+width+'.svg';if(images.has(name))continue;if(images.has(screen+'-'+width+'.svg')){images.set(name,{...images.get(screen+'-'+width+'.svg'),source:'ui/'+screen+'-'+width+'.svg'});continue;}const fallback=archiveDirectoryEntries('ui/finish').filter(n=>n.startsWith(screen+'-通常')&&n.endsWith('-'+width+'.svg')).sort()[0]??archiveDirectoryEntries('ui/finish').find(n=>n.startsWith('【'+width+'】'+screen+' '));if(!fallback){if(skipMissingExternalSvg('ui/finish/'+name)){console.log('SKIP: external normal baseline unavailable for '+screen+' '+width);process.exit(0);}throw Error('Missing normal baseline for '+screen+' '+width);}const source='ui/finish/'+fallback,bytes=fs.readFileSync(source),meta=await sharp(bytes,{limitInputPixels:false}).metadata(),png=await sharp(bytes,{limitInputPixels:false}).png().toBuffer();images.set(name,{png,width:meta.width,height:meta.height,source});await sharp(png).resize({width:width===480?480:960}).png().toFile(folder+'/base-'+width+'.png');}
for(const [i,entry]of entries.entries()){

 const name=entry.file.split('/').at(-1),target=images.get(name),baseName=target.width===480?screen+'-通常-480.svg':screen+'-通常-1440.svg',base=images.get(baseName);const width=target.width,height=Math.max(target.height,base.height);
 const raw=async im=>await sharp(im.png).extend({bottom:height-im.height,background:'#fff'}).removeAlpha().raw().toBuffer();
 const a=await raw(base),b=await raw(target),rows=[];
 for(let y=0;y<height;y++){let changed=0;for(let x=width===1440?192:0;x<width;x++){const k=(y*width+x)*3;if(Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]))>35)changed++;}if(changed>(width===1440?10:5))rows.push(y);}
 const bands=[];for(const y of rows){let last=bands.at(-1);if(last&&y-last.end<60)last.end=y;else bands.push({start:y,end:y});}
 entry.base=base.source??'ui/'+baseName;entry.bands=bands;entry.changedRows=rows.length;
 // Consecutive normal-size crops preserve label readability. Each contact sheet
 // contains only variant regions, not a repetition of every unchanged header.
 const tiles=[];let top=28;
 const useBands=bands.length?bands:[{start:0,end:Math.min(700,target.height)-1}];
 for(const band of useBands){const start=Math.max(0,band.start-25),end=Math.min(target.height,band.end+30);if(end<=start)continue;
  const spans=[];for(let y=start;y<end;y+=720)spans.push({top:y,height:Math.min(720,end-y)});
  for(const span of spans){const left=width===1440?192:0,w=width-left;const crop=await sharp(target.png).extract({left,top:span.top,width:w,height:span.height}).resize({width:width===1440?1040:480}).png().toBuffer(),m=await sharp(crop).metadata();tiles.push({input:crop,left:0,top});top+=m.height+12;}
 }
 const label=Buffer.from(`<svg width="${width===1440?1040:480}" height="28"><rect width="100%" height="28" fill="#eee"/><text x="8" y="20" font-size="16">${screen} case ${i+1} / delta bands ${bands.length} / base ${baseName}</text></svg>`);
 tiles.push({input:label,left:0,top:0});await sharp({create:{width:width===1440?1040:480,height:top,channels:3,background:'#fff'}}).composite(tiles).png().toFile(`${folder}/delta-${String(i+1).padStart(2,'0')}.png`);
 entry.deltaImage=`${folder}/delta-${String(i+1).padStart(2,'0')}.png`;
 console.log(i+1,name,JSON.stringify(bands));
}
fs.writeFileSync(`${folder}/svg-deltas.json`,JSON.stringify({base:'ui/'+screen+'-通常-1440.svg',responsiveAnchor:'ui/'+screen+'-通常-480.svg',files:entries},null,2)+'\n');

