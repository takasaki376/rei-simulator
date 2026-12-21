'use client';
import {useState} from 'react';
import {Button,Card,Field,Note,Select,TextLink} from "../ui/components";
import {Check,DataCard,Footer,PageIntro} from "../ui/PreviewParts";

export function CompaniesPage(){const [query,setQuery]=useState(''),[search,setSearch]=useState(false);return <><PageIntro crumb="ワークスペース / 管理会社" title="管理会社" description="同じ会社を使う物件の委託条件をまとめて管理します。"/><div className="v2-actions v2-detail-gap"><Button primary onClick={()=>document.getElementById('company-register')?.scrollIntoView({behavior:'smooth'})}>＋ 管理会社を登録</Button>{search?<input className="v2-search" aria-label="会社名で検索" placeholder="会社名を入力" value={query} onChange={e=>setQuery(e.target.value)}/>:<Button onClick={()=>setSearch(true)}>会社名で検索</Button>}</div><DataCard title="登録済みの管理会社" headers={['管理会社名','管理委託費','更新料受取割合','利用物件','操作']} rows={[
['青葉プロパティ','回収家賃の5%','100%','2件：中野・三軒茶屋'],['北辰アセット','回収家賃の5%','100%','1件：大宮ガーデン']].filter(r=>r[0].includes(query)).map(r=>[...r,<TextLink key={r[0]} href="/v2/companies/edit">共通条件を編集</TextLink>])} note="会社名順に表示。会社条件を変えると利用中のすべての物件に反映されるため、保存前に対象を表示します。"/><div id="company-register"><Card title="管理会社を登録"><div className="v2-grid two"><Field label="管理会社名 必須" value="新しい管理会社名"/><Select label="管理委託費の指定方法" options={['回収家賃の割合','固定金額']}/><Field label="管理委託費" value="5.0" unit="%"/><Field label="オーナーの更新料受取割合" value="100" unit="%"/></div><p className="v2-positive">登録だけでは、既存物件の管理会社は切り替わりません。物件の委託先設定で選択します。</p><Button primary>管理会社を登録</Button></Card></div><Note><b>削除できるのは、利用されていない会社です</b><p>利用中の会社は、先に物件の委託先を変更してください。物件の費用条件が失われる操作は行いません。</p></Note><Footer/></>;}

export {CompanyEditDesignPage as CompanyEditPage} from "../preview/CostDesignPages";

export {CommonSettingsPage} from "../../screens/33-common-settings/CommonSettingsPage";

export {MaintenanceMasterPage} from "../../screens/34-maintenance-master/MaintenanceMasterPage";
