'use client';
import Link from 'next/link';
import {useData} from '../data/DataContext';
import {MoneyClassificationPanel} from '../financial/MoneyClassificationPanel';
import {PropertyTabs} from "../ui/components";
import {useEffect,useState,useRef,type ReactNode} from 'react';
const tabs=[['timeline','運用・売却'],['annual','年次一覧'],['monthly','月次一覧'],['income-details','家賃・支出明細'],['operating-basis','毎月CF・費用の根拠'],['bs','BS'],['pl','PL'],['cf','CF'],['nisa','NISA比較'],['scenario-settings','計算前提・シナリオ設定'],['sale-basis','売却手取り・総損益の根拠']] as const;
export function ResultTabs({active,year,forecast,preview=false}:{active:string;year?:number;forecast?:string;preview?:boolean}){const nav=useRef<HTMLElement>(null);useEffect(()=>{const el=nav.current,a=el?.querySelector<HTMLElement>('[aria-current=page]');if(el&&a)el.scrollLeft=Math.max(0,a.offsetLeft-el.offsetLeft+a.offsetWidth-el.clientWidth+18);},[active]);const c=useData(),[query,setQuery]=useState({year:'',forecast:''});useEffect(()=>{const q=new URLSearchParams(location.search);setQuery({year:q.get('year')??'',forecast:q.get('resultForecast')??''});},[]);const y=year===undefined?query.year:String(year),f=forecast??(preview?query.forecast:c.resultForecast);const params=new URLSearchParams();if(/^\d{4}$/.test(y))params.set('year',y);if(f==='standard'||f==='optimistic'||f==='pessimistic')params.set('resultForecast',f);if(preview)params.set('preview','design');const suffix=params.size?'?'+params.toString():'';return <nav ref={nav} className="v2-detail-nav v2-result-tabs" aria-label="結果の詳細">{tabs.map(([path,label])=><Link key={path} href={`/v2/${path}${suffix}`} aria-current={path===active?'page':undefined}>{label}</Link>)}</nav>;}

// Link additions here apply to every consumer; mounting this navigation on new pages remains explicit.
export function PropertyResultTabs({children,hideMoney=false,...props}:Parameters<typeof ResultTabs>[0]&{children?:ReactNode;hideMoney?:boolean}){return <><div className="v2-property-result-tabs"><PropertyTabs active="results"/><ResultTabs {...props}/>{children}</div>{!hideMoney&&!props.preview&&props.active!==''&&<MoneyClassificationPanel year={props.year} forecast={props.forecast}/>}</>;}
