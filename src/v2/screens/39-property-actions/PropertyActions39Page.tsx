"use client";
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {Button,Card,Note} from '../../common/ui/components';
import {PageIntro,Footer} from '../../common/ui/PreviewParts';
import {useData} from '../../common/data/DataContext';
import {propertyDeletionReason} from '../../../propertyActions';

export function PropertyActions39Frame({name,reason,preview=false,onDuplicate,onDelete}:{name:string;reason:string;preview?:boolean;onDuplicate?:(name:string,notes:boolean)=>void;onDelete?:()=>void}){
 const [copyName,setCopyName]=useState(`${name}（比較用）`),[notes,setNotes]=useState(false),[confirmation,setConfirmation]=useState(preview?name:''),[confirmed,setConfirmed]=useState(false);
 return <div className="v2-property-actions39">
  <PageIntro title={`${name}の操作`} description="複製する場合と、元の登録を削除する場合を区別します。" back="/v2/compare" backLabel="登録物件へ戻る"/>
  <div className="v2-grid two v2-align-start">
   <Card title="条件を複製して検討する">
    <label className="v2-field"><span>複製後の物件名</span><div className="v2-input-wrap"><input aria-label="複製後の物件名" value={copyName} onChange={e=>setCopyName(e.target.value)}/></div></label>
    <p>✓ 物件情報・融資・メンテ・予測条件を複製</p>
    <label className="v2-check-row"><input type="checkbox" checked={notes} onChange={e=>setNotes(e.target.checked)}/>書類確認メモも複製</label>
    <p className="v2-muted">元の物件は変更しません。管理会社は同じ会社を参照するため、会社条件は共通のままです。</p>
    <Button primary disabled={!copyName.trim()} onClick={onDuplicate?()=>onDuplicate(copyName,notes):undefined}>複製して条件を編集</Button>
   </Card>
   <Card title="物件を削除する">
    <h3 className="v2-negative">この操作は取り消せません</h3>
    <p className="v2-muted">{reason||'この物件と関連する入力・書類メモを削除します。確認のため物件名を入力してください。'}</p>
    <label className="v2-field"><span>確認のため物件名を入力</span><div className="v2-input-wrap"><input aria-label="確認のため物件名を入力" value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></div></label>
    <label className="v2-check-row v2-negative"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>この物件と関連する入力・書類メモの削除を確認</label>
    <div className="v2-actions"><Button href="/v2/purchase-plan/property">購入計画への影響を確認</Button></div>
    <p className="v2-delete-action"><Button disabled={!!reason||!confirmed||confirmation!==name} onClick={onDelete}>物件を削除</Button></p>
    <small className="v2-negative">{reason?'依存している購入計画がある間、または最後の１件の場合は、削除を確定できません。':'物件名の一致と削除の確認チェックが必要です。'}</small>
   </Card>
  </div>
  <Note><b>比較だけなら複製を使います</b><p>元の入力や計算結果を残したまま条件を試せます。楽観・悲観の予測だけを変える場合は、複製せずシナリオ設定を使います。</p></Note>
  {preview?<Footer/>:<footer className="v2-footer">登録物件 { /* 実データ接続時に未接続というプレビュー文言を表示しない */ }／委託先名順・同じ委託先内は登録順。</footer>}
 </div>;
}
export function PropertyActions39DataPage(){
 const c=useData(),router=useRouter();if(!c.data)return null;
 const p=c.data.portfolio,property=p.properties.find(x=>x.id===p.selectedId)??p.properties[0];
 return <PropertyActions39Frame key={property.id} name={property.facts.name} reason={propertyDeletionReason(p,property.id)} onDuplicate={(name,notes)=>{if(c.duplicateProperty(property.id,name,notes))router.push('/v2/conditions');}} onDelete={()=>{if(c.deleteProperty(property.id))router.push('/v2/compare');}}/>;
}
export function PropertyActions39Preview(){return <PropertyActions39Frame name="中野レジデンス" reason="この物件は「段階購入・3物件プラン」で使用されています。先にプランから外すか、プランへの影響を確認してください。" preview/>;}

