'use client';
import {emptyMoney,addMoney,type MoneyTotals} from '../../../moneyClassification';
import {mergeClassifiedLines,type ClassifiedAmount} from '../../../classifiedCashFlows';
import {useEffect,useMemo,useState} from 'react';
import {ownerCostLabels,emptyOwnerCosts,type OwnerCostKey,type OwnerCostBreakdown} from "../../../ownerContributions";
import {investmentOutlay} from "../../../investmentOutlay";
import {MultiInvestmentDetailsCopyButton} from "../../../MultiInvestmentDetailsCopyButton";
import {usePlanResult} from "../../common/purchase-plan/PlanResultsDataPages";
import {useCostDesignState} from "../../common/preview/CostDesignPages";
import {Button,Card,Heading,Metric,Note,TextLink} from "../../common/ui/components";
import {PlanMoneySummary} from "../04-purchase-plan/PlanMoneySummary";

const palette=['#195c49','#244e58','#7fa1a9','#37715f','#4a7985','#ba8848','#919d68','#598675','#9e682e','#839096','#c3a06c','#7d9c85','#586068','#717d47','#bfc9c9','#a6b5b7'];
const order:OwnerCostKey[]=['initialDown','loanPrincipal','prepayment','initialClosing','loanInterest','reserve','tax','initialTax','management','repair','agency','initialOther','insurance','accountant','other','warranty'];
const fixture=Object.fromEntries(order.map((k,i)=>[k,[400,250,200,180,150,60,60,50,50,50,40,30,25,20,20,15][i]*10000])) as OwnerCostBreakdown;
const money=(n:number)=>(n/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円';
// 比較用表示だけの累計3区分サンプル。明細の区分合計と5カードの値を一致させる。
const previewMoneyLines=(scale:number):ClassifiedAmount[]=>[
 {kind:'confirmed',label:'家賃収入（登録家賃）',value:18000000*scale},
 {kind:'confirmed',label:'ローン元金（登録金利基準）',value:-4200000*scale},
 {kind:'confirmed',label:'購入時の初期自己負担',value:-1800000*scale},
 {kind:'internal',label:'内部メンテ積立（BSへ振替）',value:-1800000*scale},
 {kind:'simulation',label:'空室リスク（予測上の控除）',value:-900000*scale},
 {kind:'simulation',label:'金利予測による利息の増減',value:-1500000*scale},
];
export function Contributions45Page({preview=true}:{preview?:boolean}){
 const state=useCostDesignState(),actual=usePlanResult(),[year,setYear]=useState<number|null>(null),[category,setCategory]=useState<OwnerCostKey|null>(null),[menu,setMenu]=useState(false);
 useEffect(()=>{setYear(state.includes('2045')?2045:preview?2040:null);setCategory(state.includes('頭金の')?'initialDown':state.includes('ローン利息の')?'loanInterest':null);setMenu(state.includes('出力・'));},[state,preview]);
 const outlay=useMemo(()=>actual.result?investmentOutlay(actual.result.rows):[],[actual.result]);
 const shown=outlay.find(v=>v.calendarYear===year)??outlay.at(-1);
 const targetYear=preview?(year??2040):(shown?.calendarYear??year??null);
 const previewZero=preview&&state.includes('算定済み0円'),previewNoTarget=preview&&state.includes('集計対象なし');
 const pending=preview?/未算出|更新中|取得エラー|入力不足|未登録|入力エラー/.test(state):!actual.result;
 const breakdown=preview?(previewZero||previewNoTarget?emptyOwnerCosts():Object.fromEntries(Object.entries(fixture).map(([k,v])=>[k,v*(targetYear===2045?1.25:1)])) as OwnerCostBreakdown):(shown?.ownerBreakdown??emptyOwnerCosts());
 const owner=preview?Object.values(breakdown).reduce((n,v)=>n+v,0):(shown?.owner??0),transfers=preview?(previewZero||previewNoTarget?0:targetYear===2045?10000000:8000000):(shown?shown.withTransfers-shown.owner:0),total=preview?owner+transfers:(shown?.withTransfers??0);
 const purchases=preview?(pending||previewZero||previewNoTarget?[]:[{date:'2027/06',name:'中野レジデンス',amount:2000000,index:1},{date:'2030/04',name:'三軒茶屋ハイツ',amount:2400000,index:2},{date:'2035/01',name:'大宮ガーデン',amount:2200000,index:3}]):actual.result?.components.map((p,i)=>({date:p.choice.year+'/'+String(p.choice.month).padStart(2,'0'),name:p.name,amount:p.initial,index:i+1,year:p.choice.year})).filter(p=>p.year<=(targetYear??0))??[];
 // 集計対象なし（指定年までに購入も充当もない）と、対象はあるが算定済み0円を区別する。
 const noTarget=previewNoTarget||(!preview&&!!actual.result&&purchases.length===0&&owner===0&&transfers===0);
 const zero=previewZero||(!preview&&!pending&&!noTarget&&owner===0);
 const transferRows=preview?(pending||previewZero||previewNoTarget?[]:[['2035/10','中野レジデンス → 大宮ガーデン',money(8000000),'売却翌月に１回'],['未登録','資金元・返済先の設定なし','—','完済後の家賃収支からの充当／設定なし']]):actual.result?.prepayments.filter(p=>p.funding==='property'&&p.year<=(targetYear??0)&&p.amount>0).map(p=>{const setting=actual.plan?.prepayments?.find(e=>e.id===p.eventId);return [p.year+'/'+String(p.month).padStart(2,'0'),p.sourceName+' → '+p.targetName,money(p.amount),setting?.propertySource==='rent'?'完済後の家賃収支からの充当':setting?.propertySource==='scheduled'?'指定時期の利用可能な残高':'売却翌月に１回'];})??[];
 const items=order.map((key,i)=>({key,value:breakdown[key],label:ownerCostLabels[key],color:palette[i]})).filter(v=>v.value>0).sort((a,b)=>b.value-a.value);
 const amount=(n:number)=>pending?'—':money(n),name=preview?'段階購入・3物件プラン':actual.name;
 const error=preview?(state.includes('更新中')?'費目別内訳を更新中です。古い結果は表示しません。':state.includes('取得エラー')?'計算結果を取得できませんでした。':state.includes('入力エラー')?'集計年が対象期間外です。集計する年を確認してください。':state.includes('年未登録')?'集計年が未登録です。':state.includes('入力不足')?'入力不足です。購入年月の参照を確認してください。':'費目別内訳は未算出です。'):actual.error;
 const selected=category?items.find(v=>v.key===category):undefined;
 // 3区分は開始年から指定年末までの累計（2026-12-21決定）。年額として表示しない。
 const cumulativeRows=actual.result&&targetYear!==null?actual.result.rows.filter(r=>r.calendarYear<=targetYear):[];
 const moneyLines:ClassifiedAmount[]=preview
  ?(previewZero||previewNoTarget?[]:previewMoneyLines(targetYear===2045?1.25:1))
  :mergeClassifiedLines([],cumulativeRows.flatMap(r=>r.parts.flatMap(p=>p.moneyLines)));
 const moneyValue:MoneyTotals|undefined=pending?undefined:preview
  ?moneyLines.reduce((n,l)=>{n[l.kind]+=l.value;return n;},emptyMoney())
  :actual.result?cumulativeRows.reduce((n,r)=>addMoney(n,r.money),emptyMoney()):undefined;
 const startYear=preview?2026:actual.result?.startYear;
 const details=(title:string,children:React.ReactNode,open=false)=>{
  const kind=title.startsWith('資金源')?'source':title.startsWith('購入時')?'purchase':title.startsWith('物件から')?'transfers':'explanation';
  if(kind==='explanation')return <div className="v2-owner45-explanation" data-owner45-detail="explanation" key={title+state}>
   <b>オーナー拠出と物件間の資金充当を分けて集計</b>
   <p>家賃は元金、次に利息へ先に充当します。内部積立の資金移動をメンテ実費と二重に数えません。</p>
   <details open={open||state.includes('全明細')}>
    <summary>集計方法の説明を開く<span className="v2-owner45-closed-label">（閉じています）</span><span className="v2-owner45-open-label">（展開中）</span></summary>
    <div className="v2-owner45-explanation-body">{children}</div>
   </details>
  </div>;
  return <div className="v2-owner45-detail" data-owner45-detail={kind} key={title+state}>
   <details open={open||state.includes('全明細')}>
    <summary>{title}<span className="v2-owner45-closed-label">（閉じています）</span><span className="v2-owner45-open-label">（展開中）</span></summary>
    <div className="v2-owner45-detail-body">{children}</div>
   </details>
   <p className="v2-owner45-closed-hint">{kind==='source'?'オーナー '+amount(owner)+'／他物件 '+amount(transfers):kind==='purchase'?'購入時の現金支出はオーナー拠出の一部です。毎月の持ち出しと自己資金による繰上返済も費目別内訳に含まれます。':'資金元 → 返済先の向きを確認できます。オーナーの新たな現金拠出とは別の集計です。'}</p>
  </div>;
 };
 const table=(kind:string,headers:string[],rows:React.ReactNode[][],footer?:React.ReactNode[])=><div className="v2-owner45-detail-table" tabIndex={0} role="region" aria-label={kind==='purchase'?'購入時の自己負担明細':'物件間充当の参考明細'}><table data-owner45-table={kind}><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} data-label={headers[j]}>{cell}</td>)}</tr>)}{!rows.length&&<tr className="v2-owner45-table-empty"><td colSpan={headers.length}>{pending?'—':kind==='purchase'?'指定年までの購入時自己負担はありません。':'指定年までの実行済み物件間充当はありません。'}</td></tr>}</tbody>{footer&&<tfoot><tr>{footer.map((cell,i)=><td key={i} data-label={headers[i]}>{cell}</td>)}</tr></tfoot>}</table></div>;
 let position=0;
 return <div className="v2-owner45" data-owner45-state={preview?state:'saved'} data-owner45-zero={zero?'true':undefined} data-owner45-no-target={noTarget?'true':undefined}>
  <TextLink href="/v2/purchase-plan">← 購入計画へ戻る / {name}</TextLink>
  <Heading title="オーナー拠出の内訳" description="指定年末までのオーナー拠出を費目別に確認し、他物件からの充当とは分けて表示します。"/>
  <div className="v2-owner45-nav">
   <span className="v2-owner45-nav-year">指定年：{pending?'—':targetYear+'年末'}</span>
   <nav aria-label="購入計画の詳細">
    <TextLink href="/v2/purchase-plan/repayment-comparison">CF比較</TextLink>
    <TextLink href="/v2/purchase-plan/statements">年次・財務明細</TextLink>
    <TextLink href="/v2/purchase-plan/contributions" ariaCurrent="page">拠出内訳</TextLink>
    <TextLink href="/v2/purchase-plan/history">変更履歴</TextLink>
   </nav>
  </div>
  <PlanMoneySummary cumulative hideZeroLines value={moneyValue} lines={moneyLines} startYear={startYear} year={targetYear??undefined}/>
  <Card className="v2-owner45-plan-card" title={`${name}／使用予測：${preview?'標準（表示例）':actual.result?.forecast==='pessimistic'?'悲観':'楽観'}`}>
   <p>この購入計画／対象期間：{preview?'2026〜2056':actual.result?`${actual.result.startYear}〜${actual.result.endYear}`:'—'}年</p>
   <label className="v2-field v2-owner45-year">
    <span>集計する年</span>
    <span className="v2-owner45-year-control">
     <select key={String(targetYear??'')} aria-label="集計する年" defaultValue={preview&&state.includes('年未登録')?'':String(targetYear??'')} onChange={e=>{setYear(Number(e.target.value));setCategory(null);}}>
      {preview&&state.includes('年未登録')&&<option value="">未登録</option>}
      {(preview?Array.from({length:31},(_,i)=>2026+i):outlay.map(v=>v.calendarYear)).map(y=><option key={y} value={y}>{y}</option>)}
     </select>
     <span className="v2-owner45-year-unit">年末</span>
    </span>
   </label>
   <p>指定年の１年分ではなく、開始時から指定年末までの累計が対象です。購入計画の費目別内訳と同じ対象・凡例です。</p>
   <div className="v2-owner45-output">
    <button type="button" className="v2-button" aria-expanded={menu} onClick={()=>setMenu(!menu)}>出力・コピー</button>
    {menu&&<div className="v2-owner45-output-menu" role="region" aria-label="出力・コピー">
     {preview
      ?<><p>デザイン確認用です。実際のExcelコピーは行いません。PDF出力は追加しません。</p><Button href="/v2/export">出力の設定を見る</Button></>
      :actual.result
       ?<><p>全期間・全物件の年次明細をExcelへ貼り付けられる形式でコピーします。PDF出力は追加しません。</p><MultiInvestmentDetailsCopyButton result={actual.result} label="Excel用コピー"/></>
       :<p>{error||'計算結果が算出されるとExcelコピーができます。'}</p>}
     <Button onClick={()=>setMenu(false)}>閉じる</Button>
    </div>}
   </div>
  </Card>
  {pending&&<Note warning>{error}</Note>}
  {noTarget&&!pending&&<Note>指定年までの集計対象はありません。算定済み0円とは区別して表示しています。</Note>}
  <div className="v2-grid three v2-owner45-metrics">
   <Metric green label="オーナー拠出累計" value={amount(owner)} detail={noTarget&&!pending?'集計対象なし':`${targetYear??'—'}年末までの累計`}/>
   <Metric label="他物件からの充当" value={amount(transfers)} detail={noTarget&&!pending?'集計対象なし':`${targetYear??'—'}年末までの累計`}/>
   <Metric label="充当を含む累計" value={amount(total)} detail={noTarget&&!pending?'集計対象なし':`${targetYear??'—'}年末までの累計`}/>
  </div>
  <Card title={`${targetYear??'—'}年末までのオーナー拠出内訳`}>
   <p className="v2-owner45-scope">対象：オーナー拠出分のみ／他物件からの充当を含みません</p>
   {pending?<p>費目別の計算結果を確認できるまで円グラフを表示しません。</p>
    :owner<=0?<p className="v2-owner45-empty">{noTarget?"指定年までの集計対象はありません。":"この年までのオーナー拠出はありません。算定済み：0円"}</p>
    :<>
     <div className="v2-owner45-chart">
      <svg viewBox="0 0 260 260" role="img" aria-label={`${targetYear}年末までのオーナー拠出費目別割合`}>{items.map(item=>{const start=position;position+=item.value/owner*2*Math.PI;const point=(a:number)=>`${130+125*Math.cos(a)},${130+125*Math.sin(a)}`;const shared={fill:item.color,'data-category':item.key,tabIndex:0,role:'button','aria-label':`${item.label} ${money(item.value)} ${(item.value/owner*100).toFixed(1)}％`,onMouseEnter:()=>setCategory(item.key),onFocus:()=>setCategory(item.key),onClick:()=>setCategory(item.key),onKeyDown:(e:React.KeyboardEvent)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setCategory(item.key);}if(e.key==='Escape')setCategory(null);}};return item.value/owner>1-1e-10?<circle key={item.key} cx="130" cy="130" r="125" {...shared}/>:<path key={item.key} d={`M130,130 L${point(start)} A125,125 0 ${position-start>Math.PI?1:0} 1 ${point(position)} Z`} {...shared} stroke={category===item.key?'#233b32':undefined} strokeWidth="2"/>;})}<circle cx="130" cy="130" r="83" fill="white" pointerEvents="none"/></svg>
      <div className="v2-owner45-chart-total"><strong className="v2-big">{amount(owner)}</strong><h4>{targetYear}年末までのオーナー拠出累計</h4><p>上のサマリー「オーナー拠出累計」と同じ対象です。費目の金額が多い順に表示します。</p></div>
      {selected&&<div className="v2-owner45-selected" role="status"><b>{selected.label}</b><p>累計拠出額：{money(selected.value)}／割合：{(selected.value/owner*100).toFixed(1)}％</p><p>対象：{targetYear}年末まで／オーナー拠出のみ</p><Button onClick={()=>setCategory(null)}>選択を閉じる ×</Button></div>}
     </div>
     <p>費目・累計拠出額・割合／拠出額の多い順（画面04と同じ凡例）</p>
     <div className="v2-owner45-list">{items.map(item=><button key={item.key} data-category={item.key} aria-pressed={category===item.key} onClick={()=>setCategory(item.key)} onMouseEnter={()=>setCategory(item.key)} onFocus={()=>setCategory(item.key)}><span><i style={{background:item.color}}/>{item.label}</span><b>{money(item.value)}</b><small>{(item.value/owner*100).toFixed(1)}％</small></button>)}</div>
    </>}
   <p>家賃をローン元金、次にローン利息へ先に充当し、残りを運営費に充てた後の持ち出しを分類します。内部積立の資金移動をメンテ実費と二重には数えません。</p>
   <p>円の区分をホバー・タップ、またはキーボードで選択すると費目名・金額・割合を表示します。</p>
   <Button href="/v2/purchase-plan">購入計画の全体結果へ戻る →</Button>
  </Card>
  {details('資金源別の構成（オーナー／他物件）',<><p>オーナー {amount(owner)}／他物件 {amount(transfers)}</p>{!pending&&total>0?<><div className="v2-owner45-source-layout"><svg viewBox="0 0 210 210" className="v2-owner45-source-donut" role="img" aria-label={'オーナー '+(owner/total*100).toFixed(1)+'％／他物件 '+(transfers/total*100).toFixed(1)+'％'}><circle cx="105" cy="105" r="89" fill="none" stroke="#a6c2b0" strokeWidth="32"/><circle cx="105" cy="105" r="89" fill="none" stroke="#195c49" strokeWidth="32" pathLength="100" strokeDasharray={(owner/total*100)+' 100'} transform="rotate(-90 105 105)"/></svg><div className="v2-owner45-source-legend"><p><i style={{background:'#195c49'}}/><b>オーナー拠出：{amount(owner)}／{(owner/total*100).toFixed(1)}%</b></p><p><i style={{background:'#a6c2b0'}}/><b>他物件からの充当：{amount(transfers)}／{(transfers/total*100).toFixed(1)}%</b></p></div></div><div className="v2-owner45-source" role="img" aria-label={'充当を含む累計 '+amount(total)}><span style={{width:owner/total*100+'%'}}/></div></>:<p>{pending?'—':noTarget?'指定年までの集計対象はありません。':'指定年までの資金源別の構成はありません。算定済み：0円'}</p>}<p>２区分は資金源の構成です。費目別の円グラフとは異なる指標です。物件間移動を新たなオーナー拠出へ二重計上しません。</p></>,state.includes('資金源別'))}
  {details('購入時の自己負担明細',<><p>購入時の現金支出はオーナー拠出の一部です。毎月の持ち出しと自己資金による繰上返済も上の費目別内訳に含まれます。</p><h3>購入時の自己負担{preview?'（表示例）':''}</h3>{table('purchase',['購入時期','物件名','購入時の現金支出','区分'],purchases.map(p=>[p.date,p.name,amount(p.amount),p.index+'件目の初期自己負担']),pending?undefined:['合計','購入時の自己負担のみ',money(purchases.reduce((sum,p)=>sum+p.amount,0)),'オーナー拠出累計の全額ではありません'])}</>,state.includes('購入時の'))}
  {details('物件からの資金充当明細',<><p>資金元 → 返済先の向きを確認できます。オーナーの新たな現金拠出とは別の集計です。</p><h3>物件間充当の参考明細{preview?'（表示例）':''}</h3>{table('transfers',['実行月','資金元 → 返済先','金額','資金の種類'],transferRows)}<Button href="/v2/purchase-plan/transfers">資金充当の設定・計算根拠を見る →（42）</Button></>,state.includes('物件からの'))}
  <Note>{details('集計対象の説明を開く',<p>各物件・各月の家賃収入を元金、利息の順に充当し、残りを運営費へ金額比で配分した後の不足額を累計します。初期自己負担と自己資金繰上返済を含み、他物件からの充当は含めません。減価償却は現金支出ではありません。</p>,state.includes('全明細'))}</Note>
  <p>{preview?'表示例です。実データの明細・金額とは異なります。':'画面04と同じ共通計算済みの費目別累計を表示しています。'}</p>
 </div>;
}
