import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {startBrowserCheck} from './lib/browser-check.mjs';
const b=await startBrowserCheck();
try{
 await b.cdp('Page.enable');
 const moves=fs.existsSync('docs/svg-finish-moves-16-2026-12-21.json')?JSON.parse(fs.readFileSync('docs/svg-finish-moves-16-2026-12-21.json')).moves:[];
 const files=[...fs.readdirSync('ui').filter(n=>/^16-.*\.svg$/.test(n)).map(n=>({file:'ui/'+n,name:n})),...moves.map(x=>({file:x.to,name:path.basename(x.from)}))];
 for(const {file,name} of files){const width=Number(name.match(/-(\d+)\.svg$/)[1]),url=pathToFileURL(path.resolve(file)).href;await b.cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await b.cdp('Page.navigate',{url});await b.wait('location.href==='+JSON.stringify(url)+'&&document.documentElement.tagName.toLowerCase()==="svg"','SVG '+name);const d=await b.evaluate('({width:document.documentElement.width.baseVal.value,height:document.documentElement.height.baseVal.value})');fs.writeFileSync('tmp/maintenance16-alignment/svg-'+name.replace('.svg','.png'),Buffer.from((await b.cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:d.width,height:d.height,scale:1}})).data,'base64'));}
 console.log('PASS '+files.length+' SVGs rendered via individual file URLs.');
}finally{b.close();}
