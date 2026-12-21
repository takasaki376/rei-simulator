import {MoneySummary} from './MoneySummary';
import {MonthlyBreakdownCopyButton} from './MonthlyBreakdownCopyButton';
import {PeriodSwitch} from './PeriodSwitch';
import {yearlyChartBudget} from './periodSummary';
import {monthlyChartBudget,monthlyChartExpenseItems} from './monthlyChartBudget';
import {RepairMonthDetailsButton} from './RepairMonthDetailsButton';
import {useMemo,useState} from 'react';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';

const money=(n:number)=>Math.round(n).toLocaleString('ja-JP');
export function MonthlyCashFlowChart({property,rows}:{property:Property;rows:AnnualProjectionRow[]}){
 const [period,setPeriod]=useState<'year'|'month'>('month');
 const [year,setYear]=useState('all');
 const [includeTaxes,setIncludeTaxes]=useState(false);
 const [selectedMonth,setSelectedMonth]=useState<number|null>(null);
 const displayYear=year==='all'||rows.some(row=>row.calendarYear===Number(year))?year:'all';
 const all=useMemo(()=>monthlyChartBudget(monthlyBreakdown(property,rows)),[property,rows]);
 // Compare recurring rental operations only; sale-related cash flows remain in annual CF.
 const items=monthlyChartExpenseItems.filter(item=>!['saleIncomeTax','saleResidentTax'].includes(item.key)
  &&(includeTaxes||!['incomeTax','residentTax'].includes(item.key)));
 const grouped=useMemo(()=>period==='year'?yearlyChartBudget(all):all,[period,all]);
 const data=grouped.filter(m=>displayYear==='all'||(period==='year'?m.year<=Number(displayYear):m.year===Number(displayYear))).map(m=>{
  const expenses=items.reduce((sum,item)=>sum+m.expenses[item.key],0);
  return {...m,displayExpenses:expenses,displayCash:m.income-expenses};
 });
 const shown=data.find(m=>m.elapsedMonths===selectedMonth)??data[0];
 const positives=data.map(m=>items.reduce((sum,item)=>sum+Math.max(0,m.expenses[item.key]),0));
 const negatives=data.map(m=>items.reduce((sum,item)=>sum+Math.min(0,m.expenses[item.key]),0));
 const min=Math.min(0,...negatives),max=Math.max(1,...positives,...data.map(m=>m.income));
 const span=max-min;
 const y=(n:number)=>30+(max-n)/span*250;
 const step=820/Math.max(1,data.length);
 const x=(i:number)=>85+(i+.5)*step;
 const line=data.map((m,i)=>`${x(i)},${y(m.income)}`).join(' ');
 const yearInterval=5;
 return <section className="monthly-cash-flow"><div className="section-title"><h3>{period==='year'?'年ごと':'月ごと'}の家賃収入と支出・空室リスク</h3><span className="pill">折れ線：家賃 ／ 棒：支出・メンテ積立</span></div>
  <div className="monthly-chart-controls"><PeriodSwitch label="家賃収入と支出の表示単位" value={period} onChange={v=>{setPeriod(v);setSelectedMonth(null);}}/><label className="field"><span>表示する期間</span><select aria-label="家賃収入と支出の表示期間" value={displayYear} onChange={e=>{setYear(e.target.value);setSelectedMonth(null);}}><option value="all">全期間</option>{rows.map(row=><option key={row.calendarYear} value={row.calendarYear}>{period==='year'?`${rows[0].calendarYear}年～${row.calendarYear}年まで`:`${row.calendarYear}年（${row.year}年目）`}</option>)}</select></label><label className="check-label"><input type="checkbox" checked={includeTaxes} onChange={e=>setIncludeTaxes(e.target.checked)}/>本業の税効果（所得税・住民税）も表示</label></div>
  <p className="fine-print">{period==='year'&&'年単位は試算開始年から指定年までを表示し、各年の収入・支出を合計します。積立金残高は年末時点、横軸の年ラベルは５年おきです。'}本業の税効果を除く表示では、家賃の折れ線が支出・メンテ積立の棒を上回る月は、メンテ積立後の収支がプラスです。故障月の実費は棒に重ねず、毎月のメンテ積立金へ置き換えて表示します。CF・PLは実費のままです。本業の税効果による還付・軽減も含む収支は下の金額で確認できます。２年ごとの家賃改定と、金利見直しによる返済額の変化を比較できます。空室リスクは独立した予測上の控除です（OFFは０円）。売却翌月から家賃・通常の保有費用は０円です。固定資産税の未払分は売却後も指定月に支払います。棒や折れ線上の点を選ぶと、その月の内訳が表示されます。</p>
  <div className="monthly-chart-legend"><span><i className="rent-line-key"/>賃貸収入（家賃・更新料の満額）</span>{items.map(item=><span key={item.key}><i style={{background:item.color}}/>{item.label}</span>)}</div>
  <div className="monthly-chart-scroll"><svg className="monthly-combo-chart" viewBox="0 0 940 330" role="img" aria-label={`${period==='year'?'年':'月'}ごとの家賃収入と支出・メンテ積立金のグラフ`}>
   {[0,.25,.5,.75,1].map(t=>{const v=max-span*t;return <g key={t}><line x1="85" x2="905" y1={y(v)} y2={y(v)} stroke="#dde5df"/><text x="76" y={y(v)+4} textAnchor="end">{money(v/10000)}万円</text></g>;})}
   <line x1="85" x2="905" y1={y(0)} y2={y(0)} stroke="#8e9f94"/>
   {data.map((m,i)=>{let pos=0,neg=0;return <g key={m.elapsedMonths} onClick={()=>setSelectedMonth(m.elapsedMonths)}>
    {items.map(item=>{const amount=m.expenses[item.key];const start=amount>=0?pos:neg;if(amount>=0)pos+=amount;else neg+=amount;return <rect key={item.key} data-expense-key={item.key} x={x(i)-step*.36} width={Math.max(.5,step*.72)} y={y(Math.max(start,start+amount))} height={Math.abs(amount)/span*250} fill={item.color}><title>{m.year}年{period==='month'?`${m.month}月`:''}：{item.label} {money(amount)}円／賃貸収入 {money(m.income)}円／月間収支 {money(m.displayCash)}円</title></rect>;})}
    {(period==='year'?(m.year-rows[0].calendarYear)%yearInterval===0:displayYear!=='all'||m.month===1&&(m.year-rows[0].calendarYear)%yearInterval===0)&&<text className="monthly-chart-year-label" x={x(i)} y="306" textAnchor="middle">{period==='year'||displayYear==='all'?`${m.year}年`:`${m.month}月`}</text>}
   </g>;})}
   <polyline points={line} fill="none" stroke="#245e43" strokeWidth="3"/>
   {data.map((m,i)=><circle key={m.elapsedMonths} cx={x(i)} cy={y(m.income)} r={displayYear==='all'?2:4} fill="#245e43" onClick={()=>setSelectedMonth(m.elapsedMonths)}><title>{m.year}年{period==='month'?`${m.month}月`:''}：賃貸収入 {money(m.income)}円／支出・メンテ積立 {money(m.displayExpenses)}円／収支 {money(m.displayCash)}円</title></circle>)}
  </svg></div>
  {shown&&<><div className="monthly-chart-controls"><label className="field"><span>内訳を見る{period==='year'?'年':'月'}</span><select value={shown.elapsedMonths} onChange={e=>setSelectedMonth(Number(e.target.value))}>{data.map(m=><option key={m.elapsedMonths} value={m.elapsedMonths}>{m.year}年{period==='month'?`${m.month}月`:''}{m.owned?'':'（売却後）'}</option>)}</select></label>{period==='month'&&<RepairMonthDetailsButton key={shown.elapsedMonths} property={property} rows={rows} elapsedMonths={shown.elapsedMonths}/>}<div className="monthly-chart-net"><span>この{period==='year'?'年':'月'}の収支（メンテ積立後）{includeTaxes?'（本業の税効果込み）':'（不動産投資のみ）'}</span><strong className={shown.displayCash>=0?'positive':'negative-text'}>{shown.displayCash>=0?'+':''}{money(shown.displayCash)} 円</strong></div></div><MoneySummary value={shown.money} title="この期間の通常運用：収支の３区分"/><div className="monthly-chart-breakdown"><span>家賃収入（登録家賃）<strong>{money(shown.registeredRent)} 円</strong></span><span>家賃の予測増減<strong>{money(shown.rentSimulation)} 円</strong></span><span>更新料（オーナー受取分）<strong>{money(shown.renewalIncome)} 円</strong></span>{items.map(item=><span key={item.key}>{item.label}<strong>{item.key==='vacancyLoss'&&shown.expenses[item.key]>0?'−':''}{money(shown.expenses[item.key])} 円</strong></span>)}<span>支出・メンテ積立の合計（還付・軽減は控除）<strong>{money(shown.displayExpenses)} 円</strong></span>{(property.repairEvents?.length||Object.values(property.repairUnits??{}).some(n=>n>0))?<><span>メンテ費（オーナー負担・実費／CF・PL用、棒には含めない）<strong>{money(shown.expenses.repair)} 円</strong></span><span>メンテ積立金からの実際の支払い（参考・棒には含めない）<strong>{money(shown.repairPayment)} 円</strong></span><span>メンテ積立金残高<strong>{money(shown.repairFundBalance)} 円</strong></span></>:null}</div></>}
  <MonthlyBreakdownCopyButton property={property} rows={rows} includeTaxes={includeTaxes}/>
  <p className="fine-print">この月次比較には、売却代金・売却諸費用・残債一括返済・譲渡所得税（所得税等・住民税分）のすべてと、購入時の自己負担を含めません。総損益・年次収支・CFでは、従来どおり売却関連の収入と費用を計上します。管理費・修繕積立金は③の費用インフレの期間・改定間隔・上昇率で改定し、賃料割合の管理委託費は家賃に連動します。その他の設定額は据え置きです。固定資産税は５月・６月・12月・翌年３月の４回払い、税理士費用は月割り、年払い・複数年払い保険は試算初年１月と更新年１月の一括支払いです。このグラフでは本業の税効果を選択しても譲渡所得税は表示しません。本業の税効果の表示時は所得税等の追加納付・還付も翌年３月、住民税を普通徴収の６・８・10月と翌年１月に配分します。本業の税効果は物件なしとの差額で、還付・軽減は棒の０円より下に表示します。実際の納付日・税額端数や予定納税、保険の解約返戻金は未反映です。</p>
 </section>;
}






