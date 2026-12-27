'use client';
import {PropertyWarrantyEnrollmentFields} from '../../common/forms/PropertyWarrantyEnrollmentFields';
import {ManagementFeePlanEditor} from '../../../ManagementFeePlanEditor';
import {CostIncreaseRiskFields} from '../../../CostIncreaseRiskFields';
import {operatingCosts} from '../../../calculator';
import {useState} from 'react';
import {useProperty} from '../../common/forms/PropertyDataPage';
import {Heading,Card,Note,Button} from '../../common/ui/components';
import {Input,Check} from '../../common/ui/Inputs';
import {PropertyInputTabs} from '../../common/navigation/PropertyInputTabs';
import {ReserveContributionPlanEditor} from '../../../ReserveContributionPlanEditor';
import {parseAcquisitionDate} from '../../../acquisitionDate';
import {initialCash} from '../../../calculator';
import {withSharedFinance,selectedManagementCompany} from '../../../portfolio';
import {emptyRepairWarranty} from '../../../RepairWarrantyEditor';
export function PurchaseConditions48Page(){
 const c=useProperty(),f=c.f,p=f.purchaseTerms,w=f.repairWarranty??emptyRepairWarranty();const [dateError,setDateError]=useState('');
 const property=withSharedFinance(f,c.data!.portfolio.finance,selectedManagementCompany(c.data!.portfolio,c.entry.id),c.data!.projection.startYear??2026,c.data!.portfolio.repairTargets);
 const patch=(value:Partial<NonNullable<typeof p>>)=>{if(p)c.set('purchaseTerms',{...p,...value});};
 return <div data-purchase-conditions className="v2-purchase48"><Heading crumb={`登録物件 / ${f.name}`} title="購入時の条件" description="実際に購入した物件の確定情報を入力します。購入前の候補比較では入力不要です。"/><PropertyInputTabs step={5}/>
 <Card title="購入時の確定情報" action={<small>この物件だけ</small>}><p className="v2-purchase48-lead">購入日を登録すると、以後の試算はこの日を起点にします。確定金利・初期自己負担は委託先や購入計画の仮定より優先します。同じ委託先の他物件には影響しません。</p><div className="v2-purchase48-date"><Input type="date" label="購入年月日" value={p?.date??''} onChange={date=>{if(!date){c.set('purchaseTerms',undefined);setDateError('');c.report('purchase-date','');return;}const d=parseAcquisitionDate(date),err=!d?.acquisitionYear||d.acquisitionYear<1900||d.acquisitionYear>2200?'1900年〜2200年の有効な購入日を入力してください。':'';setDateError(err);c.report('purchase-date',err);if(!err)c.set('purchaseTerms',{...p,date});}}/>{dateError&&<p role="alert">{dateError}</p>}</div><fieldset disabled={!p} className="v2-form"><legend>購入日登録後に入力</legend><div className="v2-grid two"><Input label="購入時の確定金利" numeric grouped optional min={0} max={20} unit="％／年" value={p?.rate} onChange={rate=>patch({rate})}/><Input label="購入時の初期自己負担合計" numeric grouped optional min={0} max={1e11} unit="万円" value={p?.initialCash===undefined?undefined:p.initialCash/10000} onChange={v=>patch({initialCash:v===undefined?undefined:v*10000})}/></div><p className="v2-muted">未入力は既存設定を使用：金利 {withSharedFinance({...f,purchaseTerms:undefined},c.data!.portfolio.finance,selectedManagementCompany(c.data!.portfolio,c.entry.id)).rate}％／初期自己負担 {Math.round(initialCash({...property,purchaseTerms:undefined})).toLocaleString()}円。0も確定値として保存します。初期自己負担合計の変更では、借入元本や頭金を変更しません。</p></fieldset><p className="v2-muted">購入日を含む残日数÷その月の日数で、初月の家賃・月額運営費を日割りします。ローン返済、一括保険、税金、初期自己負担は日割りしません。購入日前の収支は計上しません。</p></Card>
 <Card title="設備保証の加入予定"><PropertyWarrantyEnrollmentFields/></Card>
 <Card title="管理組合の管理費：確定月額と変更期間"><ManagementFeePlanEditor key={c.entry.id} propertyId={c.entry.id} value={f.managementFeePlan} purchaseMonth={p?.date.slice(0,7)} baseAmount={operatingCosts(property).management} onChange={v=>c.set('managementFeePlan',v)}/></Card><Card title="管理組合の修繕積立金：将来の支払計画"><ReserveContributionPlanEditor key={c.entry.id} propertyId={c.entry.id} value={f.reserveContributionPlan} onChange={v=>c.set('reserveContributionPlan',v)}/><p className="v2-muted">受領した修繕計画を年ごとの基準月額として登録します。既存のシミュレーションの上昇率は、この金額へ引き続き適用します。</p></Card><Card title="管理費・修繕積立金の上昇リスク"><CostIncreaseRiskFields property={f} onChange={(key,v)=>c.set(key,v)}/></Card></div>;
}
