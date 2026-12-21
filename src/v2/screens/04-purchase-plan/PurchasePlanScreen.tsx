'use client';
import {useEffect,useState} from 'react';
import {propertyPurchaseChoice} from '../../../purchaseTerms';
import {PurchasePlanTabs} from '../../common/navigation/PurchasePlanTabs';
import {initialCash} from '../../../calculator';
import {propertyForecasts,selectedManagementCompany,withSharedFinance} from '../../../portfolio';
import type {SavedData} from '../../../v2DataStore';
import {purchasePropertyFacts,registeredPurchaseSaleDate,type PurchasePlan,type PurchaseChoice} from '../../../purchasePlan';
import {buildingAgeAt,buildingAgeText} from '../../../building';
import {calculateV2PurchaseResults} from '../../../v2PurchaseResults';
import {prepaymentSummary} from '../../../prepaymentTypes';
import {propertyDisplayOrder} from '../../../propertyDisplayOrder';
import {Button,Card,Heading,Note} from '../../common/ui/components';
import {Input} from '../../common/ui/Inputs';
import {useData} from '../../common/data/DataContext';
import {PurchasePlanResults,UnavailablePlanResults,planMoney,initialPlanResultView} from './PurchasePlanResults';
import {PlanChoice,PlanMonth} from './PurchasePlanInputs';

export function PurchasePlanScreen({data,selectedId,preview,state,invalid,saveError,saving,reset,edit,openProperty}:{data:SavedData;selectedId?:string;preview:boolean;state:string;invalid:boolean;saveError:string;saving:boolean;reset:()=>void;edit:(fn:(data:SavedData)=>void)=>void;openProperty:(id:string,target?:string)=>void}){
 const context=useData(),p=data.portfolio,plans=p.purchasePlans??[],selected=plans.find(x=>x.id===selectedId),plan=selected?.plan;
 const [unsupported,setUnsupported]=useState(false),[invalidDates,setInvalidDates]=useState<Record<string,boolean>>({});
 const [resultView,setResultView]=useState(()=>initialPlanResultView(state));
 const draftInvalid=(key:string,value:boolean)=>setInvalidDates(prev=>prev[key]===value?prev:{...prev,[key]:value});
 // Cancel stale work and hide the previous result as soon as inputs change.
 // Paint the pending state before running the existing synchronous calculation.
 const [snapshot,setSnapshot]=useState<{data:SavedData;plan:PurchasePlan|undefined;invalid:boolean;unsupported:boolean;calculation:ReturnType<typeof calculateV2PurchaseResults>}|null>(null);
 useEffect(()=>{
  let timer:ReturnType<typeof setTimeout>;
  const frame=requestAnimationFrame(()=>{timer=setTimeout(()=>setSnapshot({data,plan,invalid,unsupported,calculation:calculateV2PurchaseResults(data,unsupported&&plan?{...plan,forecast:'standard' as any}:plan,invalid)}),0);});
  return()=>{cancelAnimationFrame(frame);clearTimeout(timer);};
 },[data,plan,invalid,unsupported]);
 const current=snapshot?.data===data&&snapshot?.plan===plan&&snapshot?.invalid===invalid&&snapshot?.unsupported===unsupported;
 const calc=current?snapshot!.calculation:null,result=calc?.result??null;
 const props=propertyDisplayOrder(p).map(e=>[e.id,e.facts.name] as const);
 const change=(fn:(plan:PurchasePlan)=>void)=>edit(d=>{const entry=d.portfolio.purchasePlans!.find(x=>x.id===selectedId)!;fn(entry.plan);d.portfolio.purchasePlan=structuredClone(entry.plan);});
 const patch=(i:number,fields:Partial<PurchaseChoice>)=>change(q=>{q.items[i]={...q.items[i],...fields};});
 const name=(id:string)=>p.properties.find(e=>e.id===id)?.facts.name??'物件未登録';
 const create=(duplicate=false)=>edit(d=>{const id=crypto.randomUUID(),entry={id,name:duplicate?`${selected?.name??'プラン'} のコピー`:'新しい購入計画',plan:duplicate&&plan?structuredClone(plan):{forecast:'optimistic' as const,items:[]}};(d.portfolio.purchasePlans??=[]).push(entry);d.portfolio.selectedPurchasePlanId=id;d.portfolio.purchasePlan=structuredClone(entry.plan);});
 const conflict=/競合|別の|別画面|変更され/.test(saveError);
 const saveStatus=invalid?'入力内容を確認してください':conflict?'別の画面で変更されています':saveError?'保存できませんでした':saving?'保存中':'保存済み';
 const exports=<><Button href="/v2/export">Excel用コピー</Button><Button href="/v2/export">PDF出力</Button></>;
 const forcedState=preview?state:'';
 const unavailable=invalid||/入力エラー|入力不足/.test(forcedState)?'incomplete':forcedState.includes('結果更新中')||!current&&snapshot?'updating':forcedState.includes('結果未算出')||!current?'uncomputed':!plan?.items.length?'empty':'error';
 const errorMessage=invalid?'入力内容を確認してください。入力エラー中は結果を表示しません。':calc?.error??'';
 return <div className="v2-purchase04">
  <Heading crumb="ワークスペース / 購入計画" title="複数物件の購入計画" description="物件の購入時期と資金の充当先を決めて、全体の収支を確認します。"/>
  <div className="v2-plan-export v2-plan-export-top">{exports}</div><PurchasePlanTabs active="simulation" preview={preview}/>
  {preview&&<Note>デザイン確認用の架空データです。実データは変更しません。標準予測の計算接続は別課題です。</Note>}
  <Card><div className="v2-plan-selector"><PlanChoice label="編集中の購入プラン" value={selectedId} options={plans.map(x=>[x.id,x.name] as const)} onChange={id=>{setUnsupported(false);edit(d=>{d.portfolio.selectedPurchasePlanId=id;d.portfolio.purchasePlan=structuredClone(d.portfolio.purchasePlans!.find(x=>x.id===id)!.plan);});}}/><Button onClick={()=>create()}>＋ 新規作成</Button><Button disabled={!plan} onClick={()=>create(true)}>複製</Button><Button href="/v2/purchase-plan/plans">プラン管理 →</Button></div></Card>
  <Card className="v2-plan-save"><b className="v2-badge">この購入計画／{selected?.name??'未選択'}</b><p role="status" className={invalid||conflict?'v2-warning':saveError?'v2-plan-error':'v2-positive'}><strong>{saveStatus}</strong></p><p>{conflict?'別の画面で更新された内容を確認してください。':saveError?'入力中の内容は保持しています。保存先と入力内容を確認してください。':'変更は自動保存されます'}</p>{saveError&&<details><summary>保存状態の詳細</summary><p>{saveError}</p></details>}<Button onClick={reset}>保存済みデータを再読込</Button><p className="v2-muted">保存済みのプランを読み直す操作です。入力内容を保存するボタンではありません。</p></Card>
  {plan&&<>
   <Card title="プラン条件"><b className="v2-badge">この購入計画</b><PlanChoice label="使用する予測" value={unsupported?'standard':plan.forecast} options={[["optimistic","楽観"],["standard","標準（保存・計算接続は未対応）"],["pessimistic","悲観"]]} onChange={v=>{setUnsupported(v==='standard');if(v!=='standard')change(q=>{q.forecast=v as PurchasePlan['forecast'];});}}/>{unsupported&&<p className="v2-warning">標準はまだ保存・計算できません。登録済みの予測は変更していません。</p>}</Card>
   <div id="purchase-schedule"/><Card title="01 購入・売却の予定"><b className="v2-badge">この購入計画</b><p className="v2-muted">金利は１件目の条件を基準に、全物件へ同じ暦年月で適用します。</p>
    {plan.items.map((savedRow,i)=>{
     const entry=p.properties.find(e=>e.id===savedRow.propertyId),facts=entry?.facts,row=facts?propertyPurchaseChoice(facts,savedRow):savedRow;
     const settings=entry?propertyForecasts(p,entry,data.projection)[plan.forecast]:data.projection,effective=facts?purchasePropertyFacts(facts,row,data.projection.startYear??2026):null;
     const sale=row.saleDate??registeredPurchaseSaleDate(settings,row);
     const age=(year:number,month:number)=>buildingAgeText(year>=1900&&month>=1&&month<=12&&effective?buildingAgeAt(effective.constructionYear,year,effective.constructionMonth,month):undefined);
     const property=facts?withSharedFinance(facts,p.finance,selectedManagementCompany(p,row.propertyId),row.year,p.repairTargets):null;
     const money=row.initialCash??(property?initialCash(property):0),terms=facts?.purchaseTerms,cashFixed=terms?.initialCash!==undefined;
     const monthText=(y:number,m:number)=>y>=1900&&m>=1&&m<=12?`${y}年${m}月`:'未設定';
     const cashInput=<Input key={`${cashFixed}:${row.initialCash===null}`} id={`purchasePlan.items.${i}.initialCash`} label="初期自己負担" readOnly={cashFixed||row.initialCash===null} value={money/10000} numeric min={0} max={1e11} unit="万円" errors={{required:'初期自己負担を入力してください。',range:'初期自己負担は0以上で入力してください。'}} onChange={v=>patch(i,{initialCash:v*10000})}/>;
     return <details key={`${i}:${row.propertyId}`} className="v2-purchase04-property" open={preview?(state.includes('３物件')||!state.includes('折りたたみ')&&i===0):i===0}>
      <summary><b>{i+1}件目{i===0?'（金利条件の基準）':''}：{name(row.propertyId)}</b><div>購入時期<strong>{invalidDates[`${i}:buy`]?'未設定':monthText(row.year,row.month)}</strong><small>{invalidDates[`${i}:buy`]?'未判定':age(row.year,row.month)}（購入時点・参照）</small></div><div>売却時期<strong>{invalidDates[`${i}:sale`]&&row.saleDate?'未設定':monthText(sale.year,sale.month)+'末'}</strong><small>{invalidDates[`${i}:buy`]||invalidDates[`${i}:sale`]&&row.saleDate?'未判定':age(sale.year,sale.month)}（売却時点・参照）</small></div></summary>
      <div className="v2-form"><b className="v2-badge">この購入計画のみ／登録物件の条件は変更しません</b><PlanChoice label="購入する物件" value={row.propertyId} options={props} onChange={v=>patch(i,{propertyId:v})}/>
       <div className="v2-grid two v2-plan-dates"><div className="v2-form">
        {terms?<><Input label="購入日（購入時の確定値）" value={terms.date} readOnly/><small>日付の変更は購入時の条件から行います。</small></>:<><PlanMonth label="購入年月" year={row.year} month={row.month} registered={{year:facts?.acquisitionYear??data.projection.startYear??2026,month:facts?.acquisitionMonth??1}} onInvalidChange={value=>draftInvalid(`${i}:buy`,value)} onChange={(year,month)=>patch(i,{year,month})}/><small>この物件を購入する年月です。試算開始年月とは別です。</small></>}
        <Input label="購入時点の築年数" value={invalidDates[`${i}:buy`]?'未判定':age(row.year,row.month)} readOnly/>
       </div><div className="v2-form"><PlanChoice label="売却時期の指定方法" value={row.saleDate?'plan':'registered'} options={[["registered","登録済みの売却条件を使う"],["plan","この購入計画で指定する"]]} onChange={v=>patch(i,{saleDate:v==='plan'?sale:null})}/>
        {row.saleDate?<><PlanMonth sale onInvalidChange={value=>draftInvalid(`${i}:sale`,value)} label="売却年月（月末）" year={sale.year} month={sale.month} onChange={(year,month)=>patch(i,{saleDate:{year,month}})}/><Button onClick={()=>patch(i,{saleDate:null})}>売却時期を登録値に戻す</Button></>:<Input label="登録済みの売却年月（月末）" value={monthText(sale.year,sale.month)} readOnly/>}<Input label="売却時点の築年数" value={invalidDates[`${i}:buy`]||invalidDates[`${i}:sale`]&&row.saleDate?'未判定':age(sale.year,sale.month)} readOnly/>
       </div></div>
       {cashFixed?cashInput:<div className="v2-grid two"><PlanChoice label="初期自己負担の指定方法" value={row.initialCash===null?'registered':'manual'} options={[["registered","登録値を使う"],["manual","この購入計画で指定する"]]} onChange={v=>patch(i,{initialCash:v==='registered'?null:money})}/><div className="v2-form">{cashInput}{row.initialCash!==null&&<Button onClick={()=>patch(i,{initialCash:null})}>初期自己負担を登録値に戻す</Button>}</div></div>}
       <p className="v2-muted">この計画の初期自己負担を変更します。登録物件の頭金・借入額は変更しません。0円と登録値の参照は別の状態です。</p>
       {terms?<><Input label="購入時点の建物の想定" value="登録の建築年月を使う（購入時の確定情報を参照）" readOnly/>{terms.rate!==undefined?<Input label="金利（購入時の確定値）" value={terms.rate} unit="％" readOnly/>:<Input label="金利（登録条件を参照）" value={property?.rate} unit="％" readOnly/>}</>:<><PlanChoice label="購入時点の建物の想定" value={row.buildingAtPurchase??'registered'} options={[["registered","登録の建築年月を使う"],["sameAge","登録時と同じ築年数で購入"]]} onChange={v=>patch(i,{buildingAtPurchase:v as PurchaseChoice['buildingAtPurchase']})}/><p className="v2-muted">中古にも適用します。現在築10年の物件を10年後に購入する場合も、購入時を築10年とする想定です。</p><PlanChoice label="金利優遇" value={String(row.rateAdjustment??0)} options={Array.from({length:11},(_,j)=>[String(-j/10),j===0?'調整なし（0ポイント）':`−${(j/10).toFixed(1)}ポイント`] as const)} onChange={v=>patch(i,{rateAdjustment:Number(v)})}/></>}
       <div className="v2-plan-stack"><Button onClick={()=>openProperty(row.propertyId)}>この物件のシミュレーション結果を開く →</Button><Button href={`/v2/purchase-plan/property?propertyId=${encodeURIComponent(row.propertyId)}${preview?'&preview=design':''}`}>購入計画の物件条件を詳しく編集 →</Button><Button onClick={()=>change(q=>{q.items.splice(i,1);})}>「{name(row.propertyId)}」をこの計画から外す</Button><small>登録物件自体は削除されません。番号は入力順です。</small><Button onClick={()=>openProperty(row.propertyId,'/v2/purchase-conditions')}>購入時の条件を開く →</Button></div>
      </div>
     </details>;
    })}
    <div className="v2-plan-stack"><Button disabled={plan.items.length>=50||!p.properties.some(e=>!plan.items.some(i=>i.propertyId===e.id))} onClick={()=>change(q=>{const entry=p.properties.find(e=>!q.items.some(i=>i.propertyId===e.id));if(entry)q.items.push({propertyId:entry.id,year:entry.facts.acquisitionYear??data.projection.startYear??2026,month:entry.facts.acquisitionMonth??1,initialCash:null});})}>＋ この計画に物件を追加</Button></div>
   </Card>
   <Card title="02 繰上返済・物件間の資金充当"><b className="v2-badge">この購入計画／{selected?.name}</b>{!plan.prepayments?.length&&<p>繰上返済の設定はありません。</p>}
    {plan.prepayments?.map((payment,i)=>{
     const summary=result?prepaymentSummary(payment.id,result.prepayments):null,logs=summary?.logs,amount=summary?.total;
     return <section key={payment.id} className="v2-plan-payment"><b>繰上返済{i+1}／返済先：{name(payment.targetPropertyId)}</b><div className="v2-grid two"><div><p>資金元：{payment.funding==='owner'?'オーナーの追加資金':`${name(payment.sourcePropertyId??'')}／${payment.propertySource==='rent'?'完済後の家賃収支':'売却手取り'}`}</p><p className="v2-muted">{payment.funding==='owner'?`${payment.year}年${payment.month}月から${payment.repeat?'毎月':'１回'}`:payment.propertySource==='rent'?'資金元の完済翌月から売却前月まで毎月':payment.propertySource==='scheduled'?`${payment.year}年${payment.month}月`:'資金元の売却翌月に１回'}</p></div><p className="v2-positive">→ 返済先：{name(payment.targetPropertyId)}</p></div><Input label="充当額（全期間合計）" value={amount===undefined?'—':planMoney(amount)} readOnly/>{amount===undefined?<p className="v2-muted">未算出。実行条件と計算結果は詳細画面で確認します。</p>:amount===0&&!logs?.length?<p className="v2-warning">{payment.propertySource==='rent'?'資金元の完済後から売却前月まで、試算期間内に充当可能な家賃収支はありません。':'試算期間内に充当可能な資金はありません。'}</p>:logs?.filter(l=>l.amount===0).slice(0,2).map((l,j)=><p key={j} className="v2-warning">{l.year}年{l.month}月：{/売却/.test(l.reason??'')&&l.targetSaleDate&&l.targetSaleDate.year*12+l.targetSaleDate.month<l.year*12+l.month?'返済先は充当予定月より前に売却予定です。':l.reason||'充当可能額なし'}</p>)}</section>;
    })}<div className="v2-plan-stack"><Button href="/v2/purchase-plan/transfers">繰上返済・資金充当を設定 →（42）</Button><Button href="/v2/purchase-plan/transfers">内訳・計算根拠を見る →（42）</Button></div>
   </Card>
  </>}
  {result&&!invalid&&!/結果未算出|結果更新中|入力不足|入力エラー/.test(forcedState)?<PurchasePlanResults view={resultView} onViewChange={setResultView} key={selectedId} result={result} state={state} name={`${selected?.name}／使用予測：${plan?.forecast==='optimistic'?'楽観':'悲観'}`}/>:<UnavailablePlanResults status={unavailable} message={errorMessage} errors={invalid?Object.values(context.invalid).filter(Boolean):[]}/>}
  <nav className="v2-bottom-links v2-plan-footer">{[['statements#annual-list','年次一覧'],['statements','BS／PL／CF'],['repayment-comparison','繰上返済あり・なし比較'],['contributions','拠出の内訳'],['history','変更履歴']].map(([path,label])=><Button key={path} href={`/v2/purchase-plan/${path}`}>{label} →</Button>)}</nav>
  <div className="v2-plan-export v2-plan-export-bottom">{exports}</div>
 </div>;
}
