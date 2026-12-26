'use client';
import {useState} from 'react';
import {AcquisitionDateInput} from '../../../AcquisitionDateInput';
import {acquisitionDateText} from '../../../acquisitionDate';
import {buildingStructures,depreciationForYear} from '../../../building';
import {withSharedFinance,selectedManagementCompany,propertyForecasts,selectedForecast} from '../../../portfolio';
import {useData} from '../../common/data/DataContext';
import {ConnectedLandAllocationEditor} from '../../common/forms/ConnectedLandAllocationEditor';
import {PropertyInputTabs} from '../../common/navigation/PropertyInputTabs';
import {Card,Heading,Button,Note,TextLink} from '../../common/ui/components';
import {Input,Choice,Check} from '../../common/ui/Inputs';

// 画面29 土地・建物評価・減価償却。保存は自動保存で、緑の保存ボタンは置かない。
export function Depreciation29DataPage(){
 const c=useData(),d=c.data!,p=d.portfolio,entry=p.properties.find(x=>x.id===p.selectedId)!,f=entry.facts,settings=propertyForecasts(p,entry,d.projection)[selectedForecast(entry)],start=settings.startYear??2026,acquired=f.acquisitionYear??start;
 const [depreciationOpen,setDepreciationOpen]=useState(true);
 const property=withSharedFinance(f,p.finance,selectedManagementCompany(p),start,p.repairTargets),info=depreciationForYear(property,acquired,acquired),mode=f.depreciationMode??(f.structure?'auto':'manual');
 const invalid=Object.values(c.invalid).some(Boolean),available=info.available&&!invalid;
 function set(key:string,value:any){c.edit('portfolio',p=>{const f=p.properties.find((x:any)=>x.id===entry.id).facts;if(value===undefined)delete f[key];else f[key]=value;});}
 const ref=(label:string,value:any,unit='',ready=true,hint?:string)=><Input label={label} value={!ready||value===null||value===undefined?'—':typeof value==='number'?value.toLocaleString('ja-JP',{maximumFractionDigits:6}):value} unit={unit} readOnly hint={hint}/>;
 return <div className="v2-depreciation29">
  <TextLink href="/v2/conditions">← {f.name}の物件情報に戻る</TextLink>
  <Heading title="土地・建物評価と減価償却" description="建物割合と償却費の根拠を確認します。築年数は建築年月から自動計算します。"/>
  <PropertyInputTabs step={4}/>
  {c.error&&<Note warning>{c.error}</Note>}
  <Card title="土地・建物の評価"><ConnectedLandAllocationEditor/></Card>
  <Card>
   <button type="button" className="v2-depreciation29-toggle" aria-expanded={depreciationOpen} onClick={()=>setDepreciationOpen(!depreciationOpen)}>
    <h2>減価償却の設定</h2><span>{depreciationOpen?'▲':'▼（閉じています）'}</span>
   </button>
   <p className="v2-muted">この物件だけ</p>
   {depreciationOpen&&<>
    <div className="v2-grid two">
     <AcquisitionDateInput property={f} referenceYear={start} onChange={v=>c.edit('portfolio',p=>{const f=p.properties.find((x:any)=>x.id===entry.id).facts;for(const k of ['acquisitionYear','acquisitionMonth','acquisitionDay'] as const){if(v[k]===undefined)delete f[k];else f[k]=v[k];}})}/>
     {ref('適用する取得・賃貸開始日',acquisitionDateText(f,start),'',true,'未登録の場合は選択中の予測の試算開始年の1月1日を参照します。')}
     {ref('建築年月（物件情報を参照）',f.constructionYear?`${f.constructionYear}年${f.constructionMonth?f.constructionMonth+'月':'・月未登録'}`:'未登録','',true,'築年数は建築年月から自動計算します。')}
     {ref('構造（物件情報を参照）',buildingStructures.find(x=>x.value===f.structure)?.label??'未登録','',true,'構造から法定耐用年数を参照します。')}
    </div>
    <p className="v2-muted">取得・賃貸開始日は建築年月とは別です。未登録の場合は選択中の予測の試算開始年の1月1日を参照します。</p>
    <Button href="/v2/conditions" className="v2-depreciation29-edit-link">物件情報で建築年月・構造を編集 →</Button>
    {f.structure==='other'&&ref('法定耐用年数（その他の構造用・物件情報を参照）',f.statutoryLife,'年',true,'その他の構造用に物件情報で登録した年数です。')}
    <Choice label="償却費の指定方法" value={mode} options={[["auto","構造・建築年から自動計算"],["manual","年間額を手入力"],["none","償却なし・償却済み（0円）"]]} onChange={v=>set('depreciationMode',v)}/>
    <p className="v2-muted">償却方式は「構造・建築年から自動計算」「年間額を手入力」「償却なし・償却済み（0円）」の3候補から選びます。年間額の手入力値は方式を切り替えても保持し、選択中の方式だけを適用します。</p>
    {mode==='manual'
      ?<Input id="facts.depreciation" label="年間減価償却費" value={f.depreciation} numeric grouped max={1e8} unit="円／年" hint="手入力する年間額です。小数も保持し、表示は3桁区切りです。" onChange={v=>set('depreciation',v)}/>
      :ref('年間減価償却費',info.annual,'円／年',available,mode==='none'?'償却なし・償却済みのため0円です。':'構造・建築年から自動計算した年間額です。')}
    {mode!=='manual'&&f.depreciation!==undefined&&ref('登録済みの年間手入力額（保持中）',f.depreciation,'円／年',true,'手入力へ切り替えると、この登録済みの額をそのまま使います。')}
    {!available&&<Note warning>入力・構造・建築年月などを確認してください。計算できない結果は「—」で表示します。</Note>}
    <div className="v2-grid two">
     {ref('償却対象の取得価額',Math.round(info.basis),'円',available,'建物割合から求めた償却対象の取得価額です。')}
     {ref('設定した償却期間',info.life,'年',available,'取得時の築年数と構造から求めた償却期間です。')}
    </div>
    <div className="v2-grid three">
     {ref('償却終了年',info.endYear,'年',available,'取得年を初年度として数えた終了年です。')}
     {ref('残年数',info.yearsLeft,'年',available,'初年度時点で残っている償却年数です。')}
     {ref('初年度の償却額',Math.round(info.annual),'円',available,'取得年の償却額です。')}
    </div>
    <p className="v2-muted">取得年を初年度とする既存の減価償却計算です。減価償却費は税務上の経費ですが、同額の現金支出は発生しません。</p>
   </>}
  </Card>
  <Card title="管理組合の修繕積立金の経費算入">
   <p className="v2-muted">この物件だけ</p>
   <Check label="修繕積立金が必要経費の要件を満たしている" value={f.reserveDeductible} onChange={v=>set('reserveDeductible',v)}/>
   <p className="v2-muted">新規登録時はONが初期値です。既存物件では登録済みのON／OFFを保持し、この画面を開いただけでは変更しません。</p>
   <p className="v2-muted">管理規約で修繕積立金の使途や返還の定めを確認してください。要件を満たす場合はONとして必要経費に算入し、満たさない場合はOFFとして経費に算入しません。OFFでも管理組合へ支払う金額は現金支出に含みます。</p>
   <p className="v2-muted">対象は管理組合へ支払う修繕積立金です。オーナーが自分の口座で確保する内部メンテ積立とは別です。</p>
  </Card>
  <div className="v2-depreciation29-actions"><Button href="/v2/conditions">物件情報へ戻る</Button></div>
  <p className="v2-muted v2-depreciation29-footnote">入力は自動保存されます。税務上の取扱いは、契約書・管理規約と税理士等の確認に基づいて判断してください。</p>
 </div>;
}
