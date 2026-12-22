'use client';
import {registerNewProperty,deleteRegisteredProperty,duplicateRegisteredProperty} from "../../../propertyActions";
import type {Portfolio} from "../../../portfolio";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {dataKeys,loadSavedData,saveSavedData,reconcileSavedData,type SavedData,type Baseline} from "../../../v2DataStore";
import {usePathname} from 'next/navigation';
import {isV2ResultForecast,type V2ResultForecast} from '../../../v2ResultForecast';
import {propertyDisplayOrder} from "../../../propertyDisplayOrder";
type Section=keyof typeof dataKeys;
type Context={resultForecast:V2ResultForecast;setResultForecast:(value:string)=>void;data:SavedData|null;loaded:boolean;error:string;message:string;dirty:boolean;revision:number;invalid:Record<string,string>;edit:(section:Section,fn:(value:any)=>void)=>void;save:()=>boolean;reset:()=>void;report:(key:string,error:string)=>void;selectProperty:(id:string)=>boolean;addNewProperty:()=>string|null;deleteProperty:(id:string)=>boolean;duplicateProperty:(sourceId:string,name:string,copyNotes:boolean)=>string|null};
const C=createContext<Context|null>(null);
export function useData(){const c=useContext(C);if(!c)throw Error('SavedDataProvider missing');return c;}
export function SavedDataProvider({children}:{children:ReactNode}){
 const [data,setData]=useState<SavedData|null>(null),[loaded,setLoaded]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[revision,setRevision]=useState(0),[invalid,setInvalid]=useState<Record<string,string>>({});
 const path=usePathname(),[resultChoices,setResultChoices]=useState<Record<string,V2ResultForecast>>({});
 const propertyId=data?.portfolio.selectedId??'',resultForecast=resultChoices[propertyId]??'standard';
 function setResultForecast(value:string){if(isV2ResultForecast(value))setResultChoices(prev=>({...prev,[propertyId]:value}));}
 useEffect(()=>{const q=new URLSearchParams(location.search);if(q.get('preview')==='design')return;const value=q.get('resultForecast');if(propertyId&&isV2ResultForecast(value))setResultChoices(prev=>prev[propertyId]===value?prev:{...prev,[propertyId]:value});},[path,propertyId]);
 const baseline=useRef<Baseline|null>(null),current=useRef<SavedData|null>(null),saved=useRef<SavedData|null>(null),dirty=useRef(new Set<Section>()),invalidRef=useRef<Record<string,string>>({});
 function reset(){try{const next=loadSavedData(localStorage);baseline.current=next.baseline;current.current=next.data;saved.current=structuredClone(next.data);dirty.current.clear();setData(next.data);invalidRef.current={};setInvalid({});setError('');setMessage(error?'再読込しました。入力内容と保存状態を確認してください。':'');setRevision(n=>n+1);}catch(e){setError(e instanceof Error?e.message:String(e));}setLoaded(true);}
 useEffect(()=>{reset();const warn=(event:BeforeUnloadEvent)=>{if(dirty.current.size&&!save()){event.preventDefault();event.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[]);
 useEffect(()=>{if(!loaded||!dirty.current.size)return;const timer=setTimeout(()=>save(),300);return()=>clearTimeout(timer);},[data,invalid,loaded]);
 function edit(section:Section,fn:(value:any)=>void){if(!current.current)return;const next=structuredClone(current.current);fn(next[section]);current.current=next;dirty.current.add(section);setData(next);setMessage('');}
 function save(){if(!current.current||!baseline.current)return false;if(Object.values(invalidRef.current).some(Boolean)){setError('入力エラーを修正すると自動保存します。');return false;}if(!dirty.current.size)return true;try{const reconciled=reconcileSavedData(localStorage,current.current,baseline.current);const nextBaseline=saveSavedData(localStorage,reconciled.data,reconciled.baseline,[...dirty.current]);current.current=reconciled.data;baseline.current=nextBaseline;saved.current=structuredClone(current.current);dirty.current.clear();setError('');setMessage('自動保存しました。');setData({...current.current});return true;}catch(e){setError(e instanceof Error?e.message:String(e));return false;}}
 function commitPortfolio(change:(p:Portfolio)=>Portfolio){
  if(!current.current||!baseline.current||!save())return false;
  try{const reconciled=reconcileSavedData(localStorage,current.current,baseline.current),next={...reconciled.data,portfolio:change(reconciled.data.portfolio)};const nextBaseline=saveSavedData(localStorage,next,reconciled.baseline,['portfolio']);current.current=next;baseline.current=nextBaseline;saved.current=structuredClone(next);setData(next);setError('');setMessage('自動保存しました。');return true;}catch(e){setError(e instanceof Error?e.message:String(e));return false;}
 }
 function selectProperty(id:string){const changed=commitPortfolio(p=>{if(!p.properties.some(x=>x.id===id))throw Error('物件が見つかりません。');return {...p,selectedId:id};});if(changed)setRevision(n=>n+1);return changed;}
 function addNewProperty(){const id=crypto.randomUUID();return commitPortfolio(p=>registerNewProperty(p,id))?id:null;}
 function duplicateProperty(sourceId:string,name:string,copyNotes:boolean){const id=crypto.randomUUID();return commitPortfolio(p=>duplicateRegisteredProperty(p,sourceId,id,name,copyNotes))?id:null;}
 function deleteProperty(id:string){return commitPortfolio(p=>deleteRegisteredProperty(p,id));}
 const report=(key:string,value:string)=>{invalidRef.current={...invalidRef.current,[key]:value};setInvalid(prev=>prev[key]===value?prev:{...prev,[key]:value});};
 return <C.Provider value={{resultForecast,setResultForecast,data,loaded,error,message,dirty:!!dirty.current.size,revision,invalid,edit,save,reset,report,selectProperty,addNewProperty,deleteProperty,duplicateProperty}}>{children}</C.Provider>;
}
export function DataToolbar(){const c=useData();if(!c.loaded)return <p role="status">保存データを読み込んでいます。</p>;return <section className="v2-data-toolbar" aria-label="保存データの操作">{c.data&&<><label className="v2-field"><span>選択中の物件</span><select aria-label="選択中の物件" value={c.data.portfolio.selectedId} onChange={e=>c.selectProperty(e.target.value)}>{propertyDisplayOrder(c.data.portfolio).map(p=><option key={p.id} value={p.id}>{p.facts.name}</option>)}</select></label><div className="v2-actions"><button className="v2-button" type="button" onClick={c.reset}>保存済みデータを再読込</button><small>{c.dirty?'変更を自動保存しています':'値を変更すると自動保存します'}</small></div></>}{c.error&&<p role="alert" className="v2-warning">{c.error}</p>}{c.message&&<p role="status" className="v2-positive">{c.message}</p>}</section>;}
export function PageDataControls(){const c=useData();return <div className="v2-page-data-controls">{c.error&&<p role="alert" className="v2-warning">{c.error}</p>}<p role="status">{c.dirty?'変更を自動保存中':c.message||'入力内容は変更時に自動保存されます。'}</p><details><summary>物件の選択・保存データの操作</summary><DataToolbar/></details></div>;}


// Preview controls stay local; normal controls share per-property V2 display state.
export function useResultForecast(preview=false,initial='standard'){const c=useData(),[sample,setSample]=useState(initial);return [preview?sample:c.resultForecast,preview?setSample:c.setResultForecast] as const;}
