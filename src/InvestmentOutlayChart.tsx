import {useState} from 'react';
import type {OwnerCostBreakdown} from './ownerContributions';
import {OwnerContributionPie} from './OwnerContributionPie';

export type InvestmentOutlayPoint={calendarYear:number;owner:number;withTransfers:number;balance:number;ownerBreakdown:OwnerCostBreakdown};
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+'円';
export function InvestmentOutlayChart({data}:{data:InvestmentOutlayPoint[]}){
 const [selected,setSelected]=useState<number|null>(null);
 const shown=data.find(r=>r.calendarYear===selected)??data.at(-1);
 const max=Math.max(1,...data.flatMap(r=>[r.owner,r.withTransfers,r.balance]));
 const y=(value:number)=>25+(max-value)/max*205;
 const step=620/Math.max(1,data.length),x=(i:number)=>65+(i+.5)*step;
 const points=(key:'owner'|'withTransfers')=>data.map((r,i)=>`${x(i)},${y(r[key])}`).join(' ');
 return <section className="investment-outlay-chart"><h3>支出の累計と残債合計</h3>
 <div className="projection-legend"><span style={{color:'#396d60'}}>━ オーナー拠出分の累計</span><span style={{color:'#b57938'}}>━ 他物件からの充当を含む累計</span><span style={{color:'#9db5c7'}}>■ ローン残債合計（年末）</span></div>
 <svg className="projection-chart" viewBox="0 0 720 270" role="img" aria-label="オーナー拠出分と他物件からの充当を含む支出累計の折れ線、および年末残債合計の棒グラフ">
  {[0,.25,.5,.75,1].map(t=><g key={t}><line x1="65" x2="685" y1={y(max*t)} y2={y(max*t)} stroke="#e5ebe8"/><text x="58" y={y(max*t)+4} textAnchor="end">{Math.round(max*t/10000).toLocaleString('ja-JP')}</text></g>)}<text x="6" y="12">万円</text>
  {data.map((r,i)=><g key={r.calendarYear} onClick={()=>setSelected(r.calendarYear)}><rect data-series="loan-balance" x={x(i)-step*.32} y={y(r.balance)} width={Math.max(.5,step*.64)} height={y(0)-y(r.balance)} fill="#9db5c7"><title>{r.calendarYear}年末：残債合計 {money(r.balance)}</title></rect>{(i===0||(r.calendarYear-data[0].calendarYear)%5===0)&&<text x={x(i)} y="254" textAnchor="middle">{r.calendarYear}年</text>}</g>)}
  <polyline data-series="owner-outlay" points={points('owner')} fill="none" stroke="#396d60" strokeWidth="3"/>
  <polyline data-series="outlay-with-transfers" points={points('withTransfers')} fill="none" stroke="#b57938" strokeWidth="2.5" strokeDasharray="6 3"/>
  {data.map((r,i)=><g key={r.calendarYear} onClick={()=>setSelected(r.calendarYear)}>{(['owner','withTransfers'] as const).map(key=><circle key={key} cx={x(i)} cy={y(r[key])} r="3" fill={key==='owner'?'#396d60':'#b57938'}><title>{r.calendarYear}年：{key==='owner'?'オーナー拠出分':'他物件からの充当を含む累計'} {money(r[key])}</title></circle>)}</g>)}
 </svg>
 {shown&&<><label className="field"><span>内訳を見る年</span><select aria-label="支出累計の内訳を見る年" value={shown.calendarYear} onChange={e=>setSelected(Number(e.target.value))}>{data.map(r=><option key={r.calendarYear} value={r.calendarYear}>{r.calendarYear}年</option>)}</select></label><div className="projection-summary"><span>オーナー拠出分の累計<strong>{money(shown.owner)}</strong></span><span>他物件からの充当を含む累計<strong>{money(shown.withTransfers)}</strong></span><span>他物件からの充当累計<strong>{money(shown.withTransfers-shown.owner)}</strong></span><span>ローン残債合計（年末）<strong>{money(shown.balance)}</strong></span></div><OwnerContributionPie year={shown.calendarYear} breakdown={shown.ownerBreakdown} total={shown.owner}/></>}
 </section>;
}
