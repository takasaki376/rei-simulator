'use client';
import Link from 'next/link';
import {SavedDataProvider,useData} from "../data/DataContext";
import {DataPages} from "../data/DataPages";
import {usePathname} from 'next/navigation';
import {createContext,useContext,useState,useEffect,type ReactNode} from 'react';

const PreviewContext=createContext({notify:(_message:string)=>{},saleApplied:false,setSaleApplied:(_value:boolean)=>{}});
export const usePreview=()=>useContext(PreviewContext);
export function V2Shell({children}:{children:ReactNode}){return <SavedDataProvider><ShellBody>{children}</ShellBody></SavedDataProvider>;}
function ShellBody({children}:{children:ReactNode}){
 const path=usePathname(),[message,setMessage]=useState(''),[menu,setMenu]=useState(false),[help,setHelp]=useState(false),[saleApplied,setSaleApplied]=useState(false);
 useEffect(()=>setMenu(false),[path]);
 useEffect(()=>{if(!menu)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);document.getElementById('v2-menu-toggle')?.focus();}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);},[menu]);
 const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
 const dataContext=useData(),active=dataContext.data?.portfolio.properties.find(p=>p.id===dataContext.data?.portfolio.selectedId);
 const [design,setDesign]=useState(false);useEffect(()=>{const q=new URLSearchParams(location.search);setDesign(q.get('preview')==='design'||['state','units','prepayment','forecast','schedule'].some(k=>q.has(k)));},[path]);
 const standalone=path.startsWith('/v2/sale-reference')||path==='/v2/financing';
 return <PreviewContext.Provider value={{notify:setMessage,saleApplied,setSaleApplied}}><div data-ready={ready} className={`rei-v2 ${standalone?'v2-standalone':''}`}>
  <header className="v2-header"><Link href="/v2" className="v2-brand" aria-label="rei. 物件の結果">rei.</Link><span>不動産投資シミュレーション</span><div className="v2-header-end"><Link href="/v2/help">使い方・ヘルプ</Link><button onClick={()=>setMessage(design?'デザイン比較用のプレビューです。保存データは変更しません。':'登録データの表示・更新に接続しています。シミュレーション計算は次工程です。')}>個人ワークスペース⌄</button>{!standalone&&<button id="v2-menu-toggle" className="v2-menu-toggle" aria-expanded={menu} aria-controls="v2-main-menu" onClick={()=>setMenu(!menu)}>メニュー ≡</button>}</div></header>
  {!standalone&&<aside id="v2-main-menu" className="v2-sidebar" data-menu-open={menu} onClick={e=>{if((e.target as HTMLElement).closest('a'))setMenu(false);}}><button className="v2-menu-close" onClick={()=>{setMenu(false);document.getElementById('v2-menu-toggle')?.focus();}}>閉じる ×</button><small>ワークスペース</small><nav aria-label="v2 メインナビゲーション"><Link href="/v2" className={!path.startsWith('/v2/compare')&&!path.startsWith('/v2/purchase-plan')&&!path.startsWith('/v2/companies')&&!path.startsWith('/v2/settings')?'active':''}>登録物件</Link><Link href="/v2/compare" className={path.startsWith('/v2/compare')?'active':''}>物件を比較</Link><Link href="/v2/purchase-plan" className={path.startsWith('/v2/purchase-plan')?'active':''}>購入計画</Link><hr/><Link href="/v2/companies" className={path.startsWith('/v2/companies')?'active':''}>管理会社</Link><Link href="/v2/settings" className={path.startsWith('/v2/settings')?'active':''}>共通設定</Link></nav><div className="v2-selected"><small>選択中の物件</small><strong>{design?"中野レジデンス":active?.facts.name??"物件未選択"}</strong><small>{design?"区分マンション":active?.facts.propertyType==='apartmentBuilding'?"一棟アパート":"区分マンション"}</small></div></aside>}
  <main className="v2-main" data-heading-size={["/v2","/v2/conditions","/v2/purchase-conditions","/v2/assessment","/v2/finance-conditions","/v2/maintenance","/v2/timeline","/v2/annual","/v2/monthly","/v2/bs","/v2/pl","/v2/cf","/v2/income-details","/v2/scenario-settings","/v2/nisa","/v2/operating-basis"].includes(path)?"results01":undefined}>{design?children:<DataPages path={path}>{children}</DataPages>}</main>
  {message&&<div className="v2-toast" role="status"><span>{message}</span><button aria-label="通知を閉じる" onClick={()=>setMessage('')}>×</button></div>}
  {help&&<div className="v2-modal-backdrop" onClick={()=>setHelp(false)}><section role="dialog" aria-modal="true" aria-labelledby="v2-help-title" className="v2-dialog" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')setHelp(false);}}><h2 id="v2-help-title">v2 デザインプレビュー</h2><p>Figmaの完成済み43画面を確認できます。入力や選択は画面の確認用です。計算、実データの保存、Excel・PDFの出力にはまだ接続していません。</p><p>比較用の現在の画面は、これまでと同じURLで利用できます。</p><Link href="/">現在の画面を開く →</Link><button className="v2-button primary" autoFocus onClick={()=>setHelp(false)}>閉じる</button></section></div>}
 </div></PreviewContext.Provider>;
}
