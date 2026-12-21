'use client';
import {PropertyWarrantyEnrollmentFields} from '../forms/PropertyWarrantyEnrollmentFields';
import {PropertyInputTabs} from '../navigation/PropertyInputTabs';
import {Card,Heading,Button,Note,TextLink} from '../ui/components';
import {useProperty} from '../forms/PropertyDataPage';
import {MaintenanceSavedSummary,MaintenanceTargetInfo} from '../../screens/16-maintenance/MaintenanceSavedSummary';
import {MaintenanceLegacyEditor} from '../../screens/16-maintenance/MaintenanceLegacyEditor';
export function MaintenanceDataPage(){
 const {f,data}=useProperty(),w=f.repairWarranty,names=new Map((data!.portfolio.repairTargets??[]).map(t=>[t.id,t.name]));
 return <div className="v2-maintenance-page v2-maintenance16" data-maintenance-connected>
 <Heading title="メンテ計画を設定" crumb={'登録物件 / '+f.name} description="設備ごとの修繕・故障予定を設定し、計画から算出される内部積立を確認します。" actions={<Button href="/v2">結果を確認</Button>}/>
 <PropertyInputTabs step={3}/>
 <Note><b>管理組合の修繕積立金とは別です</b><p>管理組合へ支払う修繕積立金は運営費用です。オーナーの内部積立は、修繕・故障予定に備えて自分の口座で確保するお金です。</p></Note>
 <Card title="この物件の台数・箇所数"><MaintenanceTargetInfo/></Card>
 <Card><PropertyWarrantyEnrollmentFields maintenance/>
 <details className="v2-disclosure" data-legacy-warranty><summary>以前の物件別登録値（参照のみ）</summary>{w?<div className="v2-maintenance-panel"><p>旧加入：{w.enabled?'加入':'未加入'} ／ 加入日：{w.startDate??'未登録'}</p><p>旧保証料：{w.amount.toLocaleString('ja-JP')}円／{w.period==='year'?'年':'月'}</p><p>旧補償：{w.coverage.map(t=>(names.get(t.targetId)??t.targetId)+'：'+(t.mode==='full'?'全額補償':t.limit.toLocaleString('ja-JP')+'円／1台・1故障が上限')).join('、')||'未登録'}</p><p className="v2-muted">互換保存の参照用です。現在の保証料・補償には会社の条件を使い、旧値へ戻しません。</p></div>:<p>以前の物件別登録値はありません。</p>}</details>
 <TextLink href="/v2/purchase-conditions">管理組合の支払計画は購入時の条件へ →</TextLink></Card>
 <MaintenanceSavedSummary section="failures"/><MaintenanceLegacyEditor/><MaintenanceSavedSummary section="fund"/>
 <div className="v2-actions v2-detail-gap"><Button href="/v2/finance-conditions">委託先・融資へ戻る</Button><Button href="/v2/conditions">物件情報・費用へ戻る</Button><Button primary href="/v2">結果を確認</Button></div>
 </div>;
}
export {MaintenanceMaster34DataPage as MasterDataPage} from '../../screens/34-maintenance-master/MaintenanceMaster34DataPage';
