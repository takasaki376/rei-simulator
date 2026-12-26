"use client";
import {propertyPurchaseChoice} from '../../../purchaseTerms';
import {useEffect,useState} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import {Button,Card,Field,Note,TextLink} from '../../common/ui/components';
import {PageIntro} from '../../common/ui/PreviewParts';
import {useData} from '../../common/data/DataContext';
import {propertyForecasts,selectedManagementCompany,withSharedFinance} from '../../../portfolio';
import {initialCash} from '../../../calculator';
import {buildingAgeAt,buildingAgeText} from '../../../building';
import {purchasePropertyFacts,registeredPurchaseSaleDate,type PurchaseChoice} from '../../../purchasePlan';

type DateValue={year:number;month:number};
export type RegisteredCashBreakdown={down:number;closing:number;acquisitionTax:number;financeClosing:boolean}|null;
type Props={purchased?:boolean;name:string;planName:string;row:PurchaseChoice;sale:DateValue;registeredSale:DateValue;cash:number;registeredCash:number;breakdown?:RegisteredCashBreakdown;buyAge:string;saleAge:string;construction:string;preview?:boolean;patch?:(v:Partial<PurchaseChoice>)=>void;onSave?:()=>void;onRemove?:()=>void;onOpen?:()=>void;onValidate?:(error:string)=>void};
const manText=(yen:number)=>(yen/10000).toLocaleString('ja-JP',{maximumFractionDigits:20});
const manValue=(man:number)=>man.toLocaleString('ja-JP',{maximumFractionDigits:20});
const dateText=(d:DateValue)=>`${d.year}-${String(d.month).padStart(2,'0')}`;
function PlanProperty41Frame({purchased=false,name,planName,row,sale,registeredSale,cash,registeredCash,breakdown=null,buyAge,saleAge,construction,preview=false,patch,onSave,onRemove,onOpen,onValidate}:Props){
 const [buyText,setBuyText]=useState(dateText(row)),[saleText,setSaleText]=useState(dateText(sale)),[cashText,setCashText]=useState(manText(cash)),[rateText,setRateText]=useState((-(row.rateAdjustment??0)).toFixed(2)),[errors,setErrors]=useState<Record<string,string>>({});
 const error=Object.values(errors).filter(Boolean).join(' ');
 useEffect(()=>{if(!row.saleDate)setSaleText(dateText(sale));},[sale.year,sale.month,row.saleDate]);
 useEffect(()=>{if(row.initialCash===null)setCashText(manText(cash));},[cash,row.initialCash]);
 useEffect(()=>{onValidate?.(error);},[error]);
 useEffect(()=>()=>onValidate?.(''),[]);
 const report=(key:string,value:string)=>setErrors(e=>({...e,[key]:value}));
 const dateChange=(key:'buy'|'sale',value:string)=>{(key==='buy'?setBuyText:setSaleText)(value);const [year,month]=value.split('-').map(Number),valid=Number.isInteger(year)&&year>=1900&&year<=(key==='buy'?2300:2350)&&month>=1&&month<=12;report(key,valid?'':`${key==='buy'?'購入':'売却'}年月を入力してください。`);if(valid)patch?.(key==='buy'?{year,month}:{saleDate:{year,month}});};
 return <div className="v2-plan-property41">
  <PageIntro title="購入計画の物件条件" description={`${name}を、いつ購入・売却し、購入時にどれだけ現金を拠出するかを設定します。`} back={preview?'/v2/purchase-plan?preview=design':'/v2/purchase-plan'} backLabel={`購入計画へ戻る / ${planName}`}/>
  <Card title={`${name} / この購入計画だけ`}><div className="v2-grid two">
   <label className="v2-field"><span>購入年月</span><div className="v2-input-wrap"><input aria-label="購入年月" readOnly={purchased} type="month" min="1900-01" max="2300-12" value={buyText} onChange={e=>dateChange('buy',e.target.value)}/></div></label>
   <label className="v2-field"><span className="v2-plan41-label-row"><span>売却年月</span>{!preview&&<TextLink onClick={()=>{patch?.({saleDate:null});setSaleText(dateText(registeredSale));report('sale','');}}>登録済みの売却条件に戻す</TextLink>}</span><div className="v2-input-wrap"><input aria-label="売却年月" type="month" min="1900-01" max="2350-12" value={saleText} onChange={e=>dateChange('sale',e.target.value)}/></div></label>
   <Field key={`buy-${buyAge}`} label="購入時の築年数" value={buyAge} readOnly/>
   <Field key={`sale-${saleAge}`} label="売却時の築年数" value={saleAge} readOnly/>
   <label className="v2-field"><span>金利優遇（元の金利から差引）</span><div className="v2-input-wrap"><input aria-label="金利優遇（元の金利から差引）" readOnly={purchased} inputMode="decimal" value={rateText} onChange={e=>{const v=e.target.value;setRateText(v);const n=Number(v),valid=v.trim()!==''&&Number.isFinite(n)&&n>=0&&n<=1&&Math.abs(n*10-Math.round(n*10))<1e-8;report('rate',valid?'':'金利優遇は0〜1ポイントを0.1単位で入力してください。');if(valid)patch?.({rateAdjustment:-n});}}/><em>ポイント / 年</em></div></label>
   <label className="v2-field"><span className="v2-plan41-label-row"><span>初期自己負担（1件目も編集可）</span>{!preview&&<TextLink onClick={()=>{patch?.({initialCash:null});setCashText(manText(registeredCash));report('cash','');}}>登録値に戻す</TextLink>}</span><div className="v2-input-wrap"><input aria-label="初期自己負担（1件目も編集可）" readOnly={purchased} inputMode="decimal" value={cashText} onBlur={()=>{const n=Number(cashText.replaceAll(',',''));if(cashText.trim()!==''&&Number.isFinite(n)&&n>=0)setCashText(manValue(n));}} onChange={e=>{const v=e.target.value;setCashText(v);const plain=v.replaceAll(',',''),grouped=!v.includes(',')||/^\d{1,3}(?:,\d{3})+(?:\.\d*)?$/.test(v),n=Number(plain),valid=grouped&&plain.trim()!==''&&Number.isFinite(n)&&n>=0&&n<=1e11;report('cash',valid?'':'初期自己負担は0以上の金額を入力してください。');if(valid)patch?.({initialCash:n*10000});}}/><em>万円</em></div></label>
  </div>{error&&<p className="v2-warning" role="alert">{error}</p>}</Card>
  <Note warning><b>初期自己負担の編集は、現金支出だけの変更です</b>{breakdown?<p>登録値{manText(registeredCash)}万円の内訳は、頭金{manValue(breakdown.down)}万円{breakdown.financeClosing?`、不動産取得税${manValue(breakdown.acquisitionTax)}万円です。購入諸費用${manValue(breakdown.closing)}万円は借入に組み込むため、初期自己負担には含めません`:`、購入諸費用${manValue(breakdown.closing)}万円${breakdown.acquisitionTax?`、不動産取得税${manValue(breakdown.acquisitionTax)}万円`:''}です`}。ここを変えても、個別物件のローン頭金・借入元本は変わりません。</p>:<p>登録値は合計{manText(registeredCash)}万円のみで、頭金・購入諸費用の内訳は登録されていません。ここを変えても、個別物件のローン頭金・借入元本は変わりません。</p>}</Note>
  <Card title="購入時点の建物の想定"><div className="v2-grid two">
   <label className="v2-field"><span>参照方法</span><select aria-label="参照方法" disabled={purchased} value={row.buildingAtPurchase==='sameAge'||row.buildingAtPurchase==='new'?'sameAge':'registered'} onChange={e=>patch?.({buildingAtPurchase:e.target.value as 'registered'|'sameAge'})}><option value="registered">物件情報の建築年月を参照</option><option value="sameAge">現在の登録内容と同じ築年数で購入</option></select></label>
   <Field key={construction} label="建築年月" value={construction} unit="年月" readOnly/>
  </div><p className="v2-muted">購入時期から築年数と償却の開始時期を計算。将来購入の建物を別想定にする場合は、計画だけの値として保存します。</p></Card>
  <div className="v2-actions"><Button onClick={onOpen}>個別シミュレーションを確認</Button><Button onClick={onRemove}>プランから外す</Button><Button primary disabled={!!error} onClick={onSave}>この計画に保存</Button></div>
  <p className="v2-plan41-scope"><b>この購入計画だけの設定</b><span>個別物件の入力値は参照し、計画固有の変更は分けて保存します。変更は自動保存されます。</span></p>
 </div>;
}
export function PlanProperty41DataPage(){
 const c=useData(),router=useRouter(),query=useSearchParams(),data=c.data!,p=data.portfolio,plans=p.purchasePlans??[],selected=plans.find(x=>x.id===p.selectedPurchasePlanId)??plans[0];
 const target=query.get('propertyId'),index=selected?.plan.items.findIndex(x=>x.propertyId===(target??p.selectedId))??-1;
 let row=selected?.plan.items[index>=0?index:0];const entry=p.properties.find(x=>x.id===row?.propertyId);
 if(!selected||!row||!entry||target&&index<0)return <div className="v2-plan-property41"><PageIntro title="購入計画の物件条件" description="対象の物件が購入計画にありません。購入計画で物件を追加・選択してください。" back="/v2/purchase-plan" backLabel="購入計画へ戻る"/></div>;
 row=propertyPurchaseChoice(entry.facts,row);
 const settings=propertyForecasts(p,entry,data.projection)[selected.plan.forecast],facts=purchasePropertyFacts(entry.facts,row,data.projection.startYear??2026);
 const property=withSharedFinance(entry.facts,p.finance,selectedManagementCompany(p,entry.id),row.year,p.repairTargets),registeredCash=initialCash(property);
 const registeredSale=registeredPurchaseSaleDate(settings,row),sale=row.saleDate??registeredSale;
 const age=(d:DateValue)=>buildingAgeText(buildingAgeAt(facts.constructionYear,d.year,facts.constructionMonth,d.month));
 const patch=(value:Partial<PurchaseChoice>)=>c.edit('portfolio',portfolio=>{const plan=portfolio.purchasePlans.find((x:{id:string})=>x.id===selected.id).plan;plan.items=plan.items.map((x:PurchaseChoice)=>x.propertyId===entry.id?{...x,...value}:x);portfolio.selectedPurchasePlanId=selected.id;portfolio.purchasePlan=structuredClone(plan);});
 return <PlanProperty41Frame purchased={!!entry.facts.purchaseTerms} key={`${selected.id}:${entry.id}`} name={entry.facts.name} planName={selected.name} row={row} sale={sale} registeredSale={registeredSale} cash={row.initialCash??registeredCash} registeredCash={registeredCash} breakdown={property.purchaseTerms?.initialCash!==undefined?null:{down:property.down,closing:property.closing,acquisitionTax:property.acquisitionTax??0,financeClosing:!!property.financeClosing}} buyAge={age(row)} saleAge={age(sale)} construction={entry.facts.constructionYear?`${entry.facts.constructionYear} / ${String(entry.facts.constructionMonth??1).padStart(2,'0')}`:'未登録'} patch={patch} onValidate={error=>c.report('plan-property41',error)} onSave={()=>c.save()} onOpen={()=>{if(c.selectProperty(entry.id))router.push('/v2');}} onRemove={()=>{if(!window.confirm(`「${entry.facts.name}」をこの購入計画から外しますか？`))return;c.edit('portfolio',portfolio=>{const plan=portfolio.purchasePlans.find((x:{id:string})=>x.id===selected.id).plan;plan.items=plan.items.filter((x:PurchaseChoice)=>x.propertyId!==entry.id);portfolio.purchasePlan=structuredClone(plan);});if(c.save())router.push('/v2/purchase-plan');}}/>;
}
export function PlanProperty41Preview(){const [row,setRow]=useState<PurchaseChoice>({propertyId:'sample',year:2026,month:12,initialCash:4400000,rateAdjustment:0});return <PlanProperty41Frame name="中野レジデンス" planName="段階購入・3物件プラン" row={row} sale={row.saleDate??{year:2036,month:12}} registeredSale={{year:2036,month:12}} cash={row.initialCash??4400000} registeredCash={4400000} buyAge="18" saleAge="28" construction="2008 / 03" preview patch={v=>setRow(r=>({...r,...v}))}/>;}
