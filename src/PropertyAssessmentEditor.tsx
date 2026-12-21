import type {Property} from './calculator';
import {useMemo} from 'react';
import {amenityItems,assessmentChecks,accountingChecks,assessProperty,costDrivers,documentItems,normalizeAssessment,riskItems,type PropertyAssessment,type Review,type Presence} from './propertyAssessment';

const yen=(n:number)=>Math.round(n).toLocaleString('ja-JP');
function NumberInput({label,value,onChange,min=0,max=1e12,step=1}:{label:string;value:number|undefined;onChange:(v:number|undefined)=>void;min?:number;max?:number;step?:number}){
 return <label className="field"><span>{label}</span><input type="number" value={value??''} min={min} max={max} step={step} placeholder="未入力" onChange={e=>{const n=e.target.valueAsNumber;if(e.target.value==='')onChange(undefined);else if(Number.isFinite(n)&&n>=min&&n<=max&&(step!==1||Number.isInteger(n)))onChange(n);}}/></label>;
}
function ReviewInput({label,hint,value,onChange,scored=false}:{label:string;hint?:string;value?:Review;onChange:(r:Review)=>void;scored?:boolean}){
 return <div className="assessment-review"><label className="field"><span>{label}{scored&&<small>（１点）</small>}</span>{hint&&<small>{hint}</small>}<select value={value?.status??'unknown'} onChange={e=>onChange({...value,status:e.target.value as Review['status']})}><option value="unknown">未確認</option><option value="good">確認済み・問題なし{scored?'（１点）':''}</option><option value="partial">一部確認・要改善{scored?'（0.5点）':''}</option><option value="issue">懸念あり{scored?'（０点）':''}</option><option value="na">対象外（理由必須）</option></select></label><input aria-label={`${label}の根拠・メモ`} placeholder="確認資料・懸念点・対象外の理由" value={value?.note??''} onChange={e=>onChange({status:value?.status??'unknown',note:e.target.value})}/>{value?.status==='na'&&!value.note?.trim()&&<small className="negative-text">理由を入力するまで未確認として扱います。</small>}</div>;
}
export function AssessmentBadge({value}:{value:unknown}){
 const s=assessProperty(value);
 return <div className="assessment-badge"><strong>{s.score===null?'未評価':`${s.score.toFixed(1)} / 10点`}</strong><small>確認率 {Math.round(s.coverage)}%{s.coverage<100?'・暫定':''}</small><small>懸念 {s.issues}件／対象外 {s.excluded}項目</small></div>;
}
export function PropertyAssessmentEditor({property,referenceYear,onChange}:{property:Property;referenceYear:number;onChange:(a:PropertyAssessment)=>void}){
 const a=normalizeAssessment(property.assessment)??{};
 const set=(patch:Partial<PropertyAssessment>)=>onChange({...property.assessment,...patch});
 const score=useMemo(()=>assessProperty({checks:property.assessment?.checks,drivers:property.assessment?.drivers,funding:property.assessment?.funding}),[property.assessment?.checks,property.assessment?.drivers,property.assessment?.funding]);
 const f=a.funding??{basis:'building' as const,startYear:referenceYear,years:30,increase:0,costInflation:0,complete:false,works:[]};
 const fund=(patch:Partial<typeof f>)=>set({funding:{...f,...patch,complete:patch.complete??false}});
 const presenceOptions=<><option value="unknown">未確認</option><option value="yes">あり・可</option><option value="some">一部あり・条件付き</option><option value="no">なし・不可</option></>;
 return <section className="card property-assessment">
  <div className="section-title"><h2>購入判断・管理と修繕・設備</h2><span className="pill">物件ごと</span></div>
  <div className="assessment-overview"><AssessmentBadge value={a}/><p>修繕７点＋管理３点の比較評価です。未確認は加点せず、確認率を併記します。対象外は理由を入力した項目だけ分母から除き、10点に換算します。確認率・対象範囲を揃えて比較してください。書類・リスク・設備は点数と別に確認します。</p></div>
  <p className="fine-print">アプリ独自の評価で、管理計画認定や適法性・安全性・将来費用の保証ではありません。入力内容は収支計算に自動加算しません。高得点でも、書類・権利・災害等に懸念がある物件は個別に確認してください。</p>
  <div className="form-grid"><label className="field"><span>評価する物件の状態</span><select value={a.lifecycle??'existing'} onChange={e=>set({lifecycle:e.target.value as 'new'|'existing',checks:{...a.checks,collection:{status:'unknown'},condition:{status:'unknown'}}})}><option value="existing">中古（積立・修繕実績あり）</option><option value="new">新築（積立実績なし・将来計画で確認）</option></select></label><label className="field"><span>資料の確認日</span><input type="date" value={a.checkedOn??''} onChange={e=>set({checkedOn:e.target.value})}/></label></div>
  <label className="field"><span>資料名・提供者・参照URLなど</span><textarea rows={2} value={a.evidence??''} onChange={e=>set({evidence:e.target.value})}/></label>
  <details className="assessment-section"><summary>書類・権利・災害リスク（点数とは別に確認）</summary>
   <p className="fine-print">未発行・紛失・未閲覧を区別します。紛失の場合は台帳記載事項証明等で確認できる場合があります。新築で未竣工の場合は取得予定と引渡し条件も確認してください。</p>
   <div className="assessment-grid">{documentItems.map(([id,label])=><label className="field" key={id}><span>{label}</span><select value={a.documents?.[id]??'unknown'} onChange={e=>set({documents:{...a.documents,[id]:e.target.value}})}><option value="unknown">未確認</option><option value="verified">発行済み・写し等を確認</option><option value="unseen">発行済みと説明・未閲覧</option><option value="lost">紛失・代替資料を要確認</option><option value="notIssued">未発行</option><option value="pending">新築等で取得予定</option></select></label>)}</div>
   <div className="assessment-grid">{riskItems.map(([id,label])=><ReviewInput key={id} label={label} value={a.risks?.[id]} onChange={r=>set({risks:{...a.risks,[id]:r}})}/>)}</div>
  </details>
  <details className="assessment-section"><summary>修繕積立・長期修繕計画の評価（７点）</summary>
   <div className="assessment-grid">{assessmentChecks.filter(c=>c.group==='修繕').map(c=><ReviewInput scored key={c.id} label={a.lifecycle==='new'&&'newLabel' in c?c.newLabel:c.label} hint={c.hint} value={a.checks?.[c.id]} onChange={r=>set({checks:{...a.checks,[c.id]:r}})}/>)}</div>
   <h3>将来の積立資金と工事予定（資金不足なしで２点）</h3>
   <p>管理組合全体と自分の負担分を混ぜず、同じ範囲の金額を円で入力してください。新築は初期基金（なければ０円）から計算します。中古は基準年１月時点の残高を使います。売却後も含む建物の長期計画として評価します。</p>
   <p className="fine-print">金額の対象範囲を変更すると、混在を防ぐため残高・積立収入・工事予定をクリアします。②からの取り込みも、この欄の工事予定を置き換えます。</p>
   <div className="assessment-grid"><label className="field"><span>金額の対象範囲</span><select value={f.basis} onChange={e=>{if(e.target.value!==f.basis)set({funding:{...f,basis:e.target.value as typeof f.basis,balance:undefined,annualContribution:undefined,works:[],complete:false}});}}><option value="building">管理組合・建物全体</option><option value="property">この物件の所有者負担分（一棟は一棟全体）</option></select></label>
   <NumberInput label="基準年（１月から計算）" value={f.startYear} min={1900} max={2300} onChange={v=>{if(v!==undefined)fund({startYear:v});}}/>
   <NumberInput label="計画期間（年）" value={f.years} min={1} max={60} onChange={v=>{if(v!==undefined)fund({years:v});}}/>
   <NumberInput label="期首残高・初期基金（円）" value={f.balance} onChange={v=>fund({balance:v})}/>
   <NumberInput label="初年度の年間積立収入（円）" value={f.annualContribution} onChange={v=>fund({annualContribution:v})}/>
   <NumberInput label="年間積立収入の毎年の増加率（%）" value={f.increase} max={100} step={.1} onChange={v=>{if(v!==undefined)fund({increase:v});}}/>
   <NumberInput label="工事費の毎年の上昇率（%）" value={f.costInflation} max={100} step={.1} onChange={v=>{if(v!==undefined)fund({costInflation:v});}}/></div>
   <p className="fine-print">積立収入は各月均等、工事費は支払月に計上。工事費は基準年価格を入力し、指定した上昇率で実施年まで増額します。運用益・借入・一時金は見込みません。年間一律増額に合わない段階増額は保守的な金額で試算し、詳細をメモしてください。</p>
   {f.works.map(w=><div className="assessment-work" key={w.id}><label className="field"><span>工事名</span><input value={w.name} onChange={e=>fund({works:f.works.map(x=>x.id===w.id?{...x,name:e.target.value}:x)})}/></label><NumberInput label="実施年" value={w.year} min={1900} max={2300} onChange={v=>{if(v!==undefined)fund({works:f.works.map(x=>x.id===w.id?{...x,year:v}:x)});}}/><NumberInput label="月" value={w.month} min={1} max={12} onChange={v=>{if(v!==undefined)fund({works:f.works.map(x=>x.id===w.id?{...x,month:v}:x)});}}/><NumberInput label="基準年価格（円）" value={w.amount} onChange={v=>fund({works:f.works.map(x=>x.id===w.id?{...x,amount:v??0}:x)})}/><button type="button" className="text-link" onClick={()=>fund({works:f.works.filter(x=>x.id!==w.id)})}>削除</button></div>)}
   <div className="assessment-actions"><button type="button" className="secondary-button" disabled={f.works.length>=200} onClick={()=>fund({works:[...f.works,{id:crypto.randomUUID(),name:'',year:f.startYear+Math.min(14,f.years-1),month:1,amount:0}]})}>＋ 工事予定を追加</button>
   {f.basis==='property'&&<button type="button" className="secondary-button" disabled={!property.repairEvents?.length} onClick={()=>fund({works:(property.repairEvents??[]).flatMap(e=>[{id:crypto.randomUUID(),name:e.name,year:e.year,month:e.month,amount:e.amount},...(e.second?[{id:crypto.randomUUID(),name:`${e.name}（２回目）`,...e.second,amount:e.second.amount??e.amount}]:[])])})}>②の個人修繕計画から置き換える</button>}</div>
   <label className="check-label"><input type="checkbox" checked={f.complete} onChange={e=>fund({complete:e.target.checked})}/>現在の修繕積立金残高を踏まえた計画であると説明を受け、必要な工事・資金・増額根拠を資料で確認し、評価期間全体の計画を入力した</label>
   <p className="fine-print">この確認がない場合・有効な工事予定がない場合・期間外の工事がある場合は、２点分は未確認です。②から取り込む場合も、管理組合の公式計画の代わりにはなりません。</p>
   {score.funding?<><p className={score.funding.shortage?'negative-text':'positive'}>最低残高 {yen(score.funding.min)}円／{score.funding.shortage?`最初の不足：${score.funding.shortage}`:'入力範囲で資金不足なし'}{!score.funding.ready?'（採点条件は未確認）':''}</p>{score.funding.outside>0&&<p role="alert">期間外の工事が{score.funding.outside}件あります。計画期間または年月を見直してください。</p>}<details><summary>年ごとの積立残高を見る</summary><div className="assessment-funding-scroll"><table><thead><tr><th>年</th><th>積立収入</th><th>修繕支払</th><th>年末残高</th></tr></thead><tbody>{score.funding.rows.map(r=><tr key={r.year}><th scope="row">{r.year}</th><td>{yen(r.contribution)}円</td><td>{yen(r.paid)}円</td><td className={r.balance<0?'negative-text':''}>{yen(r.balance)}円</td></tr>)}</tbody></table></div></details></>:<p>残高と年間積立収入を入力すると、将来残高を表示します。</p>}
  </details>
  <details className="assessment-section"><summary>管理費の妥当性・外観から分かる維持負担（３点）</summary>
   <div className="assessment-grid">{assessmentChecks.filter(c=>c.group==='管理').map(c=><ReviewInput scored key={c.id} label={c.label} hint={c.hint} value={a.checks?.[c.id]} onChange={r=>set({checks:{...a.checks,[c.id]:r}})}/>)}</div>
   <h3>会計・資金管理の詳細確認</h3>
   <p className="fine-print">各項目の確認結果と根拠を記録し、上の「管理費と修繕積立金の会計」の１点分にまとめて評価してください。詳細項目は別加点せず、10点満点の配点は変わりません。新築で実績がないものは未確認または対象外の理由を残し、引渡し後の運用予定を確認してください。</p>
   <div className="assessment-grid">{accountingChecks.map(c=><ReviewInput key={c.id} label={c.label} hint={c.hint} value={a.checks?.[c.id]} onChange={r=>set({checks:{...a.checks,[c.id]:r}})}/>)}</div>
   <h3>共用設備・敷地の維持費が予算に反映されているか（１点）</h3><p className="fine-print">すべての有無を確認後、ある設備のうち予算確認済みの割合を加点します。すべて「なし」と確認した場合は１点です。「一部あり」も維持費の確認対象です。設備が多いこと自体は減点しません。</p>
   <div className="assessment-grid">{costDrivers.map(([id,label])=>{const d=a.drivers?.[id]??{presence:'unknown' as Presence,budgeted:false};return <div key={id}><label className="field"><span>{label}</span><select value={d.presence} onChange={e=>set({drivers:{...a.drivers,[id]:{presence:e.target.value as Presence,budgeted:false}}})}>{presenceOptions}</select></label>{['yes','some'].includes(d.presence)&&<label className="check-label"><input type="checkbox" checked={d.budgeted} onChange={e=>set({drivers:{...a.drivers,[id]:{...d,budgeted:e.target.checked}}})}/>維持・更新費を予算／修繕計画で確認済み</label>}</div>;})}</div>
  </details>

  <label className="field"><span>購入判断のメモ・懸念点・設備の対象戸数</span><textarea rows={4} value={a.notes??''} onChange={e=>set({notes:e.target.value})}/></label>
  <p className="fine-print">確認観点：<a href="https://www.mansion-info.mlit.go.jp/certification/" target="_blank" rel="noreferrer">国土交通省・管理計画認定基準</a>／<a href="https://www.city.osaka.lg.jp/toshikeikaku/page/0000020477.html" target="_blank" rel="noreferrer">建築確認・検査の確認資料</a>／<a href="https://disaportal.gsi.go.jp/" target="_blank" rel="noreferrer">ハザードマップ</a>／<a href="https://www.mlit.go.jp/jutakukentiku/house/content/001722069.pdf" target="_blank" rel="noreferrer">賃貸検索の設備項目例</a></p>
 </section>;
}

export function PropertyAmenitiesEditor({property,onChange}:{property:Property;onChange:(a:PropertyAssessment)=>void}){
 const a=normalizeAssessment(property.assessment)??{};
 return <section className="card property-amenities"><div className="section-title"><h2>賃貸検索の設備・入居条件（有無を比較）</h2><span className="pill">点数対象外</span></div><p className="fine-print">入居者により必要条件は異なるため、設備数は管理・修繕の点数に加えません。一棟で部屋ごとに異なる場合は「一部あり」を選び、対象戸数等を購入判断のメモに記入してください。</p><div className="assessment-grid">{amenityItems.map(([id,label])=><label key={id} className="field"><span>{label}</span><select value={a.amenities?.[id]??'unknown'} onChange={e=>onChange({...property.assessment,amenities:{...a.amenities,[id]:e.target.value as Presence}})}><option value="unknown">未確認</option><option value="yes">あり・可</option><option value="some">一部あり・条件付き</option><option value="no">なし・不可</option></select></label>)}</div></section>;
}
