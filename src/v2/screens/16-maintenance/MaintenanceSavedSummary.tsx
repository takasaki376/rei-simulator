'use client';
import {repairPlan} from "../../../repairPlan";
import {scheduledFailures} from "../../../repairWarranty";
import {propertyForecasts,selectedForecast,selectedManagementCompany,withSharedFinance} from "../../../portfolio";
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import {Card,Rows,Note,TextLink} from "../../common/ui/components";
import {Input} from "../../common/ui/Inputs";
import {useProperty} from "../../common/forms/PropertyDataPage";
const yen=(n:number)=>Math.round(n).toLocaleString('ja-JP')+' 円';
export function MaintenanceTargetInfo(){const c=useProperty(),f=c.f,targets=(c.data!.portfolio.repairTargets??[]).filter(t=>t.scope==='all'||f.propertyType==='apartmentBuilding');return <>
<Note><b>この物件のみ ／ {f.propertyType==='apartmentBuilding'?'一棟アパート':'区分マンション'}</b><p>台数と保証への加入は物件単位で共通です。0台・箇所は対象外です。</p></Note>
<p className="v2-muted">単価・初回築年・周期は共通マスター参照（読み取り専用）です。</p>
<Input label="建築年月（物件情報を参照）" value={f.constructionYear===undefined?'未登録':f.constructionYear+'年'+(f.constructionMonth??1)+'月'} readOnly/>
<p className="v2-muted">建築月未選択は1月扱い。建築年月＋初回築年数で初回、以後は共通マスターの周期で故障予定を生成します。築7年で購入、初回築10年なら購入3年後。購入前の過去の故障は再請求しません。</p>
{f.constructionYear===undefined&&<Note warning><p>建築年月を登録すると故障予定と必要積立を計算できます。</p><TextLink href="/v2/conditions">物件情報で建築年月を登録 →</TextLink></Note>}
{targets.map(t=><section key={t.id} className="v2-maintenance-panel" data-property-target={t.id}><h3>{t.name}</h3><div className="v2-grid three">
<div><Input id={'repairUnits.'+t.id} displayLabel="台数・箇所数" label={t.name+' 台数・箇所数'} value={f.repairUnits?.[t.id]??0} numeric integer min={0} max={10000} unit="台・箇所" errors={{integer:'台数・箇所数は整数で入力してください。',range:'0〜10,000の整数を入力してください。'}} onChange={v=>c.set('repairUnits',{...f.repairUnits,[t.id]:v})}/><small className="v2-muted">整数0〜10,000</small></div>
<Input label={t.name+' 共通単価'} displayLabel="共通単価" value={t.unitCost.toLocaleString('ja-JP')} unit="円／台・箇所" readOnly/>
<Input label={t.name+' 初回築年・周期'} displayLabel="初回築年・周期" value={t.firstAge+'年 ／ '+(t.interval===0?'初回１回のみ':t.interval+'年ごと')} readOnly/>
</div></section>)}
<TextLink href="/v2/settings/maintenance-master">共通設定を編集 →</TextLink><p className="v2-muted">{f.propertyType==='apartmentBuilding'?'一棟アパート':'区分マンション'}に適用される共通対象のみ表示しています。未登録の台数は0台として計算します。</p></>;}
export function MaintenanceSavedSummary({section}:{section:'failures'|'fund'}){const c=useProperty(),data=c.data!,p=data.portfolio,settings=propertyForecasts(p,c.entry,data.projection)[selectedForecast(c.entry)],property=withSharedFinance(c.f,p.finance,selectedManagementCompany(p),settings.startYear??2026,p.repairTargets),plan=repairPlan(property,settings.startYear??2026,settings.horizon,settings.saleAfterMonths),failures=scheduledFailures(property,settings.startYear??2026,settings.horizon).filter(e=>(e.year-(settings.startYear??2026))*12+e.month<=(settings.saleAfterMonths??settings.horizon*12));
const snapshot=calculateV2PropertyResults(data,Object.values(c.invalid).some(Boolean)),r=snapshot.result;
if(section==='failures')return <details className="v2-card v2-maintenance-fold" data-maintenance-failures><summary><h2>この物件の故障予定（選択中の予測）</h2><p className="v2-muted">{c.f.constructionYear===undefined?'建築年月未登録のため故障予定を算出できません。':!(c.data!.portfolio.repairTargets??[]).some(t=>(t.scope==='all'||c.f.propertyType==='apartmentBuilding')&&(c.f.repairUnits?.[t.id]??0)>0)?'台数・箇所数がすべて0のため対象はありません。':!failures.length?'選択した試算・売却期間内の故障予定はありません。':failures.length+'件の故障予定 ／ '+(failures.every(e=>e.amount===0)?(failures.some(e=>e.covered>0)?'全額保証によりオーナー負担0円':'オーナー負担0円'):'計画から算出')}</p></summary><div className="v2-maintenance-fold-body"><p className="v2-muted">建築年月と共通の初回築年・周期から算出します。故障年月を直接入力する欄ではありません。</p><div className="v2-detail-table" role="region" tabIndex={0} aria-label="故障予定"><table><thead><tr>{['故障年月','対象','台数','メンテ費総額','補償額','オーナー負担'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{failures.map(e=><tr key={e.id}><td>{e.year}年{e.month}月</td><td>{e.name}</td><td>{e.units}</td><td>{yen(e.gross)}</td><td>{yen(e.covered)}</td><td>{yen(e.amount)}</td></tr>)}</tbody></table></div>{!failures.length&&<p>{c.f.constructionYear===undefined?'建築年月未登録のため故障予定を算出できません。':'選択した試算・売却期間内の故障予定はありません。台数0の対象は除外しています。'}</p>}</div></details>;
return <div className="v2-grid two v2-detail-gap"><Card title="内部積立の算出結果" className="v2-reserve-results"><Rows items={[["必要積立額（計画から算出）",yen(plan.initialMonthly)+'／月'],["積立残高（試算開始時）",yen(0)]]}/><p className="v2-muted">開始残高は旧仕様の0円です。内部積立自体は外部への支出・税務上の経費に含めません。積立と実費で同じ支払いを二重に差し引きません。</p></Card><Card title="毎月の手残りへの影響" className="v2-reserve-results"><Rows items={[["積立前の収支",r?yen(r.current.cf):'—'],["内部積立（計画から算出）",yen(plan.initialMonthly)],["積立後に使える金額",r?yen(r.flow.available):'—']]}/><p className="v2-muted">管理組合への修繕積立金は、すでに運営費に含まれています。二重に差し引きません。</p>{snapshot.error&&<p className="v2-warning">{snapshot.error}</p>}</Card></div>;
}

