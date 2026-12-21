'use client';
import {PurchasePlanTabs} from '../navigation/PurchasePlanTabs';
import {useState} from 'react';
import {Button,Card,Field,Note,Select,TextLink} from "../ui/components";
import {DataCard,Footer,PlanIntro,PlanNav,Summary,sampleNames} from "../ui/PreviewParts";

export {PlanManagement40Preview as PlanManagementPage} from "../../screens/40-plan-management/PlanManagement40Page";
export {PlanProperty41Preview as PlanPropertyPage} from "../../screens/41-plan-property/PlanProperty41Page";

export {PrepaymentDesignPage as TransferSettingsPage} from "../../screens/42-prepayment/PrepaymentDesignPage";

export function RepaymentComparisonPage(){return <><PlanIntro title="繰上返済あり・なしで比較" description="同じ購入・売却・家賃条件で、資金充当だけを切り替えた差を確認します。"/><PlanNav active="repayment-comparison"/><Summary items={[["残債の差",'−580万円','あり4,270万円 − なし4,850万円'],['オーナー拠出累計','2,140万円','両ケース共通・物件間充当は加えない'],['2037年の積立後CF','+60万円','返済額軽減型の比較例（数値は参考）']]}/><Card title="2037年末の残債合計"><div className="v2-balance-bars" role="img" aria-label="繰上返済なし4850万円、あり4270万円"><div><strong>4850万円</strong><i style={{height:150,background:'#a6c2b0'}}/><p>繰上返済なし</p></div><div><strong>4270万円</strong><i style={{height:132}}/><p>繰上返済あり</p></div></div></Card><DataCard title="条件をそろえた比較" headers={['指標','充当なし','充当あり','差・見方']} rows={[
['オーナー拠出累計','2,140万円','2,140万円','差なし'],['物件間の累計充当','0万円','580万円','中野の売却手取りを大宮へ'],['他物件充当を含む累計','2,140万円','2,720万円','オーナーの新たな拠出ではない'],['2037年末の残債','4,850万円','4,270万円','−580万円'],['当年の積立後CF','+60万円','+60万円','返済額軽減型の例']]}/><Note><b>手元資金の増加と、残債の減少を取り違えません</b><p>売却手取り580万円を手元に置く代わりに返済へ回すため、残債が減ります。返済額軽減型では翌月から通常返済額が減り、毎月CFに反映されます。</p></Note><Footer/></>;}

export {PlanStatementsPage} from "../financial/StatementPages";
export {Contributions45Page as ContributionsPage} from "../../screens/45-contributions/Contributions45Page";

export function PlanHistoryPage(){const [selected,setSelected]=useState(0);const changes=[['2026/11/25 14:32','この計画：資金充当','設定なし','中野売却手取り → 大宮','残債を再計算・詳細'],['2026/11/25 14:25','この計画：売却年月','中野2038/12','中野2036/12','CF・手取りを再計算'],['2026/11/25 14:18','この計画：初期自己負担','中野420万円','中野440万円','現金拠出のみ変更'],['2026/11/25 14:10','この計画：新規作成','—','3物件を追加','プラン作成']];return <><PlanIntro title="購入計画の変更履歴" description="購入計画だけの変更と、参照している物件・共通条件の変更を区別して確認します。"/><PlanNav active="history"/><Note><b>表示している履歴はUI確認用のサンプルです</b><p>この購入計画に保存された条件と、元の物件情報を参照した時点を追える設計です。実際の操作履歴ではありません。</p></Note><DataCard title="保存した変更" headers={['日時','変更対象・範囲','変更前','変更後','影響・操作']} rows={changes.map((r,i)=>[...r.slice(0,4),<TextLink key={i} onClick={()=>setSelected(i)}>{r[4]}</TextLink>])}/><Card title={`選択した変更：${selected===0?'売却手取りの充当':changes[selected][1]}`}><h3>{selected===0?'資金元：中野レジデンスの2036年12月売却手取り':changes[selected][3]}</h3><p className="v2-muted">{selected===0?'返済先：大宮ガーデン / 実行月：2037年1月 / 金額：580万円':`${changes[selected][2]} → ${changes[selected][3]}`}</p><p className="v2-muted">オーナー拠出累計2,140万円は変更せず、充当を含む累計を2,720万円へ更新する条件です。</p><div className="v2-actions"><Button href="/v2/purchase-plan/transfers">充当の計算根拠</Button><Button href="/v2/purchase-plan/plans">この時点を別プランとして複製</Button></div></Card><Footer/></>;}




