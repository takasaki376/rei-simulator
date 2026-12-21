import {useEffect,useState} from 'react';
import type {Property,ProjectionSettings} from './calculator';
import {repairPlan,type RepairEvent} from './repairPlan';
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP');
function NumberInput({label,value,min,max,unit,onChange}:{label:string;value:number;min:number;max:number;unit:string;onChange:(n:number)=>void}){
 const [draft,setDraft]=useState(String(value));useEffect(()=>setDraft(String(value)),[value]);
 return <label className="field"><span>{label}</span><div className="input-wrap"><input type="number" inputMode="numeric" min={min} max={max} step={1} value={draft} onFocus={e=>e.target.select()} onChange={e=>{setDraft(e.target.value);const n=e.target.valueAsNumber;if(Number.isInteger(n)&&n>=min&&n<=max)onChange(n);}} onBlur={()=>setDraft(String(value))}/><em>{unit}</em></div></label>;
}
export function RepairPlanEditor({property,settings,monthlyCashFlow,onChange}:{property:Property;settings:ProjectionSettings;monthlyCashFlow:number;onChange:(events:RepairEvent[])=>void}){
 const events=property.repairEvents??[];
 const startYear=settings.startYear??2026;
 const saleMonth=Math.min(settings.horizon*12,settings.saleAfterMonths??settings.horizon*12);
 const projection=repairPlan(property,startYear,settings.horizon,saleMonth);
 const change=(id:string,patch:Partial<RepairEvent>)=>onChange(events.map(event=>event.id===id?{...event,...patch}:event));
 return <section className="card repair-plan-editor"><div className="section-title"><h2>旧メンテ予定（互換設定）</h2><span className="pill">この物件専用</span></div>
 <p className="fine-print">移行前の予定をそのまま保持しています。共通メンテ対象と重複する予定は削除してください。初回の実施年月と必要額を登録すると、試算開始月から初回実施月末まで積み立てます。同じメンテの２回目は、初回支払いの翌月から積立を開始します。別の行のメンテ予定は独立した積立として合算します。積立は使える資金のCFから控除しBSの積立金へ計上します。メンテ費は積立から払い、不足分だけCFへ追加控除します。PLにはメンテ実費を計上します。</p>
 <div className="projection-summary"><span>試算開始時の必要積立額<strong>{money(projection.initialMonthly)} 円／月</strong></span><span>積立後に利用できる月額（初期条件・月額換算）<strong className={monthlyCashFlow-projection.initialMonthly<0?'negative-text':'positive'}>{money(monthlyCashFlow-projection.initialMonthly)} 円／月</strong></span></div>
 {events.length===0&&<p className="fine-print">メンテ予定は未登録です。「メンテ予定を追加」から登録できます。</p>}
 {projection.targets.map((event,index)=><fieldset className="rate-period" key={event.id}><legend>メンテ予定 {index+1}</legend><div className="form-grid">
 <label className="field"><span>メンテ内容・メモ</span><input value={event.name} maxLength={500} placeholder="例：外壁・屋根の塗装" onChange={e=>change(event.id,{name:e.target.value})}/></label>
 <NumberInput label="初回のメンテ費用" value={event.amount} min={0} max={10000000000} unit="円" onChange={amount=>change(event.id,{amount})}/>
 <NumberInput label="初回の実施年（西暦）" value={event.year} min={1900} max={2300} unit="年" onChange={year=>change(event.id,{year})}/>
 <label className="field"><span>初回の実施月（月末支払い）</span><select value={event.month} onChange={e=>change(event.id,{month:Number(e.target.value)})}>{Array.from({length:12},(_,i)=><option value={i+1} key={i+1}>{i+1}月</option>)}</select></label>
 </div><div className="rate-period-actions"><strong>{event.active?`月額 ${money(event.monthly)} 円 × 最大${event.due}か月`:'試算対象外'}</strong><button type="button" className="text-link" aria-label={`メンテ予定${index+1}を削除`} onClick={()=>onChange(events.filter(e=>e.id!==event.id))}>この予定を削除</button></div>
 <p className="fine-print">{event.due<1?'試算開始前の予定のため積立・支払いの計算から除外します。':event.due>saleMonth?'選択した売却月より後の予定のため積立・支払いの計算から除外します。':`${startYear}年１月～${event.year}年${event.month}月に積み立て、同月末に${money(event.amount)}円を積立金から支払います。１円単位で切り上げ、最終回は必要額に合わせて調整します。`}</p>
 <label className="check-label"><input type="checkbox" checked={event.second!==undefined} onChange={e=>change(event.id,{second:e.target.checked?{year:Math.min(2300,event.year+15),month:event.month}:undefined})}/>同じメンテを２回目も実施する</label>
 {event.second&&event.secondTarget&&<><div className="form-grid">
 <NumberInput label="２回目の実施年（西暦）" value={event.second.year} min={1900} max={2300} unit="年" onChange={year=>change(event.id,{second:{...event.second!,year}})}/>
 <label className="field"><span>２回目の実施月（月末支払い）</span><select value={event.second.month} onChange={e=>change(event.id,{second:{...event.second!,month:Number(e.target.value)}})}>{Array.from({length:12},(_,i)=><option value={i+1} key={i+1}>{i+1}月</option>)}</select></label>
 <NumberInput label="２回目のメンテ費用（初期値は初回と同額）" value={event.second.amount??event.amount} min={0} max={10000000000} unit="円" onChange={amount=>change(event.id,{second:{...event.second!,amount}})}/>
 </div>{!event.secondTarget.valid?<p className="deduction-notice" role="alert">２回目は初回より後の年月を指定してください。この２回目は計算対象外です。</p>:event.secondTarget.active?<p className="fine-print">２回目：{Math.max(0,Math.floor((event.secondTarget.start-1)/12))+startYear}年{(event.secondTarget.start-1)%12+1}月から{event.second.year}年{event.second.month}月まで、月額 {money(event.secondTarget.monthly)} 円を積み立てます（最大{event.secondTarget.duration}か月・最終回調整）。初回と２回目の積立は重複しません。</p>:<p className="fine-print">２回目は試算開始前または売却月より後のため計算対象外です。</p>}</>}
 </fieldset>)}

 <p className="fine-print">新しい予定は上の全物件共通マスターから登録してください。旧予定を新設定に移す場合は、重複を避けるため旧予定を削除してください。</p>
 <p className="fine-print">積立開始時の残高は０円です。積立は預金からの内部振替のため資産合計は変わらず、メンテ費の支払い時だけ資産合計が減ります。支払いはCF・PL・税金・総損益・ROI・CCRとは別管理です。BSの預金がマイナスの場合は積立原資の不足・持ち出しを表します。①の修繕積立金は外部に実際に支払う費用です。一棟アパートでは未設定の初期推計を０円とし、手入力済みの金額は維持します。</p>
 </section>;
}
