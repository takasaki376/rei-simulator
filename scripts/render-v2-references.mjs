import fs from 'node:fs';
import {archiveDirectoryEntries} from './lib/external-svg-storage.mjs';
import {startBrowserCheck} from './lib/browser-check.mjs';
const sourceFolder=process.argv[2]??(archiveDirectoryEntries('ui/finish').some(f=>f.endsWith('.svg'))?'ui/finish':'ui');
const references=archiveDirectoryEntries(sourceFolder).filter(f=>f.endsWith('.svg'));
if(!references.length){console.log('SKIP: no local SVG originals to render.');process.exit(0);}
const {cdp,evaluate,close}=await startBrowserCheck();
try{await cdp('Page.enable');fs.mkdirSync('tmp/v2-reference',{recursive:true});for(const f of references){const s=fs.readFileSync(sourceFolder+'/'+f,'utf8'),height=Number(s.match(/height="(\d+)"/)[1]);await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height,deviceScaleFactor:1,mobile:false});await evaluate(`document.body.style.margin='0';document.body.innerHTML='<img id="reference" src="data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}"/>';new Promise(resolve=>{const i=document.querySelector('img');i.onload=resolve;if(i.complete)resolve();})`);const shot=await cdp('Page.captureScreenshot',{format:'png'});const path='tmp/v2-reference/'+f.replace('.svg','.png');fs.writeFileSync(path,Buffer.from(shot.data,'base64'));console.log(path);}}finally{close();}
