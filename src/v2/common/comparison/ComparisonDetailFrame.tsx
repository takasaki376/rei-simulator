'use client';
import type {ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '../ui/components';
import {PageIntro,CompareNav} from '../ui/PreviewParts';
import {useData} from '../data/DataContext';
export function ComparisonDetailFrame({active,description,children,preview=false}:{active:'cashflow'|'financing';description:string;children:ReactNode;preview?:boolean}){
 const c=useData(),router=useRouter();
 return <div className={`v2-comparison-detail v2-comparison-${active}`}><PageIntro title={`物件比較 / ${active==='cashflow'?'収支・売却':'融資・評価'}`} description={description} back="/v2/compare" backLabel="登録物件へ戻る"/><CompareNav active={active} onRegister={preview?undefined:()=>{if(c.addNewProperty())router.push('/v2/conditions');}}/>{children}</div>;
}
