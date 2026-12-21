import {warrantyEnrollment,type RepairEnrollment} from './repairWarranty';
import {PropertyWarrantyEnrollment} from './PropertyWarrantyEnrollment';
import type {Property,ProjectionSettings} from './calculator';
import {applicableRepairTargets,scheduledFailures,type RepairTarget,type RepairWarranty} from './repairWarranty';
const yen=(n:number)=>Math.round(n).toLocaleString('ja-JP');
export const emptyRepairWarranty=():RepairWarranty=>({enabled:false,amount:0,period:'month',coverage:[]});
function Amount({label,value,onChange,max=1e10}:{label:string;value:number;onChange:(n:number)=>void;max?:number}){return <label className="field"><span>{label}</span><input type="number" min={0} max={max} step={1} value={value} onFocus={e=>e.target.select()} onChange={e=>{const n=e.target.valueAsNumber;if(Number.isInteger(n)&&n>=0&&n<=max)onChange(n);}}/></label>;}
export function RepairWarrantyChoice({property,onChange}:{property:Property;onChange:(w:RepairEnrollment)=>void}){
 const w=warrantyEnrollment(property);
 return <label className="field"><span>設備故障の保証</span><select aria-label="設備故障の保証への加入" value={w.enabled?'insured':'self'} onChange={e=>onChange({...w,enabled:e.target.value==='insured'})}><option value="self">加入しない・故障時に自己負担</option><option value="insured">保証に加入する</option></select></label>;
}
export function RepairWarrantyEditor({property,targets,settings,onOpenTargets,onUnits,onWarranty}:{property:Property;targets:RepairTarget[];settings:ProjectionSettings;onOpenTargets:()=>void;onUnits:(v:Record<string,number>)=>void;onWarranty:(v:RepairEnrollment)=>void}){
 const w=property.repairWarranty??emptyRepairWarranty(),units=property.repairUnits??{};
 const applicable=applicableRepairTargets({...property,repairTargets:targets});
 const events=scheduledFailures({...property,repairTargets:targets},settings.startYear??2026,settings.horizon).filter(e=>(e.year-(settings.startYear??2026))*12+e.month<=(settings.saleAfterMonths??settings.horizon*12));

 return <section className="card repair-warranty-editor"><div className="section-title"><h2>メンテ計画と故障保証・メンテ積立</h2><span className="pill">共通対象＋物件別の台数・保証</span></div>
 <p className="fine-print">建築年月を基準に故障を予定します。築10年で交換なら、築７年で購入した場合は購入３年後です。建築月未選択は１月。過去の故障は再請求せず、次の周期から計算します。台数０は対象外です。単価・周期は比較用の仮定です。</p>
 <button type="button" className="outline-button" onClick={onOpenTargets}>共通のメンテ対象・時期・単価の設定を開く</button>
 <p className="fine-print">共通の計画は左メニュー「メンテ対象の計画」で設定します。ここではこの物件の台数・保証を設定します。</p>
 <h3>この物件の台数・箇所数</h3><div className="form-grid">{applicable.map(t=><Amount key={t.id} label={`${t.name}の台数・箇所数`} value={units[t.id]??0} max={10000} onChange={n=>onUnits({...units,[t.id]:n})}/>)}</div>
 {property.constructionYear===undefined&&<p className="deduction-notice">①で建築年月を登録してください。未登録の場合、故障時期・必要積立を計算できません。</p>}
 <PropertyWarrantyEnrollment value={warrantyEnrollment(property)} company={property.managementCompany} targets={targets} onChange={onWarranty}/>
 <h3>この物件の故障予定とオーナー負担（選択中の予測）</h3>
 <div className="comparison-scroll annual-table-scroll"><table><thead><tr><th>故障年月</th><th>対象</th><th>メンテ費総額</th><th>補償額</th><th>オーナー負担</th></tr></thead><tbody>{events.map(e=><tr key={e.id}><td>{e.year}年{e.month}月</td><td>{e.name}</td><td>{yen(e.gross)}円</td><td>{yen(e.covered)}円</td><td>{yen(e.amount)}円</td></tr>)}</tbody></table></div>{events.length===0&&<p>対象の台数・建築年月・試算期間内の故障予定を確認してください。</p>}
 <p className="fine-print">メンテ積立はオーナー負担分を対象に行います。次回分は前回の故障後から積み立てます。内部積立はCFから控除してBSへ移し、故障時は不足分だけCFへ追加控除します。PLには実費全額を計上し、保証料は加入月以後の実支払に反映します。保証分は収入へ上乗せせず、自己負担額から控除します。大規模改良の資産計上区分は行わず税務上の修繕費として概算します。</p>
 </section>;
}
