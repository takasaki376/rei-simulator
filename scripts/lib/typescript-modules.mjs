import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const sourceRoot=path.resolve('src');
const toUrl=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
export function createTypeScriptModules(){
 const urls=new Map();
 function moduleUrl(name){
  if(urls.has(name))return urls.get(name);
  if(name.endsWith(".json")){const url=toUrl(`export default ${fs.readFileSync(path.join(sourceRoot,name),"utf8")};`);urls.set(name,url);return url;}
  const filename=path.join(sourceRoot,`${name}.ts`);
  let source=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  for(const match of [...source.matchAll(/from ['"]\.\/([^'"]+)['"]/g)])source=source.replaceAll(match[0],`from ${JSON.stringify(moduleUrl(match[1]))}`);
  const url=toUrl(source);urls.set(name,url);return url;
 }
 return {load:name=>import(moduleUrl(name)),evaluate:source=>import(toUrl(ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText))};
}
