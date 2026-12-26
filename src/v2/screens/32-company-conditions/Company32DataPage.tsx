'use client';
import {CompanyEquipmentWarrantyEditor} from '../../../CompanyEquipmentWarrantyEditor';
import {useEffect,useState} from 'react';
import {companyFeeFields,companyMonthlyFee,type ManagementCompany} from "../../../management";
import {selectedManagementCompany} from "../../../portfolio";
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import {Button,Note} from "../../common/ui/components";
import {Company32Frame} from "./Company32Frame";
import {Input,Choice} from "../../common/ui/Inputs";
import {useData} from "../../common/data/DataContext";
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+'円';
export function Company32DataPage(){
 const c=useData(),data=c.data!,p=data.portfolio,[id,setId]=useState<string|null>(null),[before,setBefore]=useState<ManagementCompany|null>(null),[confirmed,setConfirmed]=useState(false);
 useEffect(()=>{const id=new URLSearchParams(location.search).get('company')??selectedManagementCompany(p)?.id??p.managementCompanies?.[0]?.id??'';setId(id);setBefore(structuredClone(p.managementCompanies?.find(x=>x.id===id)??null));},[]);
 const company=p.managementCompanies?.find(x=>x.id===id);
 if(id===null)return <p>管理会社を読み込んでいます。</p>;
 if(!company)return <><Note warning>対象の管理会社が見つかりません。</Note><Button href="/v2/companies">管理会社一覧へ戻る</Button></>;
 const edit=(key:string,v:any)=>{setConfirmed(false);c.edit('portfolio',p=>{const x=p.managementCompanies.find((x:any)=>x.id===id);if(v===undefined)delete x[key];else x[key]=v;});};
 const properties=p.properties.filter(x=>selectedManagementCompany(p,x.id)?.id===id),bad=Object.values(c.invalid).some(Boolean);
 const cf=(propertyId:string,original:boolean)=>{const portfolio={...p,selectedId:propertyId,managementCompanies:p.managementCompanies?.map(x=>original&&x.id===id?before??x:x)};const {result}=calculateV2PropertyResults({...data,portfolio},bad);return result?money(result.flow.available):'—';};
 const rateField=<div key="rate"><Input id="company.managementRate" label={company.managementMode==='percent'?'月額賃料に対する割合':'非適用の登録済み割合'} value={company.managementRate} numeric grouped fractionDigits={1} max={100} unit="％" readOnly={company.managementMode!=='percent'} errors={{range:'月額賃料に対する割合は0～100％で入力してください。'}} onChange={v=>edit('managementRate',v)}/><p className="v2-muted">{company.managementMode==='percent'?'選択中・0～100％':'値を保持・選択中の方式だけを適用'}</p></div>;
 const fixedField=<div key="fixed"><Input id="company.managementMonthly" label={company.managementMode==='fixed'?'登録済み固定金額':'非適用の登録済み固定金額'} value={company.managementMonthly} numeric grouped max={1e8} unit="円／月" readOnly={company.managementMode!=='fixed'} errors={{range:'固定金額は0～100,000,000円で入力してください。'}} onChange={v=>edit('managementMonthly',v)}/><p className="v2-muted">{company.managementMode==='fixed'?'選択中・0～100,000,000円':'値を保持・選択中の方式だけを適用'}</p></div>;
 const impactHeaders=['対象物件','編集開始時の管理委託費','変更後の委託費','編集開始時の積立後CF','変更後の積立後CF'];
 const impactRows=properties.map(e=>[e.facts.name,money(companyMonthlyFee(before??company,e.facts.rent)),money(companyMonthlyFee(company,e.facts.rent)),cf(e.id,true),cf(e.id,false)]);
 return <Company32Frame name={company.name}
  footer={<footer className="v2-footer">試算は将来の収益を保証しません。保存済みの会社共通条件に接続し、変更は自動保存されます。</footer>}
  status={<><b>{c.error?'保存状態を確認してください':c.dirty?'会社共通条件を自動保存中':'保存済みの会社共通条件'}</b><p>対象物件・件数は所属情報から表示します。変更は自動保存されます。</p>{c.error&&<p role="alert">{c.error}</p>}</>}
  conditions={<>
   <div className="v2-cost-panel"><Choice label="管理委託費の方式" value={company.managementMode} options={[["percent","月額賃料に対する割合"],["fixed","固定金額"]]} onChange={v=>edit('managementMode',v)}/><div className="v2-grid two">{company.managementMode==='fixed'?[fixedField,rateField]:[rateField,fixedField]}</div><p className="v2-muted">割合の基準は満室時の月額賃料です。空室控除後の回収家賃を基準にしません。</p></div>
   <div className="v2-cost-panel"><h3>費目別の会社共通費用</h3><p className="v2-muted">税込・貸主負担。各費目0～100,000,000円。0円・小数の登録値を保持します。</p><div className="v2-grid two">{companyFeeFields.map(f=><Input key={f.key} id={`company.${f.key}`} label={f.label} value={company[f.key]} numeric grouped max={1e8} unit={f.unit} errors={{range:`${f.label}は0～100,000,000円で入力してください。`}} onChange={v=>edit(f.key,v)}/>)}</div><Input label="税理士費用の月額換算" value={company.accountant/12} numeric grouped readOnly unit="円／月"/><p className="v2-muted">自動算出・年額÷12で月割り</p><Note><b>１回あたりの費用は参考値</b><p>募集・退去・契約更新等の費用は参考値として保持し、発生予定に応じてCFへ自動加算する処理はありません。契約更新時の手数料は支出側で、オーナーが受け取る更新料収入とは別です。</p></Note><CompanyEquipmentWarrantyEditor key={company.id} compactLegacy value={company.equipmentWarranty} targets={p.repairTargets??[]} onChange={v=>edit('equipmentWarranty',v)} legacy={properties.map(e=>({name:e.facts.name,warranty:e.facts.repairWarranty}))}/></div>
   <Input id="company.renewalOwnerPercent" label="更新料のオーナー受取割合" value={company.renewalOwnerPercent??0} numeric grouped fractionDigits={1} max={100} unit="％" errors={{range:'更新料のオーナー受取割合は0～100％で入力してください。'}} onChange={v=>edit('renewalOwnerPercent',v)}/><p className="v2-muted">0～100％。新規登録の初期値は0％。登録済みの値を保持します。</p>
   <label className="v2-field"><span>会社ごとのメモ</span><textarea aria-label="会社ごとのメモ" value={company.memo} placeholder="担当者・見積条件など" onChange={e=>edit('memo',e.target.value)}/></label><p className="v2-muted">任意。同じ管理委託先の補助情報です。</p>
  </>}
  targets={<><Input label="対象物件数" value={properties.length} numeric grouped readOnly unit="物件"/><p className="v2-muted">所属情報から自動表示</p><div className="v2-company32-impact"><table className="v2-data-table"><caption>対象物件と変更の影響</caption><thead><tr>{impactHeaders.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{impactRows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th key={j} data-label={impactHeaders[j]}>{cell}</th>:<td key={j} data-label={impactHeaders[j]}>{cell}</td>)}</tr>)}</tbody></table></div><p className="v2-muted">編集開始時と現在の条件を既存計算で比較します。CF未算出は「—」です。満室時の月額賃料に対する割合、または固定金額を適用します。</p></>}
  save={<><label className="v2-check-row"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>表示された対象物件へ共通で反映されることを確認</label><p className="v2-muted">変更は自動保存されます。管理委託費・税理士費用・更新料受取割合・設備保証の会社共通条件を反映します。設備保証は物件ごとの加入状態・加入日を適用します。１回あたりの費用は参考値として保持します。</p><div className="v2-actions v2-company32-actions"><Button href="/v2/companies">管理会社一覧へ戻る</Button><Button primary disabled={bad||!confirmed} onClick={()=>c.save()}>会社共通条件を保存</Button></div></>}/>;
}
