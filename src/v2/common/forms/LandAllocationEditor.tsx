"use client";
import {useEffect,useId,useState} from 'react';
import {Button,Field} from "../ui/components";

type Draft={site:string;floor:string;numerator:string;denominator:string;unit:string;tax:string;ratio:string;mode:'auto'|'manual'};
const initial:Draft={site:'400',floor:'2400',numerator:'3',denominator:'100',unit:'800000',tax:'',ratio:'62.5',mode:'auto'};
function seed(state:string):Draft{
 const draft={...initial};
 if(state.includes('未登録'))Object.assign(draft,{numerator:'',denominator:'',unit:'',tax:''});
 if(state.includes('分子0'))draft.numerator='0';
 if(state.includes('分母0'))draft.denominator='0';
 if(state.includes('1を超える'))draft.numerator='101';
 if(state.includes('小数入力'))Object.assign(draft,{numerator:'3.5',denominator:'100.5',unit:'800000.25',tax:'50000.5'});
 if(state.includes('負数'))Object.assign(draft,{unit:'-800000',tax:'-50000'});
 if(state.includes('建物消費税額0円'))draft.tax='0';
 if(state.includes('平均単価0円'))draft.unit='0';
 if(state.includes('範囲外'))draft.unit='9999999999999999';
 if(state.includes('手入力'))draft.mode='manual';
 return draft;
}
function numberError(value:string,min:number,max:number,name:string){
 if(value==='')return '';
 const n=Number(value);
 if(!Number.isFinite(n)||value.trim()==='')return '数値を入力してください。';
 if(n<min)return min>0?`${name}は0より大きい数値を入力してください。`:'0以上の金額を入力してください。';
 if(n>max)return '登録値を確認して修正してください。';
 return '';
}
function LandNumber({label,value,onChange,unit='',error='',hint='',readOnly=false}:{label:string;value:string;onChange?:(value:string)=>void;unit?:string;error?:string;hint?:string;readOnly?:boolean}){
 const id=useId();
 return <label className="v2-field"><span>{label}</span><div className={`v2-input-wrap ${readOnly?'readonly':''}`}><input aria-label={label} aria-invalid={error?true:undefined} aria-describedby={error?id:undefined} inputMode="decimal" value={value} placeholder="未登録" readOnly={readOnly} onChange={e=>onChange?.(e.target.value)}/>{unit&&<em>{unit}</em>}</div>{hint&&<small className="v2-muted">{hint}</small>}{error&&<small id={id} className="v2-land-error" role="alert">{error}</small>}</label>;
}

// Draft inputs and state fixtures only. Financial results are supplied later.
export function LandAllocationEditor({detailsLink=false,onValidityChange}:{detailsLink?:boolean;onValidityChange?:(invalid:boolean)=>void}){
 const [draft,setDraft]=useState<Draft>(initial);
 useEffect(()=>{const q=new URLSearchParams(location.search);setDraft(seed(q.get('units')??''));},[]);
 const update=(key:keyof Draft,value:string)=>setDraft(v=>({...v,[key]:value}));
 const errors={site:numberError(draft.site,.01,1e8,'敷地面積'),floor:numberError(draft.floor,.01,1e8,'延床面積'),numerator:numberError(draft.numerator,.000001,1e12,'分子'),denominator:numberError(draft.denominator,.000001,1e12,'分母'),unit:numberError(draft.unit,0,1e9,'土地単価'),tax:numberError(draft.tax,0,1e10,'消費税額'),ratio:draft.mode==='manual'?(draft.ratio===''?'建物割合を入力してください。':numberError(draft.ratio,0,100,'建物割合')):''};
 const shareError=draft.numerator!==''&&draft.denominator!==''&&!errors.numerator&&!errors.denominator&&Number(draft.numerator)>Number(draft.denominator)?'共有持分は1以下になるように入力してください。':'';
 const invalid=Object.values(errors).some(Boolean)||!!shareError;
 useEffect(()=>onValidityChange?.(invalid),[invalid,onValidityChange]);
 const status=draft.mode==='manual'?'手入力':draft.tax!==''?'消費税額から自動計算':'土地価格から自動計算';
 return <div className="v2-land-editor" data-land-allocation><p className="v2-muted">この物件だけ</p><div className="v2-grid two"><LandNumber label="敷地面積（建物全体）" value={draft.site} unit="㎡" error={errors.site} onChange={v=>update('site',v)}/><LandNumber label="建物全体の延床面積" value={draft.floor} unit="㎡" error={errors.floor} onChange={v=>update('floor',v)}/></div><p className="v2-muted">専有面積とは区別して入力します。</p><fieldset className="v2-land-panel"><legend>土地の共有持分</legend><div className="v2-grid two"><LandNumber label="共有持分（分子）" value={draft.numerator} error={errors.numerator||shareError} hint="任意・小数も入力できます。" onChange={v=>update('numerator',v)}/><LandNumber label="共有持分（分母）" value={draft.denominator} error={errors.denominator} hint="任意・小数も入力できます。" onChange={v=>update('denominator',v)}/></div><p className="v2-muted">敷地権の割合を分子と分母で入力します。例：3／100。敷地全体を所有する一棟物件は1／1。</p></fieldset><div className="v2-grid two"><LandNumber label="土地の平均単価" value={draft.unit} unit="円／㎡" error={errors.unit} hint="任意・小数を含む金額を保持します。" onChange={v=>update('unit',v)}/><LandNumber label="建物の消費税額（地方消費税を含む）" value={draft.tax} unit="円" error={errors.tax} hint="未入力と0円は異なります。未入力の場合は土地情報から概算します。" onChange={v=>update('tax',v)}/></div>{errors.unit==='登録値を確認して修正してください。'&&<p className="v2-muted">登録済みの範囲外値を保持しています。読込時に削除・0円への置換は行いません。</p>}<div className="v2-land-panel"><b className="v2-land-status" aria-live="polite">{status}</b><div className="v2-grid two"><label className="v2-field"><span>建物割合の指定方法</span><select aria-label="建物割合の指定方法" value={draft.mode} onChange={e=>update('mode',e.target.value)}><option value="auto">自動算出</option><option value="manual">手入力</option></select></label><LandNumber label="建物割合" value={draft.mode==='manual'?draft.ratio:'—'} unit="%" readOnly={draft.mode!=='manual'} error={errors.ratio} onChange={v=>update('ratio',v)}/></div><p className="v2-muted">{draft.mode==='manual'?'建物割合を数値で編集します。':'建物割合は読み取り専用の算出結果です。'}</p></div><div className="v2-grid three"><Field label="持分換算の土地面積" value="—" unit="㎡" readOnly/><Field label="土地評価額" value="—" unit="万円" readOnly/><Field label="建物評価額" value="—" unit="万円" readOnly/></div>{detailsLink&&<Button href="/v2/depreciation">取得年・償却方式・経費算入を29で確認 →</Button>}</div>;
}
