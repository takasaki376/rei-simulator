import {useEffect,useRef} from 'react';
import {readBaseline,reconcileSavedData,type SavedData,type Baseline} from './v2DataStore';
// Keep the legacy editor from writing an old snapshot over changes saved by v2.
export function useLegacyStorageSync(data:SavedData,onSync:(data:SavedData)=>void,onError:()=>void){
 const latest=useRef(data),baseline=useRef<Baseline|null>(null),blocked=useRef(false),sync=useRef(onSync),error=useRef(onError);latest.current=data;sync.current=onSync;error.current=onError;
 if(baseline.current===null)baseline.current=readBaseline(localStorage);
 function reconcile(){
  if(blocked.current)return null;
  try{const next=reconcileSavedData(localStorage,latest.current,baseline.current!);baseline.current=next.baseline;if(JSON.stringify(next.data)!==JSON.stringify(latest.current)){latest.current=next.data;sync.current(next.data);}return latest.current;}
  catch{blocked.current=true;error.current();return null;}
 }
 useEffect(()=>{const receive=(event:StorageEvent)=>{if(event.storageArea===localStorage&&(event.key===null||['rei-portfolio-v2','rei-profile-v1','rei-projection-v1'].includes(event.key)))reconcile();};window.addEventListener('storage',receive);return()=>window.removeEventListener('storage',receive);},[]);
 return {beforeSave:reconcile,saved:(next:SavedData)=>{latest.current=next;baseline.current=readBaseline(localStorage);}};
}
