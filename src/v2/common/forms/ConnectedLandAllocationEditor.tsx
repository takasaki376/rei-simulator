'use client';
import {useEffect} from 'react';
import {buildingAllocation} from '../../../buildingAllocation';
import {useData} from '../data/DataContext';
import {ConditionChoice} from '../../screens/02-property-conditions/ConditionEditors';
import {Input,Choice} from '../ui/Inputs';
import {Note} from '../ui/components';
export function ConnectedLandAllocationEditor({conditions=false}:{conditions?:boolean}){
 const Select=conditions?ConditionChoice:Choice;
 const c=useData(),p=c.data!.portfolio,f=p.properties.find(x=>x.id===p.selectedId)!.facts;
 const result=buildingAllocation({...f,...p.finance}),mode=f.buildingAllocationMode??(result.automatic?'auto':'manual');
 const shareError=f.landShareNumerator!==undefined&&f.landShareDenominator!==undefined&&f.landShareNumerator>f.landShareDenominator?'共有持分は1以下になるように入力してください。':'';
 const error=shareError||result.error;
 useEffect(()=>{c.report('landAllocation',error);return()=>c.report('landAllocation','');},[error]);
 function set(key:string,value:any){c.edit('portfolio',p=>{const facts=p.properties.find((x:any)=>x.id===p.selectedId).facts;if(value===undefined)delete facts[key];else facts[key]=value;});}
 const n=(key:string,label:string,unit='',min=0,max=1e15)=><Input id={`facts.${key}`} label={label} unit={unit} value={(f as any)[key]} numeric optional min={min} max={max} errors={conditions?{range:key==='landShareNumerator'?'分子は0より大きい数値を入力してください。':key==='landShareDenominator'?'分母は0より大きい数値を入力してください。':'0以上の金額を入力してください。'}:undefined} onChange={v=>set(key,v)}/>;
 const invalid=!!error||Object.values(c.invalid).some(Boolean),money=(v:number|null)=>v===null||invalid?'—':Math.round(v).toLocaleString('ja-JP');
 const building=result.landPrice===null?f.price*10000*result.ratio/100:f.price*10000-result.landPrice;
 const land=result.landPrice??f.price*10000-building;
 const field=(label:string,value:string,unit:string)=><Input label={label} value={value} unit={unit} readOnly/>;
 return <div className="v2-land-editor" data-land-allocation><p className="v2-muted">この物件だけ</p><div className="v2-grid two">{n('siteArea','敷地面積（建物全体）','㎡',.01,1e8)}{n('grossFloorArea','建物全体の延床面積','㎡',.01,1e8)}</div><p className="v2-muted">専有面積とは区別して入力します。</p><fieldset className="v2-land-panel" aria-invalid={!!shareError}><legend>土地の共有持分</legend><div className="v2-grid two">{n('landShareNumerator','共有持分（分子）','',.000001,1e12)}{n('landShareDenominator','共有持分（分母）','',.000001,1e12)}</div>{shareError&&<small role="alert" className="v2-warning">{shareError}</small>}<p className="v2-muted">敷地権の割合を分子と分母で入力します。敷地全体を所有する一棟物件は1／1。</p></fieldset><div className="v2-grid two">{n('landUnitPrice','土地の平均単価','円／㎡',0,1e9)}{n('buildingConsumptionTax','建物の消費税額（地方消費税を含む）','円',0,1e10)}</div>{conditions&&f.landUnitPrice!==undefined&&f.landUnitPrice>1e9&&<p className="v2-warning">登録済みの範囲外値を保持しています。読込時に削除・0円置換しません。</p>}<p className="v2-muted">消費税額は未入力と0円を区別します。未入力の場合は土地情報から概算します。</p><div className="v2-land-panel"><b className="v2-land-status">{result.automatic?result.source==='tax'?'消費税額から自動計算':'土地価格から自動計算':mode==='auto'?'入力不足のため登録済みの手入力値を参照':'手入力'}</b><div className="v2-grid two"><Select label="建物割合の指定方法" value={mode} options={[["auto","自動算出"],["manual","手入力"]]} onChange={v=>set('buildingAllocationMode',v)}/>{mode==='manual'?<Input id="facts.buildingRatio" label="建物割合" value={f.buildingRatio} numeric max={100} unit="％" onChange={v=>set('buildingRatio',v)}/>:field('建物割合',invalid?'—':String(result.ratio),'％')}</div><p className="v2-muted">手入力値と税額・土地情報は、切り替え後も保持します。</p></div>{error&&<Note warning><span role="alert">{error}</span></Note>}<div className="v2-grid three">{field('持分換算の土地面積',f.siteArea!==undefined&&f.landShareNumerator!==undefined&&f.landShareDenominator?String(f.siteArea*f.landShareNumerator/f.landShareDenominator):'—','㎡')}{field('土地評価額',invalid?'—':(land/10000).toLocaleString('ja-JP',{maximumFractionDigits:4}),'万円')}{field('建物評価額',invalid?'—':(building/10000).toLocaleString('ja-JP',{maximumFractionDigits:4}),'万円')}</div></div>;
}
