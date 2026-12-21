'use client';
import {MoneySummary} from '../../../MoneySummary';
import {useMemo,useState} from 'react';
import {calculateV2PurchaseResults} from "../../../v2PurchaseResults";
import {investmentOutlay} from "../../../investmentOutlay";
import {Card,Heading,Button,Metric,Note,Select,TextLink,Footer} from "../ui/components";
import {PlanNav} from "../ui/PreviewParts";
import {useData} from "../data/DataContext";
export function usePlanResult(){const c=useData(),data=c.data,plans=data?.portfolio.purchasePlans??[],selected=plans.find(p=>p.id===data?.portfolio.selectedPurchasePlanId)??plans[0],plan=selected?.plan??data?.portfolio.purchasePlan;const calculated=useMemo(()=>data?calculateV2PurchaseResults(data,plan,Object.values(c.invalid).some(Boolean)):{result:null,error:'保存データを読み込んでください。'},[data,plan,c.invalid]);return {...calculated,name:selected?.name??'購入計画',plan};}
function PlanHeader({name,kind}:{name:string;kind:'comparison'|'statements'}){return <><Heading crumb={name} title={kind==='comparison'?'繰上返済あり・なしで比較':'購入計画の年次・財務明細'} description={kind==='comparison'?'同じ物件・購入・売却条件で、繰上返済の有無だけを比較します。':'全物件の合計と物件別のBS・PL・CFを同じ対象年で確認します。'}/><PlanNav active={kind==='comparison'?'repayment-comparison':'statements'}/><Button href="/v2/purchase-plan">購入計画を編集</Button></>;}
export function RepaymentComparisonDataPage(){
 const {result,error,name}=usePlanResult(),[year,setYear]=useState<number|null>(null),outlays=useMemo(()=>result?investmentOutlay(result.withoutPrepayment):[],[result]);
 const row=result?.rows.find(r=>r.calendarYear===year)??result?.rows.at(-1),index=row&&result?result.rows.indexOf(row):-1,without=result?.withoutPrepayment[index],withOutlay=result?investmentOutlay(result.rows)[index]:undefined,noOutlay=outlays[index];
 const man=(n:number)=>(n<0?'−':'')+(Math.abs(n)/10000).toLocaleString('ja-JP',{maximumFractionDigits:4})+'万円';
 const signed=(n:number)=>(n>0?'+':'')+man(n);
 return <div className="v2-compare43" data-plan-results="43"><TextLink href="/v2/purchase-plan">← 購入計画へ戻る / {name}</TextLink><Heading title="繰上返済あり・なしで比較" description="同じ購入・売却・家賃条件で、資金充当だけを切り替えた差を確認します。"/>
 <nav className="v2-detail-nav v2-plan-detail-nav" aria-label="購入計画の詳細">{row&&result&&<Select label="比較する年" value={String(row.calendarYear)} onChange={v=>setYear(Number(v))} options={result.rows.map(r=>({value:String(r.calendarYear),label:r.calendarYear+'年末'}))}/>}<TextLink href="/v2/purchase-plan/repayment-comparison">CF比較</TextLink><TextLink href="/v2/purchase-plan/statements">年次・財務明細</TextLink><TextLink href="/v2/purchase-plan/contributions">拠出内訳</TextLink><TextLink href="/v2/purchase-plan/history">変更履歴</TextLink><Button href="/v2/export">出力・コピー</Button></nav>
 {!result||!row||!without||!withOutlay||!noOutlay?<Note warning>{error||'対象年の比較データがありません。'}</Note>:<><div className="v2-grid three v2-detail-gap"><Metric green label="残債の差" value={signed(row.balance-without.balance)} detail={'あり '+man(row.balance)+' − なし '+man(without.balance)}/><Metric label="オーナー拠出累計" value={man(withOutlay.owner)} detail={'物件間充当は加えない／なし '+man(noOutlay.owner)}/><Metric label={row.calendarYear+'年の積立後CF'} value={signed(row.investmentCashFlow)} detail="初期自己負担を除く・本業税効果を除外"/></div>
 <MoneySummary value={row.money} title={row.calendarYear+'年の収支の３区分'}/><Card title={row.calendarYear+'年末の残債合計'}><div className="v2-balance-bars" role="img" aria-label={'繰上返済なし'+man(without.balance)+'、あり'+man(row.balance)}>{[["繰上返済なし",without.balance],["繰上返済あり",row.balance]].map(([label,n],i)=><div key={label} data-balance-case={i===0?'without':'with'}><strong>{man(Number(n))}</strong><i style={{height:Number(n)/Math.max(1,row.balance,without.balance)*150,background:i===0?'#a6c2b0':undefined}}/><p>{label}</p></div>)}</div></Card>
 <Card title="条件をそろえた比較"><div className="v2-detail-table" tabIndex={0} role="region" aria-label="繰上返済の比較明細"><table><thead><tr>{['指標','充当なし','充当あり','差・見方'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{[
 ['オーナー拠出累計',man(noOutlay.owner),man(withOutlay.owner),signed(withOutlay.owner-noOutlay.owner)],
 ['物件間の累計充当',man(noOutlay.withTransfers-noOutlay.owner),man(withOutlay.withTransfers-withOutlay.owner),'物件間で移動した資金'],
 ['他物件充当を含む累計',man(noOutlay.withTransfers),man(withOutlay.withTransfers),'オーナーの新たな拠出ではない'],
 [row.calendarYear+'年末の残債',man(without.balance),man(row.balance),signed(row.balance-without.balance)],
 ['当年の積立後CF',signed(without.investmentCashFlow),signed(row.investmentCashFlow),'初期自己負担を除く・売却収支を含む']
 ].map(cells=><tr key={cells[0]}>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div></Card>
 <Note><b>手元資金の増加と、残債の減少を取り違えません</b><p>物件間の資金充当は新たなオーナー拠出ではありません。返済額軽減型では翌月から通常返済額が減り、毎月CFに反映されます。設定がない場合、あり・なしの結果は一致します。</p></Note></>}
 <Footer/></div>;
}
export {PlanStatements44DataPage as PlanStatementsDataPage} from "../../screens/44-plan-statements/PlanStatements44DataPage";
