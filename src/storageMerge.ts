// Three-way merge: keep unrelated external edits; never overwrite a concurrent edit
// to the same value. Arrays with stable IDs can merge field edits independently.
function equal(a:any,b:any):boolean{
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
export function mergeStoredChanges(base:any,local:any,remote:any,path=''):any{
 if(path==='portfolio.selectedId')return local;
 if(equal(local,base))return structuredClone(remote);
 if(equal(remote,base)||equal(local,remote))return structuredClone(local);
 if(base&&local&&remote&&![base,local,remote].some(Array.isArray)&&[base,local,remote].every(x=>typeof x==='object')){
  const result:Record<string,any>={};for(const key of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){const v=mergeStoredChanges(base[key],local[key],remote[key],path?path+'.'+key:key);if(v!==undefined)result[key]=v;}return result;
 }
 if([base,local,remote].every(Array.isArray)&&[base,local,remote].every(xs=>xs.every((x:any)=>x&&typeof x.id==='string'))&&equal(base.map((x:any)=>x.id),local.map((x:any)=>x.id))){
  const result=remote.map((r:any)=>mergeStoredChanges(base.find((x:any)=>x.id===r.id),local.find((x:any)=>x.id===r.id),r,path+'['+r.id+']'));
  for(const l of local)if(!remote.some((r:any)=>r.id===l.id)&&!equal(l,base.find((b:any)=>b.id===l.id)))throw Error(`別画面で同じ物件・項目が変更されました（${path}）。入力内容を控えて再読み込みしてください。`);
  return result;
 }
 const label=path.endsWith('.siteArea')?'敷地面積':path;
 throw Error(`別画面で同じ項目が変更されました（${label}）。入力内容を保持しています。変更を控えてから再読み込みしてください。`);
}
