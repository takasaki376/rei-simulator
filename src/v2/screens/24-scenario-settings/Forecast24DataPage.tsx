'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useForecast} from "../../common/forms/ForecastDataPage";
import {Scenario24Frame} from "./Scenario24Frame";
import {Button,Field,Note} from "../../common/ui/components";
import {Input,Fold} from "../../common/ui/Inputs";
import {PeriodFields} from "../../common/forms/SharedDataPages";
import {rentPeriodsFor,rentPeriodErrors,rentUpperLimit,scheduledRent} from "../../../rentSchedule";
import {ratePeriodsFor,reviewBaseRate} from "../../../rateSchedule";
import {ratePeriodErrors} from "../../../calculator";
import {selectedManagementCompany,selectForecast} from "../../../portfolio";
import {forecastSaleMonth,forecastSaleMonths} from "../../../v2ForecastSale";
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import type {V2ResultForecast} from "../../../v2ResultForecast";
const labels:Record<V2ResultForecast,string>={optimistic:'楽観',standard:'標準',pessimistic:'悲観'};
const yen=(v:number)=>`${Math.round(v).toLocaleString('ja-JP')}円`;
const signedYen=(v:number)=>`${v>0?'＋':v<0?'−':''}${yen(Math.abs(v))}`;
const periodLabel=(r:{startYear:number;endYear:number|null})=>`${r.startYear}〜${r.endYear===null?'終了なし':r.endYear+'年'}`;
export function Forecast24DataPage(){
 const c=useForecast(),{s}=c,company=selectedManagementCompany(c.data!.portfolio),finance=company?.finance??c.data!.portfolio.finance;
 const rent=s.rentPeriods??rentPeriodsFor(s),rate=s.ratePeriods??ratePeriodsFor(s);
 const [sale,setSale]=useState(()=>forecastSaleMonth(s));
 const [dialog,setDialog]=useState<{kind:'rent'|'rate';index:number}|null>(null);
 useEffect(()=>setSale(forecastSaleMonth(s)),[s.startYear,s.saleAfterMonths,c.key,c.revision]);
 const months=forecastSaleMonths(sale,s.startYear??2026);
 const saleError=sale!==''&&(months===undefined||months<1||months>600||months>s.horizon*12)?'売却年月は試算期間内・開始月から600か月以内で指定してください。':'';
 const periodError=[...rentPeriodErrors({...s,rentPeriods:rent}),...ratePeriodErrors({...s,ratePeriods:rate})].join('／');
 useEffect(()=>{c.report('forecast.saleMonth',saleError);return()=>c.report('forecast.saleMonth','');},[saleError]);
 useEffect(()=>{c.report('forecast.periods',periodError);return()=>c.report('forecast.periods','');},[periodError]);
 const invalid=Object.values(c.invalid).some(Boolean)||!!saleError||!!periodError;
 const shown=c.resultForecast,scenario=labels[shown];
 const scope=<><b className="v2-badge">この物件の選択中の予測</b><p>{c.f.name}／{scenario}{shown==='standard'?'（何も変わらない場合の表示用計算。編集対象は楽観の登録条件です）':''}</p></>;
 const start=(value:number|undefined)=>{const next=forecastSaleMonths(sale,value??2026);c.editSetting(q=>{if(value===undefined)delete q.startYear;else q.startYear=value;if(sale!==''&&next!==undefined)q.saleAfterMonths=next;});};
 const comparison=useMemo(()=>(['optimistic','standard','pessimistic'] as V2ResultForecast[]).map(key=>{
   const snap=calculateV2PropertyResults(c.data!,invalid,key),r=snap.result;
   if(!r)return{key,error:snap.error,values:null as string[]|null};
   const costs=Object.values(r.current.costs).reduce((a,b)=>a+b,0);
   return{key,error:'',values:[yen(r.current.grossRent),`${r.current.grossRent?((r.current.vacancyLoss/r.current.grossRent)*100).toFixed(1):'0.0'}％`,yen(r.current.effectiveRent),yen(costs),signedYen(r.flow.available)]};
 }),[c.data,invalid]);
 const inflation=c.data!.portfolio.inflation,inflPeriods=inflation?.inflationPeriods;
 const commonSummary=inflPeriods?.length?inflPeriods.map((r,i)=>`${i+1}期間目／${periodLabel(r)}／管理費${r.managementEveryYears}年ごと＋${r.managementRate}％／修繕積立金${r.reserveEveryYears}年ごと＋${r.reserveRate}％`).join('、'):`管理費 毎年＋${inflation?.managementInflation??0}％／修繕積立金 毎年＋${inflation?.reserveInflation??0}％`;
 const capPeriod=rent.find(r=>rentUpperLimit(c.f.rent,r)!==null);
 const rentSummary=(r:typeof rent[number])=>r.value===0?'据え置き（変動なし）':`2年ごと${r.value>0?'＋':'−'}${r.mode==='amount'?`${Math.abs(r.value).toLocaleString('ja-JP')}円`:`${Math.abs(r.value)}％`}`;
 const rateSummary=(r:typeof rate[number])=>`${r.intervalMonths%12===0?`${r.intervalMonths/12}年`:`${r.intervalMonths}か月`}ごと${r.step>0?'＋':r.step<0?'−':'±'}${Math.abs(r.step)}ポイント`;
 const dialogRows=useMemo(()=>{
   if(!dialog)return[] as {year:number;value:string}[];
   const r=dialog.kind==='rent'?rent[dialog.index]:rate[dialog.index];if(!r)return[];
   const from=Math.max(r.startYear,s.startYear??2026),to=Math.min(r.endYear??from+9,from+19,(s.startYear??2026)+s.horizon-1);
   const rows:{year:number;value:string}[]=[];
   if(dialog.kind==='rent'){for(let y=from;y<=to;y++)rows.push({year:y,value:yen(scheduledRent(c.f.rent,y,{...s,rentPeriods:rent}))});}
   else{let base=finance.rate;const startYear=s.startYear??2026;for(let y=startYear;y<=to;y++){let jan=base;for(let m=0;m<12;m++){base=reviewBaseRate(base,rate,y,m,(y-startYear)*12+m).baseRate;if(m===0)jan=base;}if(y>=from)rows.push({year:y,value:`${jan.toFixed(2)}％（1月時点）`});}}
   return rows;
 },[dialog,rent,rate,s,c.f.rent,finance.rate]);
 return <Scenario24Frame name={c.f.name} scenario={scenario} saveStatus={c.error||(invalid?'入力エラーを修正すると自動保存します':c.dirty?'保存中':c.message||'保存済み')} onReload={c.reset} rent={c.f.rent.toLocaleString('ja-JP')} rate={String(finance.rate)} vacancy={String(finance.vacancy)} company={company?.name??'委託先未設定・共通融資条件を参照'}
  warning={invalid?<Note warning>{[saleError,periodError].filter(Boolean).join('／')||'入力値を確認してください。'}</Note>:undefined}
  trial={<div className="v2-grid three"><Input id="forecast.startYear" label="試算開始年" value={s.startYear} numeric optional integer min={1900} max={2300} unit="年" onChange={start}/><Input id="forecast.horizon" label="試算期間" value={s.horizon} numeric integer min={1} max={100} unit="年" onChange={v=>c.setSetting('horizon',v)}/><label className="v2-field"><span>編集中の予測</span><select aria-label="編集中の予測" value={shown} onChange={e=>{if(invalid||!c.save())return;const v=e.target.value as V2ResultForecast;c.setResultForecast(v);if(v!=='standard')c.edit('portfolio',p=>Object.assign(p,selectForecast(p,v,c.data!.projection)));}}><option value="optimistic">楽観</option><option value="standard">標準（何も変わらない場合）</option><option value="pessimistic">悲観</option></select><small>標準は表示用計算で、保存される予測は楽観・悲観のみです。切替は他の結果画面へ引き継がれます。</small></label></div>}
  sale={<div className="v2-grid two">
    <div><Input id="forecast.saleMonth.input" label="売却年月（月末）" type="month" value={sale} optional onChange={v=>{setSale(v);if(v==='')c.setSetting('saleAfterMonths',undefined);else{const n=forecastSaleMonths(v,s.startYear??2026);if(n!==undefined&&n>=1&&n<=600&&n<=s.horizon*12)c.setSetting('saleAfterMonths',n);}}}/><p>直接入力・年月選択で指定し、指定月の月末として扱います。未登録（空欄）の場合は既存仕様の試算最終月を使用します。</p></div>
    <div><Input id="forecast.saleCosts" label="売却諸費用" value={s.saleCosts} numeric optional max={100000000} unit="万円" onChange={v=>c.setSetting('saleCosts',v)}/><p>{s.saleCosts===undefined?'現在は未登録です。空欄のままでは未登録として扱い、0万円とは区別します。':s.saleCosts===0?'明示的な0万円として登録されています。未登録へ戻す場合は空欄にしてください。':'売却時にかかる諸費用を直接入力します。'}</p></div>
    <div><p>予測別の想定売却価格です。購入価格に対する割合で指定します。</p><Input id="forecast.salePriceRatio" label="想定売却価格（購入価格に対する割合）" value={s.salePriceRatio} numeric optional unit="％" onChange={v=>c.setSetting('salePriceRatio',v)}/><p>{s.salePriceRatio===undefined?'未登録のため既定の100％で換算しています。':'割合を変更すると右の金額換算へ反映されます。'}</p></div>
    <div><Field label="金額換算" value={String(Math.round(c.f.price*(s.salePriceRatio??100)/100*100)/100)} unit="万円" readOnly/><p>購入価格{yen(c.f.price*10000)}に対する換算額です。計算済みの参考値で、直接入力はできません。</p></div>
  </div>}
  schedules={<>
   <details className="v2-card v2-schedule-editor" open><summary><h2>家賃の変動スケジュール</h2>{scope}<span className="v2-schedule-summary">{rent.length?rent.map(r=>`${periodLabel(r)}／${rentSummary(r)}`).join('、'):'期間0件・家賃は据え置き'}</span></summary><div className="v2-schedule-body">
    <div className="v2-grid two"><Field label="登録月額家賃（空室反映前）" value={c.f.rent.toLocaleString('ja-JP')} unit="円／月" readOnly/><Field label="上限の算出月額" value={capPeriod?yen(rentUpperLimit(c.f.rent,capPeriod)!):'上限なし'} readOnly/></div>
    {rent.length===0&&<p>期間は0件です。家賃は登録月額のまま据え置かれます。</p>}
    {rent.map((r,i)=><Fold key={i} title={`期間${i+1} ${periodLabel(r)}／${rentSummary(r)}`} open><PeriodFields row={r} index={i} kind="rent" onChange={patch=>c.setSetting('rentPeriods',rent.map((x,j)=>i===j?{...x,...patch}:x))}/><div className="v2-schedule-actions"><Button onClick={()=>setDialog({kind:'rent',index:i})}>この期間の適用結果を確認</Button><Button onClick={()=>c.setSetting('rentPeriods',rent.filter((_,j)=>j!==i))}>家賃期間{i+1}を削除</Button></div></Fold>)}
    <Button disabled={rent.length>=100} onClick={()=>c.setSetting('rentPeriods',[...rent,{startYear:(rent.at(-1)?.endYear??s.startYear??2026)+1,endYear:null,mode:'percent',value:0}])}>家賃期間を追加</Button>
    {s.rentPeriods!==undefined&&<Button onClick={()=>c.setSetting('rentPeriods',undefined)}>登録済みの旧単一設定を使う</Button>}
    <p>各期間は開始年1月〜終了年12月です。改定は試算開始から2年ごとの1月で、期間が変わっても改定時期はリセットしません。割合は直前の月額家賃へ適用し、金額は改定のたびに加算します。0は据え置きです。終了年を空欄にすると終了なしとなり、その場合のみ上昇上限を指定できます（上限率0％は登録額、100％は2倍）。期間外は直前の家賃を維持し、期間同士は重ねられません。最大100期間です。</p>
   </div></details>
   <details className="v2-card v2-schedule-editor"><summary><h2>金利の変動スケジュール</h2>{scope}<span className="v2-schedule-summary">{rate.length?rate.map(r=>`${periodLabel(r)}／${rateSummary(r)}`).join('、'):'期間0件・基準金利を維持'}</span></summary><div className="v2-schedule-body">
    <Field label="基準金利" value={String(finance.rate)} unit="％" readOnly/>
    {rate.length===0&&<p>期間は0件です。基準金利のまま維持されます。</p>}
    {rate.map((r,i)=><Fold key={i} title={`期間${i+1} ${periodLabel(r)}／${rateSummary(r)}`} open><PeriodFields row={r} index={i} kind="rate" onChange={patch=>c.setSetting('ratePeriods',rate.map((x,j)=>i===j?{...x,...patch}:x))}/><div className="v2-schedule-actions"><Button onClick={()=>setDialog({kind:'rate',index:i})}>この期間の適用結果を確認</Button><Button onClick={()=>c.setSetting('ratePeriods',rate.filter((_,j)=>j!==i))}>金利期間{i+1}を削除</Button></div></Fold>)}
    <Button onClick={()=>c.setSetting('ratePeriods',[...rate,{startYear:(rate.at(-1)?.endYear??s.startYear??2026)+1,endYear:null,intervalMonths:24,step:0}])}>金利期間を追加</Button>
    {s.ratePeriods!==undefined&&<Button onClick={()=>c.setSetting('ratePeriods',undefined)}>登録済みの旧金利設定を使う</Button>}
    <p>基準金利は管理委託先共通で、ここでは基準値からの変動（ポイント）を指定します。購入計画でも同じ共通金利を参照します。各期間の開始年1月を基準に見直し間隔ごとに改定し、試算初月は基準金利のままです。見直し間隔は6〜600か月、1回の変動幅は−20〜20ポイントで、適用金利は0〜20％に制限されます。期間外・最終期間終了後は最後の金利を維持し、期間同士は重ねられません。終了年を空欄にすると終了なしです。</p>
   </div></details>
   {dialog&&<ScheduleResultDialog title={`${dialog.kind==='rent'?'家賃':'金利'}の適用結果`} subtitle={`${c.f.name}／${scenario}／期間${dialog.index+1}`} rows={dialogRows} unitLabel={dialog.kind==='rent'?'月額家賃':'適用金利'} onClose={()=>setDialog(null)}/>}
  </>}
  common={<><p>共通設定から参照中。物件の予測へ複製して保存しません。</p><p data-common-summary>{inflPeriods?.length?`${inflPeriods.length}期間`:'旧単一設定'}／{commonSummary}</p></>}
  comparison={<><div className="v2-data-table-scroll"><table className="v2-table"><thead><tr><th>条件・指標</th>{comparison.map(x=><th key={x.key}>{labels[x.key]}{shown===x.key&&<span className="v2-badge">編集中</span>}</th>)}</tr></thead><tbody>{['月額家賃','空室率','実効家賃収入','管理委託費を含む運営費','積立後CF／月'].map((label,i)=><tr key={label}><th>{label}</th>{comparison.map(x=><td key={x.key}>{x.values?x.values[i]:'—'}</td>)}</tr>)}</tbody></table></div>
   <p>試算開始時点の月額換算で、共通計算の結果をそのまま表示します。空室率は空室リスク分が月額家賃に占める割合です。標準は家賃・金利・費用の変動と空室リスクを除いた「何も変わらない場合」です。入力の保存状態と結果の計算状態は別です。</p>
   {comparison.some(x=>x.error)&&<p role="status">参照情報の不足・入力エラーのため算定できない予測があります：{comparison.filter(x=>x.error).map(x=>`${labels[x.key]}（${x.error}）`).join('、')}</p>}</>}
 />;
}
function ScheduleResultDialog({title,subtitle,rows,unitLabel,onClose}:{title:string;subtitle:string;rows:{year:number;value:string}[];unitLabel:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{ref.current?.showModal();},[]);
 return <dialog ref={ref} className="v2-schedule-dialog" aria-label={title} onCancel={e=>{e.preventDefault();onClose();}}>
  <div className="v2-schedule-dialog-heading"><h2>{title}</h2><button type="button" aria-label="適用結果を閉じる" onClick={onClose}>×</button></div>
  <p className="v2-muted">{subtitle}／共通計算のスケジュール関数による適用結果です。保存データは変更しません。</p>
  {rows.length?<div className="v2-data-table-scroll"><table className="v2-table" aria-label="適用結果の表"><thead><tr><th>年</th><th>{unitLabel}</th></tr></thead><tbody>{rows.map(r=><tr key={r.year}><th>{r.year}年</th><td>{r.value}</td></tr>)}</tbody></table></div>:<p>適用結果はありません。試算期間と期間の重なりを確認してください。</p>}
  <div className="v2-actions"><Button onClick={onClose}>閉じる</Button></div>
 </dialog>;
}
