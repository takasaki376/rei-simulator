'use client';
import {useEffect,useState} from 'react';
import {Button,TextLink,PropertyTabs} from "../ui/components";
const financial=[['/v2/timeline','運用・売却'],['/v2/annual','年次一覧'],['/v2/monthly','月次一覧'],['/v2/bs','BS'],['/v2/pl','PL'],['/v2/cf','CF'],['/v2/nisa','NISA比較']];
export function SavedResultBack({path}:{path:string}){const [from,setFrom]=useState('/v2');useEffect(()=>{const v=new URLSearchParams(location.search).get('from');if(v&&/^\/v2(?:\/[a-z-]+)*$/.test(v)&&v!=='/v2/export')setFrom(v);},[path]);const back=path==='/v2/export'?from:path==='/v2/document-preview'?'/v2/assessment':path.startsWith('/v2/purchase-plan/')?'/v2/purchase-plan':'/v2';return <TextLink href={back}>← {back==='/v2/assessment'?'物件評価・書類':back==='/v2/purchase-plan'?'購入計画':'物件の結果'}へ戻る</TextLink>;}
export function SavedResultLinks({path}:{path:string}){
 const rows:Record<string,string[][]>={
 '/v2/annual':[['/v2/monthly','月次一覧へ'],['/v2/tax-effects','税効果の明細']],
 '/v2/monthly':[['/v2/annual','年次一覧へ戻る'],['/v2/income-details','家賃・支出の明細'],['/v2/operating-basis','毎月CFの計算根拠']],
 '/v2/purchase-plan/history':[['/v2/purchase-plan/repayment-comparison','CF比較'],['/v2/purchase-plan/statements','年次・財務明細'],['/v2/purchase-plan/contributions','拠出内訳'],['/v2/purchase-plan/transfers','充当の計算根拠'],['/v2/purchase-plan/plans','プラン管理']],
 '/v2/sale-applied':[['/v2/operating-basis','運営費用の計算根拠'],['/v2/tax-effects','翌年の税効果・計算根拠'],['/v2/timeline','月次・年次の明細'],['/v2/annual','年次 / 月次一覧'],['/v2/bs','BS / PL / CF'],['/v2/income-details','家賃・支出の明細'],['/v2/sale-reference','参考価格を見る・モデル詳細'],['/v2/sale-basis','売却手取り・総損益の根拠']]
 };
 return <>{path==='/v2/sale-applied'&&<PropertyTabs active="results"/>}{['/v2/annual','/v2/monthly'].includes(path)&&<nav className="v2-detail-nav" aria-label="資産・収支の画面">{financial.map(([href,label])=><TextLink key={href} href={href}>{label}</TextLink>)}</nav>}<div className="v2-actions">{(rows[path]??[]).map(([href,label])=><Button key={href} href={href}>{label}</Button>)}{['/v2/annual','/v2/monthly','/v2/purchase-plan/history','/v2/sale-applied'].includes(path)&&<Button href="/v2/export">出力・コピー</Button>}</div></>;
}
