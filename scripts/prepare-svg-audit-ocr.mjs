import fs from 'node:fs';import sharp from 'sharp';
const entries=[];
for(const screen of [process.argv[2]??'13']){
 const folder='tmp/audit'+screen;fs.mkdirSync(folder+'/ocr',{recursive:true});const manifest=JSON.parse(fs.readFileSync(folder+'/svg-deltas.json','utf8'));
 for(const [i,item]of manifest.files.entries()){
  const input=fs.readFileSync(item.file),meta=await sharp(input,{limitInputPixels:false}).metadata(),png=await sharp(input,{limitInputPixels:false}).png().toBuffer();
  for(let y=0;y<meta.height;y+=7000){const file=`${folder}/ocr/svg-${i+1}-${y}.png`;await sharp(png).extract({left:0,top:y,width:meta.width,height:Math.min(7000,meta.height-y)}).toFile(file);entries.push({input:file,output:file+'.json',svg:item.file,y});}
 }
}
fs.writeFileSync('tmp/audit'+(process.argv[2]??'13')+'/ocr-manifest.json',JSON.stringify(entries,null,2));console.log(entries.length,'SVG chunks prepared');

