'use client';
import Link from 'next/link';
const primary=[['simulation','/v2/purchase-plan','複数物件の購入計画'],['plans','/v2/purchase-plan/plans','購入プランの管理']] as const;
const details=[['/v2/purchase-plan/transfers','繰上返済・資金充当'],['/v2/purchase-plan/statements','年次・財務明細'],['/v2/purchase-plan/contributions','拠出内訳']] as const;
export function PurchasePlanTabs({active,preview=false}:{active:'simulation'|'plans';preview?:boolean}){const suffix=preview?'?preview=design':'';return <div className="v2-plan-navigation"><nav className="v2-plan-primary-tabs" aria-label="購入計画の画面">{primary.map(([key,href,label])=><Link key={key} href={href+suffix} aria-current={active===key?'page':undefined}>{label}</Link>)}</nav>{active==='simulation'&&<nav className="v2-plan-secondary-tabs" aria-label="購入計画のシミュレーション詳細">{details.map(([href,label])=><Link key={href} href={href+suffix}>{label}</Link>)}</nav>}</div>;}
