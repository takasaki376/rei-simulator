'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {usePathname,useRouter} from 'next/navigation';
import {Building2,Plus,Trash2,X,Check} from 'lucide-react';
import {propertyDisplayOrder} from "../../../propertyDisplayOrder";
import {selectedManagementCompany} from "../../../portfolio";
import {propertyDeletionReason} from "../../../propertyActions";
import {useData} from "../data/DataContext";
export function PropertyActions(){
 const c=useData(),router=useRouter(),path=usePathname(),[open,setOpen]=useState(false),[confirm,setConfirm]=useState<string|null>(null),[preview,setPreview]=useState<boolean|null>(null),dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const q=new URLSearchParams(location.search);setPreview(q.get('preview')==='design'||['state','units','prepayment','forecast','schedule'].some(k=>q.has(k)));},[path]);
 useEffect(()=>{if(open){dialog.current?.showModal();return()=>{dialog.current?.close();};}},[open]);
 function close(){setOpen(false);setConfirm(null);trigger.current?.focus();}
 const disabled=preview!==false||!c.data,title=preview?'デザイン比較用では物件を変更しません。':undefined,p=c.data?.portfolio;
 function add(){if(c.addNewProperty()){close();router.push('/v2/conditions');}}
 const target=p?.properties.find(x=>x.id===confirm),reason=confirm&&p?propertyDeletionReason(p,confirm):'';
 return <div className="v2-property-actions"><button ref={trigger} className="v2-property-icon" type="button" aria-label="物件を切り替え" title={title??'物件を切り替え'} disabled={disabled} onClick={()=>setOpen(true)}><Building2 size={19}/></button><button className="v2-property-icon" type="button" aria-label="新しい物件を登録" title={title??'新しい物件を登録'} disabled={disabled} onClick={add}><Plus size={20}/></button>{open&&p&&createPortal(<dialog ref={dialog} className="rei-v2 v2-property-dialog" aria-labelledby="v2-property-dialog-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}><header><h2 id="v2-property-dialog-title">物件を切り替え</h2><button type="button" className="v2-property-icon" aria-label="物件一覧を閉じる" onClick={close}><X size={20}/></button></header><div className="v2-property-dialog-list">{propertyDisplayOrder(p).map(entry=>{const blocked=propertyDeletionReason(p,entry.id),selected=entry.id===p.selectedId;return <div className={`v2-property-dialog-row ${selected?'selected':''}`} key={entry.id}><button className="v2-property-pick" type="button" aria-label={`${entry.facts.name}へ切り替え`} aria-current={selected?'true':undefined} onClick={()=>{if(c.selectProperty(entry.id))close();}}><strong>{entry.facts.name}{selected&&<Check size={17} aria-label="選択中"/>}</strong><small>{selectedManagementCompany(p,entry.id)?.name??'委託先未設定'} ・ {entry.facts.propertyType==='apartmentBuilding'?'一棟アパート':'区分マンション'}</small></button><div className="v2-property-delete"><button className="v2-property-icon" type="button" aria-label={`${entry.facts.name}を削除`} title={blocked||'物件を削除'} disabled={!!blocked} onClick={()=>setConfirm(entry.id)}><Trash2 size={18}/></button>{blocked&&<small>{blocked}</small>}</div></div>;})}</div>{target&&<div className="v2-property-delete-confirm" role="alert"><p>「{target.facts.name}」を削除しますか？ 削除は元に戻せません。</p>{reason&&<p>{reason}</p>}<div><button type="button" className="v2-button" onClick={()=>setConfirm(null)}>キャンセル</button><button type="button" className="v2-button" disabled={!!reason} onClick={()=>{if(c.deleteProperty(target.id))setConfirm(null);}}>この物件を削除</button></div></div>}{c.error&&<p className="v2-property-dialog-error" role="alert">{c.error}</p>}</dialog>,document.body)}</div>;
}
