import Link from 'next/link';

export function PlanManagementHeader({planName}:{planName?:string}){
 return <div className="v2-page-heading v2-plan-management-heading"><div>
  <p className="v2-crumb"><Link href="/v2/purchase-plan">← 購入計画へ戻る{planName?` / ${planName}`:''}</Link></p>
  <h1>購入プランを管理</h1>
  <p className="v2-muted">複数プランを保存・複製して、購入時期や繰上返済の方針を比較します。</p>
 </div></div>;
}
