'use client';
import type {ReactNode} from 'react';
import Link from 'next/link';
import {Button,Card,Footer,Heading,Metric,Select,TextLink} from './components';
import {PreviewTable} from "../route-entries/DetailPages";

export function PageIntro({title,description,back='/v2',backLabel='中野レジデンスへ戻る',crumb}:{title:string;description:string;back?:string;backLabel?:string;crumb?:string}){return <>{!crumb&&<TextLink href={back}>← {backLabel}</TextLink>}<Heading title={title} description={description} crumb={crumb}/></>;}
export function Summary({items}:{items:[string,string,string][]}){return <div className="v2-grid three v2-detail-gap">{items.map(([label,value,detail],i)=><Metric key={label} green={i===0} {...{label,value,detail}}/>)}</div>;}
export function DataCard({title,headers,rows,note,noteInsideScroll=false}:{title:string;headers:string[];rows:ReactNode[][];note?:string;noteInsideScroll?:boolean}){return <Card title={title}><PreviewTable headers={headers} rows={rows} caption={title} footer={noteInsideScroll&&note?<p className="v2-muted">{note}</p>:undefined}/>{!noteInsideScroll&&note&&<p className="v2-muted">{note}</p>}</Card>;}
export function Check({children,checked=false,disabled=false,onChange}:{children:ReactNode;checked?:boolean;disabled?:boolean;onChange?:(value:boolean)=>void}){return <label className="v2-check-row"><input type="checkbox" defaultChecked={checked} disabled={disabled} onChange={e=>onChange?.(e.target.checked)}/>{children}</label>;}
export function YearFilter(){return <Select label="表示年" options={['2027年','2028年','2029年','2030年','2036年']}/>;}
export function PlanNav({active}:{active:string}){return <nav className="v2-detail-nav v2-plan-detail-nav" aria-label="購入計画の詳細"><Select label="表示時点" options={['2037年末','2036年末','2042年末']}/>{[['repayment-comparison','CF比較'],['statements','年次・財務明細'],['contributions','拠出内訳'],['history','変更履歴']].map(([route,label])=><Link key={route} href={`/v2/purchase-plan/${route}`} aria-current={active===route?'page':undefined}>{label}</Link>)}<Button href="/v2/export">出力・コピー</Button></nav>;}
export function PlanIntro({title,description}:{title:string;description:string}){return <PageIntro {...{title,description}} back="/v2/purchase-plan" backLabel="購入計画へ戻る / 段階購入・3物件プラン"/>;}
export function CompareNav({active,onRegister}:{active:string;onRegister?:()=>void}){return <nav className="v2-detail-nav" aria-label="物件比較の表示"><Link href="/v2/compare" aria-current={active==='main'?'page':undefined}>主要指標</Link><Link href="/v2/compare/cashflow" aria-current={active==='cashflow'?'page':undefined}>収支・売却</Link><Link href="/v2/compare/financing" aria-current={active==='financing'?'page':undefined}>融資・評価</Link><Button href="/v2/compare/settings">検索・表示列</Button><Button primary href={onRegister?undefined:"/v2/conditions"} onClick={onRegister}>＋ 物件を登録</Button></nav>;}
export const sampleNames=['中野レジデンス','三軒茶屋ハイツ','大宮ガーデン'];
export {Footer};
