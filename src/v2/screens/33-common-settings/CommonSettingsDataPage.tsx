'use client';
import {useEffect,useRef,useState} from 'react';
import {latestBirthYear} from '../../../ageLabels';
import {deductionFields} from '../../../calculator';
import {inflatedCost,inflationPeriodErrors} from '../../../costInflation';
import {Button,Card,Heading,Note} from '../../common/ui/components';
import {useData} from '../../common/data/DataContext';
import {Check,Input} from '../../common/ui/Inputs';
import {RailwaySettings} from './RailwaySettings';

const yen=(v:number)=>Math.round(v).toLocaleString('ja-JP');
type Period={startYear:number;endYear:number|null;managementEveryYears:number;managementRate:number;reserveEveryYears:number;reserveRate:number};
const periodLabel=(r:Period)=>`${r.startYear}年〜${r.endYear===null?'終了なし':r.endYear+'年'}`;
const periodSummary=(r:Period)=>`管理費 ${r.managementEveryYears}年ごと ＋${r.managementRate}％ ／ 修繕積立金 ${r.reserveEveryYears}年ごと ＋${r.reserveRate}％`;

export function CommonDataPage(){
 const [tab,setTab]=useState('common');
 const c=useData(),d=c.data!,q=d.profile,portfolio=d.portfolio;
 const propertyCount=portfolio.properties.length;
 const invalidCount=Object.values(c.invalid).filter(Boolean).length;
 const set=(key:string,v:any)=>c.edit('profile',q=>{if(v===undefined)delete q[key];else q[key]=v;q.saved=true;});
 const legacy=q.deductionItems?.legacy??{income:0,resident:0};
 const showLegacy=legacy.income>0||legacy.resident>0;
 const visible=deductionFields.filter(f=>f.key!=='legacy'||showLegacy);
 const deductionTotal=(kind:'income'|'resident')=>visible.reduce((sum,f)=>{
   const value=q.deductionItems?.[f.key]??{income:0,resident:0};
   if(kind==='resident'&&f.key==='donation')return sum;
   return sum+(f.shared?value.income:value[kind]);
 },0);
 const changeDeduction=(key:string,shared:boolean,tax:'income'|'resident',v:number)=>c.edit('profile',q=>{
   q.deductionItems??={};
   const old=q.deductionItems[key]??{income:0,resident:0};
   q.deductionItems[key]={...old,[tax]:v,...(shared?{income:v,resident:v}:{})};
   q.saved=true;
 });
 return <div className="v2-settings33">
  <p className="v2-crumb">ワークスペース / 共通設定</p>
  <div role="tablist" aria-label="共通設定の分類" className="v2-settings33-tabs">
   <button className="v2-button" role="tab" aria-selected={tab==='common'} onClick={()=>setTab('common')}>収入・税金・共通条件</button>
   <button className="v2-button" role="tab" aria-selected={tab==='railway'} onClick={()=>setTab('railway')}>路線・駅</button>
  </div>
  <Heading title="共通設定" description="収入と所得控除を税別に入力し、すべての物件で共通の条件として使用します。"/>
  <Note><b>全物件共通 / 保存時に{propertyCount}物件を再計算</b>
   <p>給与・副業・控除・源泉徴収税額は税効果へ、共通インフレは費用予測へ、NISA利回りは比較画面へ反映します。</p></Note>
  <div className={`v2-settings-banner ${invalidCount?'error':showLegacy?'warning':''}`} role={invalidCount?'alert':'status'}>
   {invalidCount?<><b>入力内容を{invalidCount}か所確認してください</b>　エラーのある欄の近くに修正内容を表示します。修正するまで自動保存しません。</>
    :showLegacy?<><b>未分類の引継ぎ額あり</b>　旧合計を保持しています。住民税の引継ぎ額は所得税から自動換算しません。</>
    :<><b>{c.error||(c.dirty?'自動保存中':c.message||'保存済みの共通設定')}</b>　変更は自動保存されます。</>}
  </div>
  {tab==='railway'?<RailwaySettings/>:<>
  <Card title="収入・税務情報 / 年額">
   <div className="v2-grid two">
    <Input id="profile.salary" label="給与年収（額面）" displayLabel="給与収入" value={q.salary} numeric grouped unit="万円／年" hint="源泉徴収票の支払金額を万円で入力" onChange={v=>set('salary',v)}/>
    <Input id="profile.withheld" label="源泉徴収税額（所得税）" displayLabel="源泉徴収税額" value={q.withheld} numeric grouped unit="円／年" hint="源泉徴収票の「源泉徴収税額」を入力" onChange={v=>set('withheld',v)}/>
   </div>
   <div className="v2-settings-income">
    <Input id="profile.sideRevenue" label="副業の年間売上" value={q.sideRevenue} numeric grouped unit="万円／年" onChange={v=>set('sideRevenue',v)}/>
    <Input id="profile.sideCosts" label="副業の年間経費" value={q.sideCosts} numeric grouped unit="万円／年" onChange={v=>set('sideCosts',v)}/>
    <Input label="副業所得 自動計算" value={yen(((q.sideRevenue??0)-(q.sideCosts??0))*10000)} readOnly unit="円／年" hint="年間売上 − 年間経費（万円入力を円へ換算）"/>
   </div>
   <div className="v2-settings-income">
    <Input id="profile.birthYear" label="生まれ年" value={q.birthYear} numeric optional integer min={1900} max={latestBirthYear} unit="年" onChange={v=>set('birthYear',v)}/>
    <div className="v2-settings-basis"><b>給与所得控除・基礎控除は別途自動計算</b>
     <p>項目別の所得控除には含めません。既存の計算仕様を引き継ぎます。</p></div>
   </div>
  </Card>
  <Card title="所得から差し引かれる金額">
   <p className="v2-muted">確定申告書第一表などに記載された控除額を円単位で入力してください。該当しない項目は0円です。基礎控除と給与所得控除は別途自動計算するため、ここには含めません。</p>
   <Note><b>住民税欄の確認方法</b><p>納税通知書などの所得控除欄を確認してください。所得税の控除額から一律には換算しません。</p></Note>
   <p className="v2-muted">白：編集可能　　淡いグリーン：自動計算・同額参照（読み取り専用）　　グレー：試算対象外</p>
   {showLegacy&&<Note warning><b>未分類は、引継ぎ額があるときだけ表示</b><p>住民税の額を所得税から一律に換算せず、元の設定を確認して入力します。各項目へ振り分けた金額は未分類から減らし、二重計上を避けてください。</p></Note>}
   <div className="v2-tax-head"><b>申告書の項目</b><b>所得税（円／年）</b><b>住民税（円／年）</b></div>
   {visible.map(f=>{
     const value=q.deductionItems?.[f.key]??{income:0,resident:0};
     return <div className={`v2-tax-row ${f.key==='legacy'?'legacy':''}`} key={f.key}>
      <div><b>{f.label}</b><p>{f.hint}</p></div>
      <Input id={`profile.deductionItems.${f.key}.income`} label={`${f.label}（所得税）`} displayLabel={`${f.label} 所得税`} numeric grouped value={value.income} unit="円" onChange={v=>changeDeduction(f.key,f.shared,'income',v)}/>
      {f.key==='donation'
       ?<Input label={`${f.label}（住民税）`} displayLabel={`${f.label} 住民税`} value="—" readOnly unit="円" hint="住民税の寄附金税額控除は試算対象外"/>
       :f.shared
        ?<Input label={`${f.label}（住民税）`} displayLabel={`${f.label} 住民税`} value={yen(value.income)} readOnly unit="円" hint="所得税と共通"/>
        :<Input id={`profile.deductionItems.${f.key}.resident`} label={`${f.label}（住民税）`} displayLabel={`${f.label} 住民税`} numeric grouped value={value.resident} unit="円" onChange={v=>changeDeduction(f.key,f.shared,'resident',v)}/>}
     </div>;
   })}
   <div className="v2-tax-row v2-tax-total">
    <div><b>控除合計</b><p>基礎控除を除く{showLegacy?'（未分類の引継ぎ額を含む）':''}</p></div>
    <Input label="所得税の控除合計" value={yen(deductionTotal('income'))} readOnly unit="円／年"/>
    <Input label="住民税の控除合計" value={yen(deductionTotal('resident'))} readOnly unit="円／年" hint="寄附金控除は住民税側に含めません"/>
   </div>
   <div className="v2-settings-basis">
    <b>不動産以外の課税所得は、所得税と住民税を分けて確認</b>
    <p>所得税：給与収入 − 給与所得控除 ＋ 副業所得 − 所得税の控除合計 − 所得税の基礎控除</p>
    <p>住民税：給与収入 − 給与所得控除 ＋ 副業所得 − 住民税の控除合計 − 住民税の基礎控除</p>
    <p>給与所得控除・基礎控除は既存のルールで別途自動計算します。この画面で新しい税制判断や控除額の算定は追加しません。</p>
   </div>
  </Card>
  <CommonInflationFields/>
  <Card title="共通の投資比較条件">
   <div className="v2-grid two">
    <Input id="portfolio.nisaReturn" label="NISAの想定利回り" numeric grouped min={-99} max={100} value={portfolio.nisaReturn} optional unit="％／年" hint="全物件共通。比較画面へ反映します" onChange={v=>c.edit('portfolio',p=>{if(v===undefined)delete p.nisaReturn;else p.nisaReturn=v;})}/>
   </div>
  </Card>
  <Card title="共通メンテ対象">
   <p className="v2-muted">エアコン・給湯器等の基準費用を管理。台数・保証・内部積立は物件ごとの設定です。</p>
   <Button href="/v2/settings/maintenance-master">共通メンテ対象マスターを開く</Button>
  </Card>
  <Note><b>保存前に確認</b><p>全物件・楽観／悲観・全購入プランで共通です。変更は自動保存され、管理組合へ支払う管理費・修繕積立金の改定条件は対象の費用予測へ反映されます。</p></Note>
  </>}
 </div>;
}

export function CommonInflationFields(){
 const c=useData(),s=c.data!.portfolio.inflation;
 const periods=(s?.inflationPeriods??[]) as Period[];
 const errors=inflationPeriodErrors(s?.inflationPeriods);
 const [dialog,setDialog]=useState<number|null>(null);
 useEffect(()=>{c.report('inflation.periods',errors.join('／'));return()=>c.report('inflation.periods','');},[errors.join('／')]);
 const set=(key:string,v:any)=>c.edit('portfolio',p=>{p.inflation??={managementInflation:0,reserveInflation:0};p.inflation[key]=v;});
 const patch=(i:number,p:Partial<Period>)=>set('inflationPeriods',periods.map((r,j)=>j===i?{...r,...p}:r));
 return <details className="v2-card v2-schedule-editor" open>
  <summary><h2>管理費・修繕積立金の改定スケジュール</h2>
   <b className="v2-positive">全物件・楽観／悲観・全購入プランで共通</b>
   <p className="v2-schedule-collapsed v2-muted">{periods.length?periods.map(r=>`${periodLabel(r)}／${periodSummary(r)}`).join('、'):'旧単一設定を使用中（期間の設定はありません）'}</p>
  </summary>
  <div className="v2-schedule-body">
   <div className="v2-grid two">
    <Input id="inflation.managementInflation" label="管理費の毎年の上昇率（旧単一設定）" value={s?.managementInflation??0} numeric grouped max={100} unit="％" hint={periods.length?'期間スケジュール使用中は参照のみ（旧設定へ戻すと適用）':'毎年この率で上昇します'} onChange={v=>set('managementInflation',v)}/>
    <Input id="inflation.reserveInflation" label="修繕積立金の毎年の上昇率（旧単一設定）" value={s?.reserveInflation??0} numeric grouped max={100} unit="％" hint={periods.length?'期間スケジュール使用中は参照のみ（旧設定へ戻すと適用）':'毎年この率で上昇します'} onChange={v=>set('reserveInflation',v)}/>
   </div>
   {periods.map((row,i)=><details className={`v2-schedule-period ${errors.length?'invalid':''}`} key={i} open>
     <summary><b>期間 {i+1}　{periodLabel(row)}</b><span className="v2-positive">{periodSummary(row)}</span></summary>
     <div className="v2-schedule-period-fields">
      <div className="v2-grid two">
       <Input id={`inflation.${i}.startYear`} label={`費用期間${i+1} 開始年`} value={row.startYear} numeric integer min={1900} max={2300} unit="年" onChange={v=>patch(i,{startYear:v})}/>
       <Input id={`inflation.${i}.endYear`} label={`費用期間${i+1} 終了年（空欄は終了なし）`} displayLabel={`費用期間${i+1} 終了年`} value={row.endYear??undefined} numeric integer optional min={1900} max={2300} unit="年" hint={row.endYear===null?'終了なし':undefined} onChange={v=>patch(i,{endYear:v??null})}/>
      </div>
      <Check label={`費用期間${i+1} 終了年を設けない`} displayLabel="終了年を設けない" value={row.endYear===null} onChange={v=>patch(i,{endYear:v?null:row.startYear})}/>
      <div className="v2-grid two">
       <Input label={`費用期間${i+1} 管理費の改定間隔`} value={row.managementEveryYears} numeric grouped integer min={1} max={50} unit="年ごと" onChange={v=>patch(i,{managementEveryYears:v})}/>
       <Input label={`費用期間${i+1} 管理費の上昇率`} value={row.managementRate} numeric grouped min={0} max={100} unit="％" onChange={v=>patch(i,{managementRate:v})}/>
       <Input label={`費用期間${i+1} 修繕積立金の改定間隔`} value={row.reserveEveryYears} numeric grouped integer min={1} max={50} unit="年ごと" onChange={v=>patch(i,{reserveEveryYears:v})}/>
       <Input label={`費用期間${i+1} 修繕積立金の上昇率`} value={row.reserveRate} numeric grouped min={0} max={100} unit="％" onChange={v=>patch(i,{reserveRate:v})}/>
      </div>
      {errors.length>0&&<div className="v2-schedule-error" role="alert">{errors.map(e=><p key={e}>{e}</p>)}</div>}
     </div>
     <div className="v2-schedule-period-bottom">
      <Button onClick={()=>setDialog(i)}>この期間の適用結果を確認</Button>
      <Button onClick={()=>set('inflationPeriods',periods.filter((_,j)=>i!==j))}>費用期間 {i+1}を削除</Button>
     </div>
    </details>)}
   <div className="v2-actions">
    <Button disabled={periods.length>=100} onClick={()=>{const rows=periods.map(r=>({...r})),last=rows.at(-1);if(last&&last.endYear===null)last.endYear=last.startYear+3;set('inflationPeriods',[...rows,{startYear:(rows.at(-1)?.endYear??2025)+1,endYear:null,managementEveryYears:1,managementRate:0,reserveEveryYears:1,reserveRate:0}]);}}>費用期間を追加</Button>
    {s?.inflationPeriods!==undefined&&<Button onClick={()=>c.edit('portfolio',p=>{delete p.inflation.inflationPeriods;})}>旧単一設定を使う</Button>}
    <small className="v2-muted">最大100期間・年1900〜2300・間隔1〜50年・上昇率0〜100％</small>
   </div>
   <p className="v2-muted">対象は管理組合へ支払う管理費と修繕積立金です。管理委託費、内部メンテ積立、修繕単価、故障保証料は対象外。各期間の開始年を起点とした間隔ごとの1月に適用します（2026年開始・5年ごと10％なら2031年に1.1倍、2036年に1.21倍）。期間切替の開始年にも新しい上昇率で改定し、試算初年・購入年は登録額で開始します。途中購入後も共通の暦年の改定時期に従い、期間外は直前の金額を維持します。</p>
   <p className="v2-muted">終了年は開始年以上。期間はこのスケジュール内で重複できません。終了なしにすると、以降の期間と重なります。</p>
  </div>
  {dialog!==null&&periods[dialog]&&<InflationDialog index={dialog} row={periods[dialog]} settings={s} errors={errors} onClose={()=>setDialog(null)}/>}
 </details>;
}

function InflationDialog({index,row,settings,errors,onClose}:{index:number;row:Period;settings:any;errors:string[];onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const prev=document.activeElement as HTMLElement|null;ref.current?.showModal();return()=>{ref.current?.close();prev?.focus();};},[]);
 const from=row.startYear,to=Math.min(row.endYear??from+19,from+19);
 const years=Array.from({length:Math.max(0,to-from+1)},(_,i)=>from+i);
 const factor=(kind:'management'|'reserve',year:number)=>inflatedCost(10000,kind,year,from,settings)/10000;
 return <dialog ref={ref} className="v2-schedule-dialog" aria-label="費用の適用結果" onCancel={e=>{e.preventDefault();onClose();}}>
  <div className="v2-schedule-dialog-heading"><h2>費用の適用結果</h2><button type="button" aria-label="適用結果を閉じる" onClick={onClose}>×</button></div>
  <p className="v2-muted">全物件共通 ／ 期間{index+1}（{periodLabel(row)}）／ {periodSummary(row)}</p>
  {errors.length?<div className="v2-schedule-error" role="alert"><b>適用結果を表示できません</b>{errors.map(e=><p key={e}>{e}</p>)}</div>
  :<><p className="v2-muted">期間開始年を基準額（1.00倍）とした改定倍率です。実際の適用は共通計算が試算開始年・購入年に合わせて行います。</p>
   <div className="v2-schedule-preview-table" tabIndex={0} role="region" aria-label="適用結果の表">
    <table><thead><tr><th scope="col">適用年</th><th scope="col">管理費 改定倍率</th><th scope="col">修繕積立金 改定倍率</th></tr></thead>
    <tbody>{years.map(y=><tr key={y}><td>{y}年1月</td><td>{factor('management',y).toFixed(2)}倍</td><td>{factor('reserve',y).toFixed(2)}倍</td></tr>)}</tbody></table>
   </div></>}
  <div className="v2-actions"><Button onClick={onClose}>閉じる</Button></div>
 </dialog>;
}
