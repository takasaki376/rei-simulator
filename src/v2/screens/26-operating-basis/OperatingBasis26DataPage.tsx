'use client';
import {MoneySummary} from '../../../MoneySummary';
import {PropertyResultBack} from "../../common/navigation/PropertyResultBack";
import {PropertyResultTabs} from "../../common/navigation/ResultTabs";
import {MoneyClassificationPanel} from "../../common/financial/MoneyClassificationPanel";
import {useMemo} from 'react';
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import {selectedManagementCompany} from "../../../portfolio";
import {Card,Heading,Note} from "../../common/ui/components";
import {Summary} from "../../common/ui/PreviewParts";
import {PreviewTable} from "../../common/route-entries/DetailPages";
import {useData} from "../../common/data/DataContext";
const yen=(n:number)=>Math.round(n).toLocaleString('ja-JP')+'円';
const signed=(n:number)=>(Math.round(n)>0?'+':'')+yen(n);
export function OperatingBasis26DataPage(){
 const c=useData(),data=c.data!,snapshot=useMemo(()=>calculateV2PropertyResults(data,Object.values(c.invalid).some(Boolean),c.resultForecast),[data,c.invalid,c.resultForecast]),r=snapshot.result,facts=data.portfolio.properties.find(x=>x.id===data.portfolio.selectedId)!.facts,company=selectedManagementCompany(data.portfolio);
 const costs=r?.current.costs,first=r?.holding[0]?.months[0];
 const labels:[string,string,string,string][]=[['management','管理組合の管理費','現金支出・経費','物件情報'],['reserve','管理組合の修繕積立金',r?.property.reserveDeductible?'現金支出・経費':'現金支出・必要経費に含めない設定','物件情報の税務条件'],['agency','管理委託費','現金支出・経費',company?`${company.name}：${company.managementMode==='percent'?`登録家賃の${company.managementRate}%`:`固定${yen(company.managementMonthly)}／月`}`:'物件情報・共通概算'],['accountant','税理士費用','現金支出・経費',company?`${company.name}の年額を月割り`:'物件情報・共通概算'],['tax','固定資産税','現金支出・経費','年額を12分割した月額目安'],['insurance','保険料','現金支出・経費','保険設定を月額換算'],['warranty','設備故障の保証料','現金支出・経費','メンテ・保証設定'],['other','その他費用','現金支出・内容別に確認','物件情報']];
 const rows=costs?labels.map(([key,label,tax,source])=>[label,yen(costs[key as keyof typeof costs]),yen(costs[key as keyof typeof costs]*12),tax,source]):[];
 if(r)rows.push(['合計',yen(r.current.totalCosts),yen(r.current.totalCosts*12),'ローン返済・内部積立を含まない','全明細を集計']);
 // F02: 月額3区分のシミュレーション増減合計（共通moneyRowsのsimulation列）を費目別に分ける。
 // 管理費には管理組合・委託・税理士・保証・その他の概算分を含め、5行合計が月額増減合計と一致する。
 const sim=(label:string)=>r?.moneyRows.find(x=>x.label===label)?.simulation??0;
 const simRows:[string,number,string,string][]=r?[
  ['家賃変動',sim('家賃収入（満額）'),'未確定の予測増減','試算開始時点は登録家賃基準'],
  ['空室',sim('空室リスク'),'実支払・必要経費ではない','空室リスクONの場合のみ控除'],
  ['管理費',sim('管理費（管理組合）')+sim('管理委託費')+sim('税理士費用')+sim('保証料')+sim('その他費用'),'未確定の概算分','管理組合・委託・税理士・保証・その他の概算分'],
  ['修繕積立金',sim('修繕積立金（管理組合）'),'未確定の概算分','管理組合の修繕積立金の概算分'],
  ['金利変動',sim('ローン利息')+sim('元金返済・その他の確定返済'),'未確定の予測増減','試算開始時点は登録金利基準'],
 ]:[];
 return <div className="v2-operating26"><PropertyResultBack name={facts.name}/><Heading title="毎月CF・運営費用の計算根拠" description="ローン返済・経費・内部積立を分けて、月々の手残りを確認します。"/><PropertyResultTabs active="operating-basis" forecast={r?.key} hideMoney/><Card title="収支3区分サマリー" className="v2-timeline-money"><MoneyClassificationPanel forecast={r?.key} signed showEmpty unavailable={!r?snapshot.error||'対象年の計算結果がありません。':undefined}/></Card>{snapshot.error&&<Note warning>{snapshot.error}</Note>}<Summary items={[["積立前の収支",r?signed(r.current.cf):'—',r?`${yen(r.current.grossRent)} − ${yen(r.current.vacancyLoss)}（空室リスク）− ${yen(r.current.totalCosts)} − ${yen(r.current.monthlyPayment)}`:'計算条件を確認してください'],['オーナーの内部積立',r?yen(r.flow.repairSaving):'—','管理組合への修繕積立金とは別'],['積立後に使える金額',r?signed(r.flow.available):'—',r?`${yen(r.current.cf)} − ${yen(r.flow.repairSaving)} / 税効果除く`:'—']]}/><MoneySummary value={r?.money??{confirmed:0,internal:0,simulation:0}} title="毎月の収支の３区分"/><Card title={`運営費用${r?yen(r.current.totalCosts):'—'}の内訳`} className="v2-operating26-costs"><Note>運営費用：管理組合への支払い・会社費用・保険・税金等。金額は予測込みの月額目安で、概算分は下のシミュレーション増減に含まれます。</Note><PreviewTable caption="運営費用の内訳" headers={['費目','月額平均','年額','現金・税務上の区分','設定元']} rows={rows}/></Card><Card title="運営費と分ける支払・資金確保" className="v2-operating26-separate"><Note>内部積立は支払いとは別の資金確保です。購入時の一時負担は通常月へ含めません。</Note><PreviewTable caption="運営費と分ける支払・資金確保" headers={['項目','月額','扱い','計算への反映']} rows={[
 ['空室リスク（予測上の控除）',r?yen(r.current.vacancyLoss):'—','実支払・必要経費ではない','ONの場合のみ収支予測から控除'],['ローン元金返済',first?yen(first.loanPrincipal):'—','負債の減少・必要経費ではない','CFから差し引く'],['支払利息',first?yen(first.loanInterest):'—','現金支出・必要経費','CF・PLへ反映'],['オーナーのメンテ積立',r?yen(r.flow.repairSaving):'—','手元現金の使途・必要経費ではない','積立後CFだけから差し引く'],['減価償却費',r?yen(r.current.depreciation/12):'—','現金支出を伴わない経費','PL・税効果へ反映、CFからは引かない']
 ]}/><h3 className="v2-operating26-sim-heading">シミュレーション増減（未確定）</h3><PreviewTable caption="シミュレーション増減（未確定）" headers={['項目','月額','扱い','計算への反映']} rows={[...simRows.map(([label,value,treatment,source])=>[label,signed(value),treatment,source]),...(r?[['合計',signed(r.money.simulation),'毎月の収支の３区分のシミュレーション増減','上記5行の合計']]:[])]}/></Card><p className="v2-muted v2-operating26-caption">試算開始時点の月額目安・年換算です。保険・固定資産税の実支払月、更新料、臨時メンテ費、本業の税効果は含みません。表示時に円へ丸めるため、内訳の表示額と合計に端数差が生じる場合があります。</p><footer className="v2-footer">試算は将来の収益を保証しません。保存済みの入力条件に基づく概算です。</footer></div>;
}
