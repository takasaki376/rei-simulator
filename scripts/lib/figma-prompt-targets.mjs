import fs from 'node:fs';
const source=fs.readFileSync('scripts/write-v2-screen-priorities.mjs','utf8');
const titles=Object.fromEntries([...source.matchAll(/\['[^']+','(\d{2})','([^']+)'/g)].map(m=>[m[1],m[2]]));
function reference(filename){
 const name=decodeURI(filename).split('/').at(-1),id=name.match(/^(?:【\d+】)?\s*(\d{2})(?:[-\s])/)?.[1];
 return id&&titles[id]?`画面${id}「${titles[id]}」`:'該当画面の既存デザイン';
}
export function removeSvgFilenames(text){
 return text
  .replace(/^.*ファイル名は、例えば.*\.svg.*$/gm,'フレーム名に画面番号・状態・幅を含め、各状態を識別できるようにしてください。')
  .replace(/\[([^\]\n]+\.svg)\]\([^\n)]+\)/gi,(_,file)=>reference(file)+'の既存デザイン')
  .replace(/「([^」\r\n]+\.svg)」/gi,(_,file)=>reference(file))
  .replace(/`([^`\r\n]+\.svg)`/gi,(_,file)=>reference(file))
  .replace(/画面(\d{2})の修正版画面\1「/g,'修正済みの画面$1「')
  .replace(/SVGのファイル名/g,'フレーム名')
  .replace(/状態名が分かるファイル名でSVG出力/g,'状態名が分かるフレームでSVG出力')
  .replace(/画面番号と状態名が分かるファイル名でSVG出力/g,'画面番号と状態名が分かるフレームでSVG出力');
}
