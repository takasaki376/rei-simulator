'use client';
import {useState} from 'react';
import {rememberRailway} from '../../../railwayCatalog';
import {useData} from '../../common/data/DataContext';
import {ConditionChoice} from './ConditionEditors';
export function RailwayFields(){
 const c=useData(),p=c.data!.portfolio,f=p.properties.find(x=>x.id===p.selectedId)!.facts;
 const [manualLine,setManualLine]=useState(false),[manualStation,setManualStation]=useState(false);
 const catalog=p.railwayCatalog??[],line=catalog.find(x=>x.name===f.railwayLine),stations=line?.stations??[];
 function change(key:'railwayLine'|'nearestStation',value:string){c.edit('portfolio',p=>{const f=p.properties.find((x:any)=>x.id===p.selectedId).facts;f[key]=value;if(key==='railwayLine')delete f.nearestStation;});}
 function remember(){c.edit('portfolio',p=>{const f=p.properties.find((x:any)=>x.id===p.selectedId).facts;p.railwayCatalog=rememberRailway(p.railwayCatalog??[],f.railwayLine??'',f.nearestStation??'',()=>crypto.randomUUID());});}
 return <>{(['line','station'] as const).map(kind=>{const isLine=kind==='line',value=(isLine?f.railwayLine:f.nearestStation)??'',options=isLine?catalog:stations,manual=isLine?manualLine:manualStation,custom=manual||!!value&&!options.some(x=>x.name===value),label=isLine?'路線 任意':'駅名 任意';return <div key={kind} className="v2-form v2-railway-field"><ConditionChoice label={label} value={custom?'__custom':value} optional options={[...options.map(x=>[x.name,x.name] as const),['__custom',!isLine&&!f.railwayLine&&value?'旧登録駅：'+value+'（手入力）':'一覧にないため手入力']]} onChange={v=>{if(v==='__custom'){(isLine?setManualLine:setManualStation)(true);return;}(isLine?setManualLine:setManualStation)(false);change(isLine?'railwayLine':'nearestStation',v??'');}}/>{custom&&<label className="v2-field"><span>{isLine?'路線名を入力':'駅名を入力'}</span><input aria-label={isLine?'路線名を入力':'駅名を入力'} maxLength={150} value={value} onChange={e=>change(isLine?'railwayLine':'nearestStation',e.target.value)} onBlur={remember}/></label>}{!isLine&&!f.railwayLine&&<small>路線を選ぶと、その路線の駅を表示します。旧登録の駅名はそのまま保持します。</small>}</div>;})}<small className="v2-muted">手入力した路線・駅は入力欄を離れると候補へ登録します。変更・削除・駅の並び順は共通設定で編集できます。</small></>;
}
