'use client';
import './assessment.css';
import {useState,type ReactNode} from 'react';
import {PropertyInputTabs} from '../../common/navigation/PropertyInputTabs';
import {assessProperty,assessmentChecks,accountingChecks,documentItems,riskItems,amenityItems,costDrivers,type PropertyAssessment,type Review} from '../../../propertyAssessment';
import {propertyForecasts,selectedForecast} from '../../../portfolio';
import {Card,Heading,Button,Field,Note} from '../../common/ui/components';
import {useProperty} from '../../common/forms/PropertyDataPage';
import {Choice,Input,Check} from '../../common/ui/Inputs';
import {AssessmentFold,AssessmentText,FundingResultDialog} from './AssessmentFields';

const statuses=[['unknown','未確認'],['good','確認済み・問題なし'],['partial','一部確認・要改善'],['issue','懸念あり'],['na','対象外（理由必須）']] as const;
const presences=[['unknown','未確認'],['yes','あり・可'],['some','一部あり・条件付き'],['no','なし・不可']] as const;
const documentStatuses=[['unknown','未確認'],['verified','発行済み・写し等を確認'],['unseen','発行済みと説明・未閲覧'],['lost','紛失・代替資料を要確認'],['notIssued','未発行'],['pending','新築等で取得予定']] as const;
type Funding=NonNullable<PropertyAssessment['funding']>;
const fundingHints:Record<string,string>={startYear:'西暦1900〜2300、整数。基準年１月から計算します。',years:'整数１〜60年。未登録時の初期値は30年。',balance:'中古は基準年１月時点の残高、新築は初期基金（なければ０円）。未入力と０円は区別します。',annualContribution:'対象範囲に合わせた年間の積立収入を円で入力します。',increase:'０〜100％、小数可。',costInflation:'０〜100％、小数可。'};

export function AssessmentDataPage(){
 const c=useProperty();
 return <ConnectedAssessment key={c.entry.id}/>;
}
function ConnectedAssessment(){
 const c=useProperty(),a=c.f.assessment??{};
 const [open,setOpen]=useState<Record<string,boolean>>({basic:true});
 const [fundOpen,setFundOpen]=useState(false),[dialog,setDialog]=useState(false),[notice,setNotice]=useState('');
 const referenceYear=propertyForecasts(c.data!.portfolio,c.entry,c.data!.projection)[selectedForecast(c.entry)].startYear??2026;
 const f:Funding=a.funding??{basis:'building',startYear:referenceYear,years:30,increase:0,costInflation:0,complete:false,works:[]};
 const evaluation=assessProperty(a),forecast=evaluation.funding;
 const invalid=Object.values(c.invalid).some(Boolean),missing=f.balance===undefined||f.annualContribution===undefined;
 const outside=f.works.filter(w=>w.year<f.startYear||w.year>=f.startYear+f.years);
 const positive=f.works.some(w=>w.amount>0&&w.year>=f.startYear&&w.year<f.startYear+f.years);
 const fundingStatus=invalid?'入力エラー：資金計画を確認できません':missing?'未入力のため資金計画は未計算':outside.length?'計画期間外の工事があります':!positive?'評価期間内の有効な工事予定がありません':!f.complete?'資料と計画入力の確認が未完了です':'資金計画：入力済み・資料確認済み';
 function change(patch:Partial<PropertyAssessment>){c.set('assessment',{...a,...patch});}
 function record(group:'checks'|'risks',id:string,v:Review){change({[group]:{...a[group],[id]:v}});}
 function fund(patch:Partial<Funding>){change({funding:{...f,...patch,complete:patch.complete??false}});}
 const toggle=(id:string)=>setOpen(o=>({...o,[id]:!o[id]}));
 const section=(id:string,title:string,detail:string,children:ReactNode)=><AssessmentFold id={id} title={title} detail={detail} open={!!open[id]} onToggle={()=>toggle(id)}>{children}</AssessmentFold>;
 function review(group:'checks'|'risks',id:string,label:string,hint?:string){
  const r=a[group]?.[id]??{status:'unknown',note:''};
  return <div className="v2-assessment-review" key={id} data-review-id={id}><b>{label}</b>{hint&&<p className="v2-muted">{hint}</p>}<div className="v2-assessment-review-fields">
   <Choice id={`assessment.${group}.${id}.status`} label={`${label}の確認結果`} displayLabel="確認結果" value={r.status} options={statuses} onChange={status=>record(group,id,{...r,status})}/>
   <AssessmentText id={`assessment.${group}.${id}.note`} label={`${label}の根拠・メモ`} displayLabel={r.status==='na'?'根拠・メモ（対象外の理由は必須）':'根拠・メモ'} value={r.note} onChange={note=>record(group,id,{...r,note})}/>
  </div>{r.status==='na'&&(r.note?.trim()?<p className="v2-muted">対象外の理由を記録済みです。</p>:<Note warning><b>理由が未入力のため未確認扱い</b><p>理由を入力すると対象外として扱います。</p></Note>)}</div>;
 }
 const repair=assessmentChecks.filter(x=>x.group==='修繕');
 const unconfirmed=repair.filter(x=>{const r=a.checks?.[x.id];return !r||r.status==='unknown'||r.status==='na'&&!r.note?.trim();}).length;
 const imported=(c.f.repairEvents??[]).flatMap(e=>[{name:e.name,year:e.year,month:e.month,amount:e.amount},...(e.second?[{name:`${e.name}（２回目）`,year:e.second.year,month:e.second.month,amount:e.second.amount??e.amount}]:[])]);
 const allAbsent=costDrivers.every(([id])=>a.drivers?.[id]?.presence==='no');
 const reviewSummary=(group:'checks'|'risks',ids:readonly string[])=>{const rows=ids.map(id=>a[group]?.[id]);return `確認済み${rows.filter(r=>r?.status==='good').length}・一部確認${rows.filter(r=>r?.status==='partial').length}・未確認${rows.filter(r=>!r||r.status==='unknown'||r.status==='na'&&!r.note?.trim()).length}`;};
 return <div className="v2-assessment-page v2-assessment-connected">
  <Heading title="物件評価・書類" crumb={`登録物件 / ${c.f.name}`} description="収益性だけでは見えないリスクと、購入判断に必要な資料をまとめて確認します。" actions={<Button href="/v2">結果を確認</Button>}/>
  <PropertyInputTabs active="assessment" step={0}/>
  <Card><small className="v2-positive">選択中の物件</small><h2>{c.f.name}</h2><p className="v2-muted">この画面の評価・書類・資金計画は物件ごとに記録されます。</p>
   <div className="v2-grid two"><Field key={`score-${evaluation.score}`} label="修繕・管理の評価" value={evaluation.score===null?'未評価':evaluation.score.toFixed(1)+' / 10 点'} readOnly/><Field key={`coverage-${evaluation.coverage}`} label="確認率" value={evaluation.coverage.toFixed(1)+' ％'} readOnly/></div>
   <p className="v2-muted">評価点と確認率は保存済みの確認状態と長期資金計画から既存処理で算出します。</p><p className="v2-muted">既存の10点満点：修繕５点＋長期資金計画２点＋管理２点＋維持費の予算確認１点。未確認は加点せず、理由がある対象外の採点項目を分母から除いて10点換算します。</p>
  </Card>
  {invalid&&<div role="alert" className="v2-assessment-input-error">数値入力エラーがあります。入力内容は画面に保持しています。修正すると自動保存します。</div>}
  {evaluation.score===null&&!invalid&&<Note><b>未確認から入力を始められます</b><p>未確認の項目があっても保存できます。確認状態と根拠を記録してください。</p></Note>}
  {section('basic','評価の基本情報',`${a.lifecycle==='new'?'新築':a.lifecycle==='existing'?'中古':'状態未登録'}／資料確認日 ${a.checkedOn||'未入力'}・${a.evidence?.trim()?'出典入力済み':'出典未入力'}`,<>
   <div className="v2-grid two"><Choice label="評価する物件の状態" value={a.lifecycle} optional options={[["existing","中古（積立・修繕実績あり）"],["new","新築（積立実績なし・将来計画で確認）"]]} onChange={lifecycle=>change({lifecycle,checks:{...a.checks,collection:{status:'unknown',note:''},condition:{status:'unknown',note:''}}})}/><Input label="資料の確認日" value={a.checkedOn} type="date" onChange={checkedOn=>change({checkedOn})}/></div>
   <p className="v2-muted">新築／中古は評価の確認観点を切り替えます。建築年月は維持し、「滞納・初期基金」「修繕履歴・初回点検」の２評価を未確認に戻します。</p>
   <AssessmentText id="assessment.evidence" label="資料名・提供者・参照URLなど" value={a.evidence} onChange={evidence=>change({evidence})}/>
  </>)}
  {section('repair','修繕積立・長期修繕計画',`修繕５項目・うち${unconfirmed}項目未確認／長期資金計画 ${a.funding?fundingStatus:'未登録'}・工事予定${f.works.length}件`,<>
   {!fundOpen?<><h3>修繕の確認５項目</h3><p className="v2-muted">採点対象：問題なし１点、一部確認0.5点、懸念０点。対象外は理由が必要で、空欄の場合は未確認扱いです。</p>
    {repair.map(x=>review('checks',x.id,a.lifecycle==='new'&&'newLabel'in x?x.newLabel:x.label,x.hint))}
    <h3>長期資金計画</h3><p className="v2-muted">採点対象：２点。開いて基準年、残高、積立収入、工事予定を入力します。</p><Button onClick={()=>setFundOpen(true)}>長期資金計画を開く</Button>
   </>:<>
    <div className="v2-actions"><h3>長期資金計画</h3><Button disabled={invalid} onClick={()=>setFundOpen(false)}>修繕の確認５項目へ戻る</Button></div>
    <p className="v2-muted">採点対象：２点。売却後も含む建物の長期計画を評価します。入力は物件のキャッシュフローに自動加算されません。</p>
    <fieldset className="v2-assessment-basis"><legend>金額の対象範囲</legend>{([['building','管理組合・建物全体'],['property','この物件の所有者負担分']] as const).map(([basis,label])=><label key={basis} className={f.basis===basis?'selected':''}><input type="radio" name="assessment-basis" aria-label={label} value={basis} checked={f.basis===basis} onChange={()=>{if(basis===f.basis)return;fund({basis,balance:undefined,annualContribution:undefined,works:[]});setNotice('対象範囲を切り替え、期首残高・積立収入・工事予定・確認チェックをクリアしました。');}}/>{label}</label>)}</fieldset>
    <p className="v2-muted">一棟は一棟全体。対象範囲を切り替えると残高・積立収入・工事予定・確認チェックをクリアします。全体額と所有者分の自動按分は行いません。</p>
    {notice&&<Note><span role="status">{notice}</span></Note>}
    <div className="v2-grid two" key={f.basis}>{([['startYear','基準年',1900,2300,'年',false],['years','計画期間',1,60,'年',false],['balance','期首残高・初期基金',0,1e12,'円',true],['annualContribution','初年度の年間積立収入',0,1e12,'円',true],['increase','年間積立収入の毎年の増加率',0,100,'％',false],['costInflation','工事費の毎年の上昇率',0,100,'％',false]] as const).map(([key,label,min,max,unit,optional])=><div key={key}><Input id={`assessment.funding.${key}`} {...{label,min,max,unit,optional}} value={f[key]} numeric grouped={unit==='円'} integer={unit==='年'} onChange={v=>fund({[key]:v})}/><p className="v2-muted v2-assessment-input-hint">{fundingHints[key]}</p></div>)}</div>
    {f.basis==='property'&&<Note><b>②の個人修繕計画</b><p>初回・２回目の工事予定に置き換え、確認チェックを解除します。管理組合の公式計画は資料で別途確認してください。</p><Button disabled={!imported.length||imported.length>200} onClick={()=>{fund({works:imported.map(w=>({...w,id:crypto.randomUUID()}))});setNotice('②の個人修繕計画・初回／２回目へ置き換えました。');}}>②の個人修繕計画から置き換える</Button>{!imported.length&&<p>取り込み元の個人修繕計画がありません。</p>}{imported.length>200&&<p>取り込み対象が上限200件を超えています。個人修繕計画を確認してください。</p>}</Note>}
    <div className="v2-assessment-work-heading"><h3>工事予定</h3><span>{f.works.length}件登録 ／ 最大200件</span></div>
    {!f.works.length&&<Note><b>工事予定０件</b><p>０件のまま保持できます。有効な予定がない場合は資金計画の２点分は未確認です。</p></Note>}
    {f.works.map((w,i)=><div className="v2-assessment-work" key={w.id}><div className="v2-assessment-work-heading"><b>工事予定 {i+1}</b><button type="button" className="v2-assessment-delete" aria-label={`工事予定${i+1}を削除`} onClick={()=>fund({works:f.works.filter(r=>r.id!==w.id)})}>削除</button></div>
     <div className="v2-assessment-work-fields">{([['name','工事名'],['year','実施年'],['month','実施月'],['amount','基準年価格（円）']] as const).map(([key,label])=><Input key={key} id={`assessment.funding.works.${w.id}.${key}`} label={`工事予定${i+1} ${label}`} displayLabel={key==='amount'?'基準年価格':label} unit={key==='year'?'年':key==='month'?'月':key==='amount'?'円':''} value={w[key]} numeric={key!=='name'} grouped={key==='amount'} integer={key==='year'||key==='month'} min={key==='year'?1900:key==='month'?1:0} max={key==='year'?2300:key==='month'?12:1e12} onChange={v=>fund({works:f.works.map(r=>r.id===w.id?{...r,[key]:v}:r)})}/>)}</div>
     {(w.year<f.startYear||w.year>=f.startYear+f.years)&&<Note warning>計画期間外の工事です。期間は{f.startYear}年〜{f.startYear+f.years-1}年です。自動削除はしません。</Note>}
    </div>)}
    <Button disabled={f.works.length>=200} onClick={()=>fund({works:[...f.works,{id:crypto.randomUUID(),name:'',year:Math.min(2300,f.startYear+Math.min(14,f.years-1)),month:1,amount:0}]})}>＋ 工事予定を追加</Button>
    <p className="v2-muted">実施年1900〜2300、月１〜12の整数。金額は０〜1,000,000,000,000円。工事費は基準年価格を入力します。</p>
    <h3>資料と計画入力の確認</h3><Check id="assessment.funding.complete" label="現在の修繕積立金残高を踏まえた計画であると説明を受け、必要な工事・資金・増額根拠を資料で確認し、評価期間全体の計画を入力した" value={f.complete} onChange={complete=>fund({complete})}/>
    <p className="v2-muted">入力編集で確認チェックを解除します。チェックなし、期間内の正の工事予定なし、期間外工事ありでは２点分が未確認です。</p>
    <div className={invalid?'v2-assessment-input-error':'v2-assessment-status'}><Note warning={invalid||missing||!!outside.length}><b>{invalid||missing||outside.length?'⚠ ':'ⓘ '}{fundingStatus}</b>{forecast&&!invalid&&<p>最少残高 {Math.round(forecast.min).toLocaleString('ja-JP')}円／最初の不足 {forecast.shortage??'なし'}／期間外工事 {forecast.outside}件</p>}{missing&&<p>残高・積立収入が未登録のため未計算です。０円とは区別します。</p>}</Note></div>
    <p className="v2-muted">積立収入は各月均等、工事費は支払月へ計上。工事費は基準年価格から実施年まで上昇率を適用。運用益・借入・一時金は含みません。</p>
    <Button disabled={invalid||missing} onClick={()=>setDialog(true)}>計算結果を確認</Button>
   </>}
  </>)}
  {section('management','管理・会計・維持費の確認',`管理２項目・会計５項目・維持費９項目／${reviewSummary('checks',[...assessmentChecks.filter(x=>x.group==='管理'),...accountingChecks].map(x=>x.id))}`,<>
   <h3>管理の確認２項目</h3><p className="v2-muted">採点対象：問題なし１点、一部確認0.5点、懸念０点。対象外は理由が必要で、空欄の場合は未確認扱いです。</p>{assessmentChecks.filter(x=>x.group==='管理').map(x=>review('checks',x.id,x.label,x.hint))}
   <h3>会計・資金管理の詳細５項目</h3><p className="v2-muted">管理会計の判断根拠です。各項目に独立した確認結果と根拠を記録します。追加点はありません。対象外の理由が空欄なら未確認扱いです。</p>{accountingChecks.map(x=>review('checks',x.id,x.label,x.hint))}
   <h3>共用設備・敷地の維持費９項目</h3><p className="v2-muted">すべての有無を確認後、存在する設備のうち予算確認済みの割合を既存の１点分へ反映します。設備数では減点しません。「一部あり」も予算確認の対象です。</p><p className="v2-muted">「あり・可」「一部あり・条件付き」の場合に予算確認を表示します。有無を変更すると、その項目の予算確認を解除します。</p>
   {costDrivers.map(([id,label])=>{const r=a.drivers?.[id]??{presence:'unknown',budgeted:false};return <div className="v2-assessment-driver" key={id}><Choice label={label} value={r.presence} options={presences} onChange={presence=>change({drivers:{...a.drivers,[id]:{presence,budgeted:false}}})}/>{['yes','some'].includes(r.presence)&&<Check label={`${label}の予算確認`} displayLabel="維持・更新費を予算／修繕計画で確認済み" value={r.budgeted} onChange={budgeted=>change({drivers:{...a.drivers,[id]:{...r,budgeted}}})}/>}</div>;})}
   {allAbsent&&<Note>全設備の「なし」を確認済みです。維持費の予算確認は不要です。</Note>}
  </>)}
  {section('documents','書類・権利・災害リスク',`書類７区分・リスク７項目／書類確認済み${documentItems.filter(([id])=>a.documents?.[id]==='verified').length}・リスク${reviewSummary('risks',riskItems.map(([id])=>id))}（点数対象外）`,<>
   <h3>書類の確認状態７区分</h3><p className="v2-muted">発行と閲覧の状態を区別します。ファイルの添付は必須ではありません。</p><div className="v2-grid two">{documentItems.map(([id,label])=><Choice key={id} label={label} value={a.documents?.[id]??'unknown'} options={documentStatuses} onChange={v=>change({documents:{...a.documents,[id]:v}})}/>)}</div>
   <h3>権利・災害リスクの確認７項目</h3><p className="v2-muted">点数対象外。項目ごとに確認結果と根拠を記録できます。対象外の理由が空欄の場合は未確認扱いです。</p>{riskItems.map(([id,label])=>review('risks',id,label))}
  </>)}
  {section('amenities','賃貸検索の設備・入居条件',`26項目・点数対象外／条件付き${amenityItems.filter(([id])=>a.amenities?.[id]==='some').length}・未確認${amenityItems.filter(([id])=>!a.amenities?.[id]||a.amenities[id]==='unknown').length}`,<>
   <p className="v2-muted">住戸ごとに異なる一棟物件では「一部あり・条件付き」を選び、対象戸数を購入判断のメモへ記録します。</p>
   {([['水まわり・住戸内',0,9],['防犯・共用設備・通信',9,16],['収納・屋外・駐車',16,21],['入居条件・住戸位置',21,26]] as const).map(([label,start,end])=><section key={label}><h3>{label}</h3><p className="v2-muted">{end-start}項目</p><div className="v2-grid three">{amenityItems.slice(start,end).map(([id,text])=><Choice key={id} id={`assessment.amenities.${id}`} label={text} value={a.amenities?.[id]??'unknown'} options={presences} onChange={v=>change({amenities:{...a.amenities,[id]:v}})}/>)}</div></section>)}
  </>)}
  {section('notes','購入判断のメモ',a.notes?.trim()?'メモ入力済み':'未入力',<AssessmentText id="assessment.notes" label="購入判断のメモ・懸念点・設備の対象戸数" value={a.notes} onChange={notes=>change({notes})}/>)}
  <p className="v2-muted">変更はこの物件に自動保存されます。未確認の項目があっても保存できます。数値入力エラーは修正してください。</p>
  {dialog&&forecast&&<FundingResultDialog name={c.f.name} fund={f} forecast={forecast} onClose={()=>setDialog(false)}/>}
 </div>;
}

