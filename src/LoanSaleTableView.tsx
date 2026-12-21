import {buildingAgeAt} from './building';
import {useMemo,useRef,useState} from 'react';
import {ChartNoAxesCombined} from 'lucide-react';
import {ratePeriodErrors,type Property,type ProjectionSettings,type Profile} from './calculator';
import {loanSaleTable} from './loanSaleTable';
import {saleCellColor} from './saleCellColor';
import {yearAgeDetails} from './ageLabels';
import {useCalculationCompletion} from './DeferredCalculationPanel';

const yen=(n:number)=>Math.round(n).toLocaleString('ja-JP');
const range=(min:number,max:number,format:(n:number)=>string)=>Math.abs(min-max)<.000001?format(min):`${format(min)}〜${format(max)}`;
export function LoanSaleTable({property,settings,profile,onSelect}:{property:Property;settings:ProjectionSettings;profile:Profile;onSelect:(months:number,ratio:number)=>void}){
 const [net,setNet]=useState(true),[everyYear,setEveryYear]=useState(true);
 const left=useRef<HTMLDivElement>(null),right=useRef<HTMLDivElement>(null);
 const pendingScroll=useRef(new WeakMap<HTMLDivElement,number>());
 const synchronize=(source:HTMLDivElement,target:HTMLDivElement|null)=>{
  const expected=pendingScroll.current.get(source);
  pendingScroll.current.delete(source);
  if(expected!==undefined&&Math.abs(expected-source.scrollTop)<.5)return;
  if(target&&Math.abs(target.scrollTop-source.scrollTop)>.5){
   pendingScroll.current.set(target,source.scrollTop);
   target.scrollTop=source.scrollTop;
  }
 };
 const errors=ratePeriodErrors(settings);
 const table=useMemo(()=>errors.length?null:loanSaleTable(property,settings,profile),[property,settings,profile,errors.join('|')]);
 useCalculationCompletion(table!==null);
 if(!table)return <section className="card"><h2>ローン返済・売却比較</h2><p role="alert">③の金利・家賃スケジュールを修正してください：{errors.join(' ')}</p></section>;
 const selectedMonth=Math.min(settings.horizon*12,settings.saleAfterMonths??settings.horizon*12);
 const selectedRatio=settings.salePriceRatio??100;
 const sales=table.sales.filter(m=>m.elapsedMonths===selectedMonth||m.elapsedMonths===table.maxMonth||m.elapsedMonths===Math.round(property.years*12)||(m.month===12&&(everyYear||m.year===1||m.year%5===0)));
 const ageAt=(year:number,month:number)=>buildingAgeAt(property.constructionYear,year,property.constructionMonth,month);
 const initialAge=ageAt(settings.startYear??2026,1);
 const condo=(property.propertyType??'condominium')==='condominium';
 const initialBoundary=condo&&initialAge!==undefined&&initialAge>=20;
 const boundaryMonth=condo&&!initialBoundary?sales.find(row=>{const age=ageAt(row.calendarYear,row.month);return age!==undefined&&age>=20;})?.elapsedMonths:undefined;
 return <section className="card loan-sale-card">
  <div className="section-title"><h2>ローン返済表・売却価格別の残金</h2><span className="pill">{property.name||'選択中の物件'}</span></div>
  <p>②のローン条件と③の金利変動スケジュールで計算します。各年の売却比較は、その時点まで保有した場合の試算です。現在指定している売却時期で返済表を打ち切りません。</p>
  <dl className="loan-sale-summary"><div><dt>購入価格</dt><dd>{yen(property.price*10000)}円</dd></div><div><dt>頭金／借入額</dt><dd>{yen(property.down*10000)}円／{yen(table.initialBalance)}円</dd></div><div><dt>初期金利／返済期間</dt><dd>{property.rate}%／{property.years}年</dd></div><div><dt>試算開始</dt><dd>{settings.startYear??2026}年１月</dd></div></dl>
  <div className="loan-sale-controls"><label className="field"><span>売却残金の表示</span><select value={net?'net':'gross'} onChange={e=>setNet(e.target.value==='net')}><option value="net">売却諸費用・譲渡所得税を控除後</option><option value="gross">資料と同じ：売却価格−ローン残高（費用控除前）</option></select></label><label className="check-label"><input type="checkbox" checked={everyYear} onChange={e=>{setEveryYear(e.target.checked);if(left.current)left.current.scrollTop=0;if(right.current)right.current.scrollTop=0;}}/>毎年表示（左右共通）</label></div>
  <details className="loan-sale-notes"><summary>計算・表示の説明</summary>
   <p className="fine-print">元利均等返済。金利見直し時に残債と残り期間から返済額を再計算します。年内に変わる金利・月額は範囲で表示します。年途中の行は、その年の１月から表示月までの返済額・利息・元金です。完済後の返済額は０円です。</p>
   <p className="fine-print">{net?'売却価格−ローン残高−③の売却諸費用−譲渡所得税（所得税等・住民税の合計）。':'売却価格−ローン残高のみ。売却諸費用・譲渡所得税を差し引く前の参考額です。'}保有中の家賃収支・初期自己負担は含みません。マイナスは売却時の不足額です。</p>
   <p className="fine-print">土地価格相当は①の建物割合から求めた「購入価格×{Number((100-property.buildingRatio).toFixed(4))}%」で、土地の査定価格ではありません。表は返済期間＋10年まで表示できます。</p>
  </details>
  {condo&&<p className="fine-print">赤い太線は築20年以上になる境目です。購入時点で築20年以上の場合は開始時点の上に表示します。築年数は登録した建築年月から算出します。</p>}
  <p className="loan-sale-instruction"><ChartNoAxesCombined size={16} aria-hidden="true"/> 各金額のアイコンで売却価格・年月を③に反映します。縦スクロールは左右同期、横スクロールは個別です。</p>
  <p className="fine-print loan-sale-color-key">色分けの基準：③と同じROI（総損益 ÷ 投資総額・保有期間全体）。<span style={{background:'#e2e5e8'}}>マイナス：灰色</span>／<span style={{background:'#fff'}}>０〜５％：白</span>／<span style={{background:'hsl(220 65% 96%)'}}>５％超〜10％：最も薄い青</span>。以降５％刻みで青が濃くなります。各セルは１行目が売却残金、２行目が売却時の総損益（初期自己負担・保有中の家賃収支・売却諸費用・譲渡所得税を反映）。２行目は控除前後の表示切替でも変わりません。色は家賃収支・初期費用・売却諸費用・譲渡所得税を含むROIです。本業の税効果は含めず、控除前後の表示切替でも色は変わりません。ROI未算定は白です。</p>
  <p className="fine-print">同利回りでの売却価格は、購入時の表面利回り（{table.initialGrossYield===null?'算定不可':`${Number(table.initialGrossYield.toFixed(4))}%`}）を固定し、各行の満室時月額賃料×12÷利回りで逆算した参考価格です。空室率・費用・購入諸費用は表面利回りに含めません。右の価格別比較や③の売却価格を自動変更するものではありません。</p>
  <div className="loan-sale-layout">
   <h3 id="loan-repayment-heading">ローンの返済状況</h3><h3 id="loan-sale-heading">売却価格別の残金</h3>
   <div ref={left} onScroll={e=>synchronize(e.currentTarget,right.current)} className="loan-sale-scroll loan-sale-left" tabIndex={0} role="region" aria-labelledby="loan-repayment-heading"><table className="loan-repayment-table"><thead><tr>{['年目（年）／築年数・年齢','借入金利','月返済額','年間返済額※','年間利息※','年間元金返済※','残高','月額賃料（満室）','同利回りでの売却価格'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody><tr className={initialBoundary?"building-age-boundary":undefined}><th scope="row"><span className="year-age-line">開始時点（{settings.startYear??2026}年）</span><small className="year-age-details">{yearAgeDetails(property,settings.startYear??2026,profile.birthYear,1)}</small></th><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>{yen(table.initialBalance)}円</td><td>{yen(property.rent)}円</td><td>{table.initialGrossYield===null?'算定不可':`${yen(property.price*10000)}円`}</td></tr>{sales.map(row=>{const r=row.repayment;return <tr key={row.elapsedMonths} className={[row.year%5===0?'loan-milestone':'',row.elapsedMonths===boundaryMonth?'building-age-boundary':''].filter(Boolean).join(' ')}><th scope="row" title={`${row.calendarYear}年${row.month}月末時点`}><span className="year-age-line">{row.year}年目（{row.calendarYear}年）</span><small className="year-age-details">{yearAgeDetails(property,row.calendarYear,profile.birthYear,row.month)}</small></th><td>{range(r.rateMin,r.rateMax,n=>`${Number(n.toFixed(4))}%`)}</td><td>{range(r.paymentMin,r.paymentMax,n=>`${yen(n)}円`)}</td><td>{yen(r.debt)}円</td><td>{yen(r.interest)}円</td><td>{yen(r.principal)}円</td><td>{yen(row.balance)}円</td><td>{yen(row.monthlyRent)}円</td><td>{row.salePriceAtOriginalYield===null?'算定不可':`${yen(row.salePriceAtOriginalYield)}円`}</td></tr>;})}</tbody></table></div>
   <div ref={right} onScroll={e=>synchronize(e.currentTarget,left.current)} className="loan-sale-scroll loan-sale-right" tabIndex={0} role="region" aria-labelledby="loan-sale-heading"><table className="loan-sale-matrix"><colgroup>{table.columns.map(c=><col className="loan-sale-result-column" key={c.id}/>)}</colgroup><thead><tr>{table.columns.map(c=><th scope="col" key={c.id}>{c.label}<small>{yen(property.price*10000*c.ratio/100)}円</small></th>)}</tr></thead><tbody><tr aria-label="開始時点" className={initialBoundary?"building-age-boundary":undefined}>{table.columns.map(c=><td key={c.id}>—</td>)}</tr>{sales.map(row=><tr key={row.elapsedMonths} className={row.elapsedMonths===boundaryMonth?"building-age-boundary":undefined} aria-label={`${row.calendarYear}年${row.month}月末`}>{row.cells.map(cell=>{const selected=row.elapsedMonths===selectedMonth&&Math.abs(selectedRatio-cell.ratio)<.000001;const label=`${row.calendarYear}年${row.month}月末・購入価格の${Number(cell.ratio.toFixed(4))}%で③シミュレーション結果に反映`;const amount=net?cell.net:cell.gross;const {percentage,...colors}=saleCellColor(cell.roi);return <td key={cell.id} style={colors} title={percentage===null?'投資総額が０円のためROIは未算定':`ROI（総損益 ÷ 投資総額）：${percentage.toFixed(2)}%`} className={selected?'loan-sale-selected':''}><div className="loan-sale-cell"><div className="loan-sale-values"><span aria-label="売却残金">{yen(amount)}円</span><span className="loan-sale-total-profit" aria-label="売却した場合の総損益">{cell.profit>0?"+":""}{yen(cell.profit)}円</span></div><button type="button" className="loan-sale-apply" aria-label={label} title={label} onClick={()=>onSelect(row.elapsedMonths,cell.ratio)}><ChartNoAxesCombined size={14} aria-hidden="true"/></button></div></td>;})}</tr>)}</tbody></table></div>
  </div>
  <p className="fine-print">※年途中の行は１月からその月までの累計です。左右は同じ年月・同じ行高で表示しています。</p>
 </section>;
}




