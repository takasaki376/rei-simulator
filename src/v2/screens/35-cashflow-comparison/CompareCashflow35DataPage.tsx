'use client';
import {ComparisonDetailFrame} from '../../common/comparison/ComparisonDetailFrame';
import {useRouter} from 'next/navigation';
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import {propertyDisplayOrder} from "../../../propertyDisplayOrder";
import {selectedManagementCompany,addProperty} from "../../../portfolio";
import {useData} from "../../common/data/DataContext";
import {Button,Note} from "../../common/ui/components";
import {DataCard,Footer,PageIntro} from "../../common/ui/PreviewParts";
import Link from 'next/link';
const yen=(n:number)=>(n>0?'+':n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('ja-JP')+'円';
const man=(n:number,signed=false)=>(n<0?'−':signed&&n>0?'+':'')+(Math.abs(n)/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円';
export function CompareCashflow35DataPage(){
 const c=useData(),data=c.data!,router=useRouter();
 const rows=propertyDisplayOrder(data.portfolio).map(entry=>({entry,company:selectedManagementCompany(data.portfolio,entry.id),...calculateV2PropertyResults({...data,portfolio:{...data.portfolio,selectedId:entry.id}})}));
 const open=(id:string)=>{if(c.selectProperty(id))router.push('/v2');};
 const name=(row:typeof rows[number])=><button className="v2-textlink v2-compare35-name" onClick={()=>open(row.entry.id)}><b>{row.entry.facts.name}<br/>{row.company?.name??'委託先未設定'}</b></button>;
 const negative=rows.filter(row=>row.result&&row.result.flow.available<0);
 return <ComparisonDetailFrame active="cashflow" description="各物件に登録した試算・売却条件で、手残りと出口の利益を比較します。"><div className="v2-compare35" data-compare35>
 <DataCard noteInsideScroll title="収支と売却条件" headers={['物件名・委託先','積立後CF / 月','初期自己負担','売却年月','想定売却価格','売却手取り','総損益']} rows={rows.map(row=>{const r=row.result;return [name(row),r?yen(r.flow.available):'—',r?man(r.initial):'—',r?`${r.sale.calendarYear}/${String(r.sale.month).padStart(2,'0')}`:'—',r?man(r.sale.salePrice):'—',r?man(r.sale.saleNetAfterTransferTax):'—',r?man(r.sale.saleProfitAfterTransferTax,true):'—'];})} note="見出しと物件名列を固定。総損益は共通計算の売却時損益を表示し、未払固定資産税も控除します。運用中の本業税効果は含めません。"/>
 {!rows.length&&<Note>登録物件がありません。</Note>}{rows.filter(row=>!row.result).map(row=><Note warning key={row.entry.id}>{row.entry.facts.name}：{row.error}</Note>)}
 {negative.length>0&&<Note warning><b>{negative.map(row=>`${row.entry.facts.name}は毎月${Math.abs(Math.round(row.result!.flow.available)).toLocaleString('ja-JP')}円の持ち出し`).join('／')}</b><p>売却時に利益があっても、運用中の現金支出は必要です。初期自己負担と合わせ、拠出可能額を確認してください。</p></Note>}
 <DataCard noteInsideScroll title="累計CFとの照合" headers={['物件名','売却時までの累計CF','売却手取り','初期自己負担','総損益']} rows={rows.map(row=>{const r=row.result;return [<button className="v2-textlink v2-compare35-name" onClick={()=>open(row.entry.id)} key={row.entry.id}><b>{row.entry.facts.name}</b></button>,r?man(r.sale.cumulative+r.initial,true):'—',r?man(r.sale.saleNetAfterTransferTax):'—',r?man(-r.initial):'—',r?man(r.sale.saleProfitAfterTransferTax,true):'—'];})}/>
 <div className="v2-actions"><Button primary disabled>購入計画への一括追加（接続待ち）</Button><Button href="/v2/export">出力・コピー</Button></div><p className="v2-comparison-footer">{rows.length}件の登録物件 / 委託先名順・同じ委託先内は登録順。各物件の登録済み売却時点までを表示します。</p></div></ComparisonDetailFrame>;
}
