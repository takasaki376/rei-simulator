import {useMemo,useState} from 'react';
import type {AnnualProjectionRow} from './annualStatements';
import {forecastLabels,type ForecastKey} from './forecasts';
import {integratedForecast,integratedAxes} from './integratedForecast';

const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+'円';
export function IntegratedForecastChart({rows,holding,forecast}:{rows:AnnualProjectionRow[];holding:AnnualProjectionRow[];forecast:ForecastKey|'standard'}){
 const label=forecast==='standard'?'標準予測':forecastLabels[forecast];
 const data=useMemo(()=>integratedForecast(rows,holding),[rows,holding]);
 const [hover,setHover]=useState<number|null>(null);
 const shown=data.find(row=>row.year===hover);
 if(!data.length)return <p role="status">この予測の入力条件を確認してください。</p>;
 const width=Math.max(860,data.length*23+150),step=(width-160)/data.length,x=(i:number)=>80+(i+.5)*step;
 const axes=integratedAxes(data.flatMap(r=>[r.annualCashFlow,r.income,r.expenses]),data.flatMap(r=>[r.cumulative,...(r.saleCumulative===null?[]:[r.saleCumulative])]));
 const colors={annualCashFlow:'#df547e',income:'#168a87',expenses:'#e77724'};
 const leftSeries=[['annualCashFlow','年間CF'],['income','年間賃貸収入（家賃・更新料）'],['expenses','年間支出額']] as const;
 const points=(key:typeof leftSeries[number][0])=>data.map((r,i)=>`${x(i)},${axes.left.y(r[key])}`).join(' ');
 const zero=axes.right.y(0);
 return <section className="integrated-forecast" data-forecast={forecast}><h3>統合グラフ：{label}（本業の税効果なし）</h3>
 <div className="integrated-forecast-legend">{leftSeries.map(([key,label])=><span key={key}><i style={{background:colors[key]}}/>{label}（左軸）</span>)}<span><i style={{background:'#d4a4df'}}/>累計CF（右軸）</span><span><i style={{background:'#94bbdf'}}/>各年末に売却した場合の累計（右軸）</span></div>
 <p className="fine-print">年間・累計CFは設定した売却年月を反映します。「各年末に売却した場合」は、その年末まで保有を続けて売却した場合の比較で、売却費用・残債・譲渡所得税・未払固定資産税を差し引いています。初期自己負担は購入年の年間CFと累計CFへ含めます。年間支出は購入時自己負担・運営費・通常返済・内部メンテ積立・積立不足分・売却費用・残債精算・譲渡所得税を含み、売却時の残積立を戻します。本業の所得税・住民税の増減は含めません。</p>
 <div className="integrated-forecast-scroll"><div className="integrated-forecast-plot" style={{width:`max(100%, ${width}px)`}} onMouseLeave={()=>setHover(null)}>
 <svg viewBox={`0 0 ${width} 375`} role="img" aria-label={`${label}の累計CF・各年末売却の累計の棒グラフと年間CF・家賃収入・支出の折れ線グラフ`}>
  <text x="6" y="16">年間：万円</text><text x={width-6} y="16" textAnchor="end">累計：万円</text>
  {axes.left.ticks.map((value,i)=><g key={i}><line x1="80" x2={width-80} y1={axes.left.y(value)} y2={axes.left.y(value)} stroke="#e1e8e3"/><text x="72" y={axes.left.y(value)+4} textAnchor="end">{Math.round(value/10000).toLocaleString('ja-JP')}</text><text x={width-72} y={axes.right.y(axes.right.ticks[i])+4}>{Math.round(axes.right.ticks[i]/10000).toLocaleString('ja-JP')}</text></g>)}
  {data.map((r,i)=><g key={r.year}><rect data-series="cumulative-cf" x={x(i)-step*.35} width={step*.7} y={Math.min(zero,axes.right.y(r.cumulative))} height={Math.abs(zero-axes.right.y(r.cumulative))} fill="#d4a4df"><title>{r.year}年：累計CF {money(r.cumulative)}</title></rect>{r.saleCumulative!==null&&<rect data-series="sale-cumulative" x={x(i)-step*.18} width={step*.36} y={Math.min(zero,axes.right.y(r.saleCumulative))} height={Math.abs(zero-axes.right.y(r.saleCumulative))} fill="#94bbdf"><title>{r.year}年：各年末売却の累計 {money(r.saleCumulative)}</title></rect>}{i%5===0&&<text x={x(i)} y="356" textAnchor="middle">{r.year}年</text>}</g>)}
  {leftSeries.map(([key])=><polyline key={key} data-series={key} points={points(key)} fill="none" stroke={colors[key]} strokeWidth="2.5"/>)}
  <line x1="80" x2={width-80} y1={zero} y2={zero} stroke="#6d8278" strokeWidth="1.5" strokeDasharray="5 3"/>
  {shown&&<g pointerEvents="none"><line x1={x(data.indexOf(shown))} x2={x(data.indexOf(shown))} y1="30" y2="330" stroke="#687d72" strokeDasharray="3 3"/>{leftSeries.map(([key])=><circle key={key} cx={x(data.indexOf(shown))} cy={axes.left.y(shown[key])} r="5" fill={colors[key]} stroke="white" strokeWidth="2"/>)}</g>}
  {data.map((r,i)=><rect key={r.year} className="integrated-year-target" data-year={r.year} x={80+i*step} y="30" width={step} height="300" fill="transparent" tabIndex={0} aria-label={`${r.year}年の統合グラフの内訳を表示`} onMouseEnter={()=>setHover(r.year)} onFocus={()=>setHover(r.year)} onBlur={()=>setHover(null)} onClick={()=>setHover(r.year)}/>)}
 </svg>
 {shown&&<div className="integrated-forecast-tooltip" role="status" style={{left:`clamp(8px, ${x(data.indexOf(shown))/width*100}%, calc(100% - 300px))`}}><strong>{shown.year}年（{shown.elapsedYear}年目）</strong><dl>{leftSeries.map(([key,label])=><div key={key}><dt style={{color:colors[key]}}>{label}</dt><dd>{money(shown[key])}</dd></div>)}<div><dt>累計CF</dt><dd>{money(shown.cumulative)}</dd></div><div><dt>各年末売却の累計</dt><dd>{shown.saleCumulative===null?'未算定':money(shown.saleCumulative)}</dd></div><div><dt>その年末の想定売却価格</dt><dd>{shown.hypotheticalSalePrice===null?'未算定':money(shown.hypotheticalSalePrice)}</dd></div>{shown.actualSaleIncome>0&&<div><dt>設定した売却代金の入金</dt><dd>{money(shown.actualSaleIncome)}</dd></div>}</dl></div>}
 </div></div><p className="fine-print">年の位置にマウスを重ねるかタップすると金額を表示します。２種類の棒は同じ０円基準から描き、累計同士を足して二重計上しないよう幅を変えて重ねています。</p>
 </section>;
}
