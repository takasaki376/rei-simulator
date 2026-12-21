import fs from 'node:fs';
const screen=process.argv[2]??'02',dir=`tmp/audit${screen}`,d=JSON.parse(fs.readFileSync(`${dir}/svg-deltas.json`,'utf8'));
function lines(i){return fs.readdirSync(`${dir}/ocr`).filter(n=>n.startsWith(`svg-${i+1}-`)&&n.endsWith('.json')).flatMap(n=>{const o=JSON.parse(fs.readFileSync(`${dir}/ocr/${n}`,'utf8').replace(/^\uFEFF/,''));return (o.lines??[]).map(l=>l.text.replace(/\s/g,''));});}
const all=d.files.map((f,i)=>({...f,lines:lines(i)}));const results=all.map(e=>{const base=all.find(x=>x.file.endsWith(e.base))??(e.changedRows===0?e:null),counts=new Map();if(!base)throw Error("OCR baseline required: "+e.base);for(const s of base.lines)counts.set(s,(counts.get(s)??0)+1);const added=[];for(const s of e.lines){if(counts.get(s)>0)counts.set(s,counts.get(s)-1);else added.push(s);}return {file:e.file,added,removed:[...counts].flatMap(([s,n])=>Array(n).fill(s))};});
fs.writeFileSync(`${dir}/text-deltas.json`,JSON.stringify(results,null,2));
for(const [i,e]of results.entries())console.log(`${i+1} ${e.file}\n+ ${e.added.join(' / ')}\n- ${e.removed.join(' / ')}`);
