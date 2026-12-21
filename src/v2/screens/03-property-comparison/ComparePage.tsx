'use client';
import {useState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {Compare03Layout,type Row} from "./Compare03Layout";
import {normalizePortfolio} from "../../../portfolio";
import {defaultProperty,defaultProjection} from "../../../calculator";
const base=normalizePortfolio(null,defaultProperty,2026,defaultProjection).properties[0];
const demo=[['中野レジデンス','青葉プロパティ',2400,100000,8000,440,236,2350,580,96],['三軒茶屋ハイツ','青葉プロパティ',2980,120000,-4000,540,84,2850,672,-48],['大宮ガーデン','北辰アセット',6800,450000,54000,1160,1268,6200,1780,648]] as const;
export function ComparePage(){
 const [state,setState]=useState(''),router=useRouter();useEffect(()=>{setState(new URLSearchParams(location.search).get('state')??'');},[]);
 const [prefs,setPrefs]=useState({query:state.includes('絞込')?'中野':'',company:'all',type:'all',cf:'all',columns:['価格','家賃','表面利回り','実質利回り','毎月CF','初期自己負担']});
 const rows:Row[]=state.includes('未登録')?[]:demo.map((v,i)=>({entry:{...base,id:String(i),facts:{...base.facts,name:v[0],price:v[2],rent:v[3],propertyType:i===2?'apartmentBuilding':'condominium'}},company:{id:v[1],name:v[1]} as Row['company'],error:state.includes('未算出')&&i===2?'計算条件を確認してください。':'',result:state.includes('未算出')&&i===2?null:{flow:{available:state.includes('未算出')&&i===0?0:v[4]},initial:v[5]*10000,sale:{saleProfitAfterTransferTax:v[6]*10000,salePrice:v[7]*10000,saleNetAfterTransferTax:v[8]*10000,cumulative:v[9]*10000}}}));
 useEffect(()=>{if(state.includes('絞込'))setPrefs(v=>({...v,query:'中野'}));},[state]);
 const shown=rows.filter(row=>!state.includes('検索結果0件')&&row.entry.facts.name.includes(prefs.query)&&(prefs.company==='all'||row.company?.id===prefs.company)&&(prefs.type==='all'||row.entry.facts.propertyType===prefs.type)&&(prefs.cf==='all'||row.result&&(prefs.cf==='positive'?row.result.flow.available>=0:row.result.flow.available<0)));
 return <Compare03Layout showFilterOptions={state.includes('検索候補展開')} key={state} initialSelected={state.includes('未選択')?[]:state.includes('一部選択')?['0']:undefined} rows={rows} shown={shown} prefs={prefs} columns={['価格','家賃','表面利回り','実質利回り','毎月CF','初期自己負担']} message="" patch={p=>setPrefs(v=>({...v,...p}))} apply={()=>{}} reset={()=>setPrefs({...prefs,query:'',company:'all',type:'all',cf:'all'})} open={(_id,path)=>router.push(path)} register={()=>router.push('/v2/conditions')} cell={(label,row)=>label==='表面利回り'?['5.00%','4.83%','7.94%'][Number(row.entry.id)]:['3.40%','3.78%','6.40%'][Number(row.entry.id)]}/>;
}

