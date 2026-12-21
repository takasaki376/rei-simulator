'use client';
import {useEffect,useId,useState} from 'react';
import {buildingStructures} from "../../../building";
import {scales} from "../../../calculator";
import {mansionRegions} from "../../../mansionOptions";
import {Button,Field,Select} from "../../common/ui/components";
import {CostNumber} from "../../common/preview/CostDesignPages";

// SVG state fixtures only. The connected page retains its existing saved fields.
export function ConditionsSaveDesign({state}:{state:string}){
 const [reloaded,setReloaded]=useState(false);
 const message=reloaded?'保存済み':state.includes('別の画面で変更')?'別の画面で変更されています':state.includes('保存できません')?'保存できませんでした':state.includes('入力エラー')?'入力内容を確認してください':state.includes('保存中')?'保存中':'保存済み';
 return <section className="v2-conditions-save"><b>選択中の物件：中野レジデンス</b><p role="status" className={message==='保存済み'?'v2-positive':'v2-warning'}>{message}</p><p className="v2-muted">自動保存対象：この物件の入力</p><Button onClick={()=>setReloaded(true)}>保存済みデータを再読込</Button><p className="v2-muted">再読込で保存済みの内容を読み直します。会社共通条件は共通の編集画面から確認できます。</p></section>;
}

export function BuildingScaleDesign({state,groundFloors='8',floorArea='2,400',connected=false,registered}:{state:string;groundFloors?:string;floorArea?:string;connected?:boolean;registered?:string}){
 const [mode,setMode]=useState(state.includes('比較区分を指定')||state.includes('比較区分5区分')?'manual':'auto');
 const group=useId(),missing=state.includes('必要情報未入力');
 return <section className="v2-building-scale"><h3>建物規模の比較区分</h3><p className="v2-muted">修繕積立金の比較に使う建物全体の情報です。物件の所在階・専有面積とは区別します。</p>{connected?<p className="v2-muted">登録済み比較区分：{registered??'未登録'}。自動／指定の編集・保存は次の工程で接続します。</p>:<fieldset className="v2-radio-field"><legend>比較区分の指定方法</legend><div className="v2-grid two">{[['auto','地上階数・延床面積から自動判定'],['manual','比較区分を指定']].map(([v,label])=><label key={v} className={mode===v?'selected':''}><input type="radio" name={group} value={v} checked={mode===v} onChange={()=>setMode(v)}/>{label}</label>)}</div></fieldset>}<div className="v2-grid two"><Field label="地上階数（参照）" value={missing?'未登録':groundFloors} unit="階" readOnly/><Field label="建物全体の延床面積（参照）" value={missing?'未登録':floorArea} unit="㎡" readOnly/></div>{!connected&&mode==='manual'?<Select label="建物規模の比較区分" options={scales.map(s=>s.label)}/>:<Field label="判定された比較区分" value={connected?'—':missing?'必要な情報が未入力のため未判定':scales[0].label} readOnly/>}{connected&&<small className="v2-muted">比較区分の算出結果は未接続です。</small>}</section>;
}

export function PropertyBasicsDesign({state}:{state:string}){
 const empty=state.includes('任意欄・選択欄'),zero=state.includes('徒歩0分'),invalid=state.includes('入力エラー');
 const [kind,setKind]=useState(state.includes('一棟アパート')?'一棟アパート':'区分マンション');
 const [structure,setStructure]=useState(empty||state.includes('構造未登録')?'':state.includes('その他')?'other':'rc');
 const [life,setLife]=useState('47'),[walk,setWalk]=useState(empty?'':invalid?'-1':zero?'0':'8');
 const [units,setUnits]=useState(empty?'':invalid?'0':'48'),[floors,setFloors]=useState(empty?'':invalid?'0':'8');
 const [monthMissing,setMonthMissing]=useState(state.includes('月未登録'));
 const [month,setMonth]=useState(empty?'':'2008-03');
 useEffect(()=>{if(state.includes('一棟アパート'))setKind('一棟アパート');},[state]);
 return <div className="v2-form v2-property-basics"><Field label="物件名 必須" value="中野レジデンス"/><div className="v2-grid two"><Field label="購入価格 必須" value="2,400" unit="万円"/><Field label="月額家賃 必須" value="100,000" unit="円／月"/></div><div className="v2-grid three v2-basic-monthly-costs"><Field label="管理組合への管理費" value="6,000" unit="円 / 月"/><Field label="管理組合への修繕積立金" value="7,500" unit="円 / 月"/><Field label="その他の費用" value="0" unit="円 / 月"/></div><fieldset className="v2-radio-field"><legend>物件種別 必須</legend><div className="v2-grid two">{['区分マンション','一棟アパート'].map(v=><label key={v} className={kind===v?'selected':''}><input type="radio" name="condition-kind" checked={kind===v} onChange={()=>setKind(v)}/>{v}</label>)}</div></fieldset><Select label="購入地域 必須" value={empty?'':'東京23区内'} options={[{value:'',label:'未登録'},...mansionRegions.map(v=>({value:v,label:v}))]}/><small className="v2-muted">千葉5市合算：市川市・浦安市・松戸市・流山市・船橋市の合算区分。</small><div className="v2-grid two"><Field label="最寄り駅 任意" value={empty?'':'中野駅'} placeholder="未登録" maxLength={150}/><div><CostNumber label="駅から徒歩 任意" value={walk} onChange={setWalk} min={0} max={240} integer optional unit="分"/><small className="v2-muted">0〜240の整数。空欄も保持します。</small></div><Field label="専有面積 任意" value={empty?'':'25.2'} placeholder="未登録" unit="㎡"/><Select label="間取り 任意" value={empty?'':'1K'} options={[{value:'',label:'未登録'},...'1R,1K,1DK,1LDK,2K,2DK,2LDK,3LDK,4LDK以上'.split(',')]}/><div>{monthMissing?<><Field label="建築年（月未登録）" value="2008" unit="年"/><p className="v2-muted">2008年・月未登録</p><Field label="建築年月" value="" onChange={v=>{setMonth(v);setMonthMissing(false);}}/></>:<Field key={monthMissing?'year':'month'} label="建築年月" value={month} onChange={setMonth}/>}<small className="v2-muted">直接入力と年・月カレンダーで選択できます。</small></div><Field label="築年数（参照）" value={empty?'未登録':'18'} unit="年" readOnly/></div><Select label="構造 必須" value={structure} onChange={setStructure} options={[{value:'',label:'未登録'},...buildingStructures]}/>{structure==='other'&&<CostNumber label="法定耐用年数（その他の構造用）" value={life} onChange={setLife} min={1} max={200} integer unit="年"/>}<div className="v2-grid three"><CostNumber label={kind==='一棟アパート'?'戸数（一棟全体）任意':'総戸数（マンション全体）任意'} value={units} onChange={setUnits} min={1} max={10000} integer optional unit="戸"/>{kind==='区分マンション'&&<Field label="所在階（購入住戸）任意" value={empty?'':'4'} type="number" step={1} unit="階" placeholder="未登録"/>}<CostNumber label="建物の地上階数 任意" value={floors} onChange={setFloors} min={1} max={200} integer optional unit="階"/></div><p className="v2-muted">所在階は購入する住戸の位置、地上階数は建物全体の地上の階数です。</p><BuildingScaleDesign state={state} groundFloors={floors}/><Field label="掲載元URL 任意" value="https://example.jp/property/nakano" unit="↗"/></div>;
}
