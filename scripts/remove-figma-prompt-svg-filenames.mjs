import fs from 'node:fs';
import {removeSvgFilenames} from './lib/figma-prompt-targets.mjs';
let changed=0;
for(const file of fs.readdirSync('doc').filter(f=>/^figma.*prompt\.md$/.test(f))){
 const path='doc/'+file,before=fs.readFileSync(path,'utf8'),after=removeSvgFilenames(before);
 if(/\.svg\b/i.test(after))throw Error('Remaining SVG filename: '+file);
 if(after!==before){fs.writeFileSync(path,after);changed++;}
}
console.log(`Updated ${changed} prompt documents; no SVG filenames remain.`);
