'use client';
import {TextLink} from "../ui/components";
import {useData} from "../data/DataContext";
export function PropertyResultBack({name}:{name?:string}){const c=useData(),p=c.data?.portfolio;const propertyName=name??p?.properties.find(x=>x.id===p.selectedId)?.facts.name??'選択中の物件';return <TextLink href="/v2">← {propertyName}の結果に戻る</TextLink>;}
