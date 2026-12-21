'use client';
import './finance.css';
import {LoaderCircle} from 'lucide-react';
import {loanPeriod} from '../../../loanPeriod';
import {loanPrincipal,operatingCosts} from '../../../calculator';
import {propertyForecasts,selectedForecast,selectedManagementCompany,withSharedFinance} from '../../../portfolio';
import {calculateV2PropertyResults} from '../../../v2PropertyResults';
import {propertyDisplayOrder} from '../../../propertyDisplayOrder';
import {companyFeeFields} from '../../../management';
import {useProperty} from '../../common/forms/PropertyDataPage';
import {PropertyInputTabs} from '../../common/navigation/PropertyInputTabs';
import {Card,Heading,Note,Button} from '../../common/ui/components';
import {Input,Choice} from '../../common/ui/Inputs';

export function FinanceDataPage(){
 const c=useProperty(),data=c.data!,p=data.portfolio,company=selectedManagementCompany(p),f=company?.finance??p.finance;
 const year=propertyForecasts(p,c.entry,data.projection)[selectedForecast(c.entry)].startYear??2026;
 const effective=withSharedFinance(c.f,p.finance,company,year,p.repairTargets),period=loanPeriod({...c.f,...f},f,year),costs=operatingCosts(effective);
 const invalid=Object.values(c.invalid).some(Boolean),{result,error}=calculateV2PropertyResults(data,invalid);
 const shared=p.properties.filter(x=>{const other=selectedManagementCompany(p,x.id);return company?other?.id===company.id:!other;});
 const conflict=/競合|別の|別画面|変更されています/.test(c.error);
 const status=invalid?'入力内容を確認してください':conflict?'別の画面で変更されています':c.error?'保存できませんでした':c.dirty?'保存中':'保存済み';
 const amount=(n:number|undefined,scale=1)=>invalid||n===undefined||!Number.isFinite(n)?'—':(scale===1?n:Math.round(n)/scale).toLocaleString('ja-JP',{maximumFractionDigits:4});
 const yen=(n:number|undefined)=>invalid||n===undefined||!Number.isFinite(n)?'—':Math.round(n).toLocaleString('ja-JP');
 const reference=(label:string,value:string,unit='')=><Input label={label} value={value} unit={unit} readOnly/>;
 function set(k:string,v:any){c.edit('portfolio',p=>{const finance=company?(p.managementCompanies.find((x:any)=>x.id===company.id).finance??=structuredClone(p.finance)):p.finance;if(v===undefined)delete finance[k];else finance[k]=v;if(k==='years')finance.yearsMode='manual';});}
 return <div className="v2-finance-revision v2-finance-connected" data-finance15>
  <Heading crumb={`登録物件 / ${c.f.name}`} title="管理委託先共通の融資・運用条件" description="融資・運用条件を編集中。共有する入力と、この物件の参考結果を分けて確認します。" actions={<Button href="/v2">結果を確認</Button>}/>
  <PropertyInputTabs step={2}/>
  <Card><div className="v2-grid two"><label className="v2-field"><span>選択中の物件（物件を切り替え）</span><select aria-label="選択中の物件（物件を切り替え）" value={p.selectedId} onChange={e=>c.selectProperty(e.target.value)}>{propertyDisplayOrder(p).map(x=><option key={x.id} value={x.id}>{x.facts.name}</option>)}</select></label><div><strong role="status" className={invalid||c.error?'v2-warning':'v2-positive'}>{c.dirty&&!c.error&&!invalid&&<LoaderCircle className="v2-finance-saving" size={16}/>} {status}</strong><p>変更は自動保存されます</p><small className="v2-muted">{company?'自動保存対象：選択中の管理委託先に共通の融資・運用条件':'融資・運用：委託先未設定の物件で共有／費用：この物件のみ'}</small></div></div>
   <Button onClick={c.reset}>保存済みデータを再読込</Button>
   <p className={c.error||c.message.includes('再読込')?'v2-warning':'v2-muted'}>{c.error?'入力中の内容は保持しています。再読込すると未保存の入力を破棄します。再読込後は入力内容と保存状態を確認してください。':c.message.includes('再読込')?c.message:'再読込は、入力内容を保存する操作ではありません。保存済みの内容を読み直します。'}</p>
   {(c.error||invalid)&&<details><summary>保存状態の詳細</summary><p role="alert">{c.error||'入力エラーを修正すると自動保存します。'}</p></details>}
  </Card>
  <div className="v2-grid v2-finance-revision-layout">
   <Card title={company?'管理委託先共通の融資・運用条件':'委託先未設定時の共通条件'}>
    <Note><b>管理委託先：{company?.name??'未設定'}／共有対象：{shared.length}物件</b><p>{company?'この条件は、同じ管理委託先に所属する物件で共有されます。':'管理委託先を設定していない物件で共有する融資・運用条件です。'}</p><details open><summary>共有対象の物件を表示（{shared.length}件）</summary>{shared.map(x=><p key={x.id}>{x.facts.name}{x.id===p.selectedId?'（選択中）':''}</p>)}</details><small>頭金・基準金利・返済期間・空室率・紹介銀行名・融資プラン・購入諸費用の借入組込を共有します。</small></Note>
    <div className="v2-form"><div className="v2-grid two"><Input id="finance.down" label="頭金" numeric min={0} max={1e8} value={f.down} unit="万円" onChange={v=>set('down',v)}/><div><Input id="finance.rate" label="金利" displayLabel="基準金利" numeric min={0} max={20} value={f.rate} unit="％／年" onChange={v=>set('rate',v)}/>
     <small>購入時の確定金利がある物件では、その確定値を優先します。<a href="/v2/purchase-conditions">この物件の購入時の条件を開く →</a></small></div></div>
     <Input key={c.entry.id} id="finance.years" label="返済期間" numeric integer min={1} max={40} value={period.years} unit="年" onChange={v=>set('years',v)}/><small>1〜40年の整数。年数を変更すると手動指定になります。</small>
     {f.years>40&&<small>旧登録値：{f.years}年を保持しています。計算・表示は最長40年です。年数を編集すると登録値を更新します。</small>}
     <Input id="finance.vacancy" label="空室率" numeric max={100} value={f.vacancy} unit="％" onChange={v=>set('vacancy',v)}/>
     <Input id="finance.bankName" label="紹介銀行名・融資プラン" value={f.bankName} onChange={v=>set('bankName',v)}/><small>任意。上記の共通条件として共有します。</small>
     <Choice label="購入諸費用の借入組込" value={f.financeClosing?'yes':'no'} options={[["no","組み込まない"],["yes","組み込む"]]} onChange={v=>set('financeClosing',v==='yes')}/>
     <section className="v2-finance-panel"><b>この物件の参考結果：{c.f.name}</b><div className="v2-grid two">{reference('この物件の借入額',amount(result?loanPrincipal(result.property):undefined,10000),'万円')}{reference('この物件の初期自己負担',amount(result?.initial,10000),'万円')}</div>{reference('この物件の返済額',yen(result?.current.monthlyPayment),'円／月')}{reference('実際の返済期間（計算結果）','—')}<small>購入価格・購入費用等により結果は物件ごとに異なります。実際の返済期間の表示は未接続です。</small>{error&&<p className="v2-warning">{error}</p>}</section>
     <Button href="/v2/scenario-settings">計算前提・シナリオ設定 →</Button>
    </div>
   </Card>
   <aside><Card title="管理委託先の設定"><label className="v2-field"><span>この物件の管理委託先を変更</span><select aria-label="選択中の管理会社" value={c.entry.managementCompanyId===null?'__none':c.entry.managementCompanyId===undefined?'__legacy':c.entry.managementCompanyId} onChange={e=>c.edit('portfolio',p=>{const entry=p.properties.find((x:any)=>x.id===c.entry.id);if(e.target.value==='__legacy')delete entry.managementCompanyId;else entry.managementCompanyId=e.target.value==='__none'?null:e.target.value;})}><option value="__none">未設定</option><option value="__legacy">旧の選択会社を参照（登録値を保持）</option>{(p.managementCompanies??[]).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><p className="v2-muted">物件選択とは別の操作です。</p>
    <div className="v2-form"><Button href="/v2/companies">＋ 管理会社を追加</Button><Button href={company?`/v2/companies/edit?company=${encodeURIComponent(company.id)}`:'/v2/companies'}>管理会社を編集 →</Button></div>
    {company?<><p className="v2-positive">管理委託先共通の料金／読取専用</p>{reference('管理委託費の方式',company.managementMode==='fixed'?'固定金額':'満室時の月額賃料に対する割合')}{reference('管理委託費',yen(costs.agency),'円／月')}{reference('税理士費用（登録済み）',yen(company.accountant),'円／年')}{reference('税理士費用の月額換算',yen(costs.accountant),'円／月')}<p>募集・退去費用、更新料のオーナー受取割合も管理会社の共通料金を参照します。</p><Button href={`/v2/companies/edit?company=${encodeURIComponent(company.id)}`}>管理会社の共通料金を編集 →</Button>{company.managementMode==='percent'&&reference('管理委託費の割合',amount(company.managementRate),'％')}{companyFeeFields.filter(x=>x.key!=='accountant').map(x=><div key={x.key}>{reference(x.label,yen(company[x.key]),x.unit)}</div>)}{reference('更新料のオーナー受取割合',amount(company.renewalOwnerPercent??0),'％')}</>:<><h2>この物件の管理委託費・税理士費用</h2><b className="v2-positive">{c.f.name}／この物件のみ</b><p>未設定の他物件へは共有しません。</p>{reference(`管理委託費（${c.f.costs.agency===undefined?'概算':'登録済み'}）`,yen(costs.agency),'円／月')}{reference(`税理士費用（${c.f.costs.accountant===undefined?'概算':'登録済み'}）`,yen(costs.accountant),'円／月')}<small>保存値があればその値、なければ既存の概算（管理委託費は家賃の5.5％、税理士費用は0円）を表示します。この画面では編集しません。</small></>}
   </Card></aside>
  </div>
  <Card title="共有条件を変更した場合の影響"><p>共有対象は上の一覧から入力前・入力中にも確認できます。借入額・自己負担・返済額などの結果は物件ごとに異なります。</p></Card>
  <div className="v2-grid two v2-finance-bottom"><Button href="/v2/conditions">物件情報・費用へ戻る</Button><Button href="/v2/maintenance">次へ：メンテ・保証 →</Button></div>
 </div>;
}
