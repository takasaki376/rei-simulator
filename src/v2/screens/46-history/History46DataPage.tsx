'use client';
import Link from 'next/link';
import {Button,Card,Heading,Note,TextLink} from "../../common/ui/components";
import {useData} from "../../common/data/DataContext";
export function History46DataPage(){const c=useData(),p=c.data!.portfolio,selected=p.purchasePlans?.find(plan=>plan.id===p.selectedPurchasePlanId)??p.purchasePlans?.[0],name=selected?.name??'購入計画';
return <div className="v2-history46" data-history46><TextLink href="/v2/purchase-plan">← 購入計画へ戻る / {name}</TextLink><Heading title="購入計画の変更履歴" description="購入計画だけの変更と、参照している物件・共通条件の変更を区別して確認します。"/>
<nav className="v2-detail-nav v2-plan-detail-nav" aria-label="購入計画の詳細"><select aria-label="履歴の表示時点" disabled><option>未記録</option></select>{[['repayment-comparison','CF比較'],['statements','年次・財務明細'],['contributions','拠出内訳'],['history','変更履歴']].map(([path,label])=><Link key={path} href={'/v2/purchase-plan/'+path} aria-current={path==='history'?'page':undefined}>{label}</Link>)}<Button href="/v2/export">出力・コピー</Button></nav>
<Note><b>変更履歴はまだ記録されていません</b><p>現在は変更履歴を保存していないため、表示できる履歴はありません。履歴の記録・表示は今後の機能追加で対応します。</p></Note>
<Card title="保存した変更"><div className="v2-detail-table" tabIndex={0} role="region" aria-label="購入計画の変更履歴"><table><thead><tr>{['日時','変更対象・範囲','変更前','変更後','影響・操作'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody><tr><td colSpan={5} className="v2-history46-empty">記録された変更履歴はありません。</td></tr></tbody></table></div></Card>
<Card title="選択した変更"><h3>選択できる変更履歴はありません</h3><p className="v2-muted">履歴を記録する機能の追加後に、変更前後の値・対象・影響をここで確認できるようにします。</p><div className="v2-actions"><Button disabled>充当の計算根拠</Button><Button disabled>この時点を別プランとして複製</Button></div></Card><p className="v2-muted">過去の日時や変更内容を、現在の保存値から推測して表示しません。</p></div>;
}
