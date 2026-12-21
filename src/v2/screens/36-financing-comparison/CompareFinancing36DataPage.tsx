'use client';
import {useRouter} from 'next/navigation';
import {loanPrincipal} from '../../../calculator';
import {withSharedFinance,selectedManagementCompany} from '../../../portfolio';
import {propertyDisplayOrder} from '../../../propertyDisplayOrder';
import {assessProperty,normalizeAssessment,documentItems,riskItems,amenityItems} from '../../../propertyAssessment';
import {defaultRepairTargets} from '../../../repairWarranty';
import {useData} from '../../common/data/DataContext';
import {ComparisonDetailFrame} from '../../common/comparison/ComparisonDetailFrame';
import {DataCard} from '../../common/ui/PreviewParts';
import {Button} from '../../common/ui/components';
export function CompareFinancing36DataPage(){
 const c=useData(),p=c.data!.portfolio,router=useRouter(),rows=propertyDisplayOrder(p);
 const open=(id:string,path:string)=>{if(c.selectProperty(id))router.push(path);};
 const link=(id:string,text:string,path='/v2/conditions')=><button className="v2-textlink" onClick={()=>open(id,path)}>{text}</button>;
 const issues=(f:typeof rows[number]['facts'])=>{const a=normalizeAssessment(f.assessment)??{};return riskItems.filter(([id])=>['issue','partial'].includes(a.risks?.[id]?.status??'')).map(([id,label])=>a.risks?.[id]?.note||label);};
 const current=rows.find(x=>x.id===p.selectedId)??rows[0];
 return <ComparisonDetailFrame active="financing" description="融資の違いと、書類・修繕リスクをまとめて確認します。"><DataCard noteInsideScroll title="融資条件と評価" headers={['物件名','管理会社','借入額','金利・期間','評価','確認書類','主な懸念']} rows={rows.map(entry=>{const company=selectedManagementCompany(p,entry.id),property=withSharedFinance(entry.facts,p.finance,company),a=normalizeAssessment(entry.facts.assessment)??{},score=assessProperty(a);return [link(entry.id,entry.facts.name),company?.name??'委託先未設定',(loanPrincipal(property)/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円',<span key="finance">{property.rate}%<br/>{property.years}年</span>,score.score===null?'未評価':<span key="score">{score.score.toFixed(1)} / 10点<br/><small>確認率 {Math.round(score.coverage)}%</small></span>,link(entry.id,`${documentItems.filter(([id])=>a.documents?.[id]==='verified').length} / ${documentItems.length}`,'/v2/assessment'),issues(entry.facts).join('・')||'未登録'];})} note="物件名から条件入力へ、確認書類から評価・書類へ移動します。融資は管理委託先共通の登録条件、評価は既存の採点結果です。"/><DataCard noteInsideScroll title="設備・入居条件の確認" headers={['物件名','設備の想定','入居条件','次に確認すること']} rows={rows.map(entry=>{const f=entry.facts,a=normalizeAssessment(f.assessment)??{};return [link(entry.id,f.name), (p.repairTargets??defaultRepairTargets).filter(t=>(f.repairUnits?.[t.id]??0)>0).map(t=>`${t.name}${f.repairUnits![t.id]}`).join('・')||'未登録',amenityItems.filter(([id])=>['pet','two'].includes(id)&&a.amenities?.[id]&&a.amenities[id]!=='unknown').map(([id,label])=>`${label}：${{yes:'可',some:'条件付き',no:'不可',unknown:'未確認'}[a.amenities![id]]}`).join('・')||'未登録',issues(f).join('・')||a.notes||'未登録'];})}/><div className="v2-actions">{current&&<><Button onClick={()=>open(current.id,'/v2/assessment')}>{current.facts.name}の評価・書類を確認</Button><Button onClick={()=>open(current.id,'/v2/finance-conditions')}>{current.facts.name}の融資条件を編集</Button></>}</div><p className="v2-comparison-footer">{rows.length}件の登録物件 / 委託先名順・同じ委託先内は登録順。</p></ComparisonDetailFrame>;
}
