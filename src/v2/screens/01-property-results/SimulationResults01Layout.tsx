'use client';
import {MonthlyMoneyTable} from './MonthlyMoneyTable';
import {MonthlyAvailableMetric} from './MonthlyAvailableMetric';
import {PropertyResultTabs} from "../../common/navigation/ResultTabs";
import {useMemo} from 'react';
import {IntegratedForecastChart} from "../../../IntegratedForecastChart";
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
import {selectForecast} from "../../../portfolio";
import {buildingAgeAt,buildingAgeText} from "../../../building";
import {originalYieldReference} from "../../../grossYield";
import {holdingTotals} from "../../../holdingTotals";
import {SaleResult} from "../../../SaleResult";
import {Card,Heading,PropertyTabs,Button,Rows,Note,Metric,Field,TextLink} from "../../common/ui/components";
import {useData,DataToolbar} from "../../common/data/DataContext";
const yen=(n:number)=>(Math.round(n)||0).toLocaleString('ja-JP')+'円';
const signed=(n:number)=>(n>0?'+':'')+yen(n);
const man=(n:number)=>(n/10000).toLocaleString('ja-JP',{maximumFractionDigits:2})+'万円';
const percent=(n:number|null)=>n===null?'算定不可':n.toFixed(2)+'％';
export function SimulationResults01Layout(){
 const c=useData();
 const snapshot=useMemo(()=>calculateV2PropertyResults(c.data!,Object.values(c.invalid).some(Boolean)),[c.data,c.invalid]),r=snapshot.result;
 const facts=c.data!.portfolio.properties.find(e=>e.id===c.data!.portfolio.selectedId)!.facts;
 const age=buildingAgeAt(facts.constructionYear,r?.settings.startYear??c.data!.projection.startYear??2026,facts.constructionMonth,1);
 const description=[facts.nearestStation?`${facts.nearestStation}${facts.assessment?.stationMinutes!==undefined?` 徒歩${facts.assessment.stationMinutes}分`:''}`:'',`${facts.area}㎡ / ${facts.layout}`,age===undefined?'築年数未登録':`築${buildingAgeText(age)}（自動計算）`].filter(Boolean).join(' ・ ');
 const tax=r?.taxes[0];
 const first=r?.holding[0]?.months[0];
 const saleRent=r?.holding.find(v=>v.calendarYear===r.sale.calendarYear)?.rent??0;
 const reference=r?originalYieldReference(r.property.price*10000,r.property.rent,saleRent):null;
 return <div className="v2-results01" data-results-layout="svg-01"><Heading crumb={`登録物件 / ${facts.name}`} title={facts.name} tag={facts.propertyType==='apartmentBuilding'?'一棟アパート':'区分マンション'} description={description} actions={<><Button href="/v2/export">Excel用コピー</Button><Button href="/v2/export">PDF出力</Button></>}/><PropertyResultTabs active="" forecast={r?.key}>
 <div className="v2-scenario"><span>予測シナリオ</span><div className="v2-segment">{(['pessimistic','standard','optimistic'] as const).map(key=><button key={key} disabled={key==='standard'} title={key==='standard'?'標準予測は保存・計算方式の課題対応待ちです。':undefined} aria-pressed={r?.key===key} className={r?.key===key?'active':''} onClick={()=>{if(key==='standard'||Object.values(c.invalid).some(Boolean)||!c.save())return;c.edit('portfolio',p=>Object.assign(p,selectForecast(p,key,c.data!.projection)));}}>{key==='optimistic'?'楽観':key==='pessimistic'?'悲観':'標準'}</button>)}</div><span>{r?`${r.settings.startYear??2026}年開始 / ${r.settings.horizon}年間`:'条件を確認してください'}</span><small>{c.error?'保存状態を確認してください':c.dirty?'変更を自動保存中':r?'✓ 入力条件を反映済み':'結果未算出'}</small></div></PropertyResultTabs>
 {!r?<Note warning>{snapshot.error}</Note>:<>
 <div className="v2-grid three v2-metrics"><MonthlyAvailableMetric amount={r.flow.available} totals={r.money}/><Metric label="売却時の総損益" value={(r.sale.saleProfitAfterTransferTax>0?'+':'')+man(r.sale.saleProfitAfterTransferTax)} detail={`${r.sale.calendarYear}年${r.sale.month}月売却 / 運用中の税効果を除く`}/><Metric label="初期自己負担" value={man(r.initial)} detail="頭金・自己負担する購入諸費用・不動産取得税"/></div>
 <div className="v2-yields v2-yields-five">{[['表面利回り',percent(r.current.yield)],['NET利回り',percent(r.current.fullOccupancyNetYield)],['実質利回り',percent(r.current.netYield)],['ROI（保有期間全体）',percent(r.metrics.roi.roi)],['CCR（月次）',percent(r.metrics.ccr.ccr)]].map(([label,value])=><span key={label} data-yield={label==='NET利回り'?'full-occupancy-net':undefined} title={label==='NET利回り'?'（年間満室家賃 −（月額管理費＋月額修繕積立金＋月額その他費用）×12）÷ 販売価格 ×100':undefined}>{label}<strong>{value}</strong></span>)}</div>
 <div className="v2-grid result-details"><Card title="毎月のお金の流れ" action={<small>開始時点・月額目安</small>}><MonthlyMoneyTable rows={r.moneyRows} totals={r.money}/><p className="v2-muted">返済内訳：元金{yen(first?.loanPrincipal??0)}（経費外）＋ 利息{yen(first?.loanInterest??0)}（経費）</p><p className="v2-muted">運営費は保険・固定資産税の月割り目安を含みます。実際の支払月と更新料は年次計算へ反映します。</p><TextLink href="/v2/operating-basis">運営費用の内訳・計算根拠を見る →</TextLink></Card>
 <Card title="税効果を分けて確認" action={<span className="v2-badge">取得初年度</span>}>{tax&&<><div className="v2-tax-metrics"><div><small>税負担の軽減見込み</small><strong>{signed(tax.result.taxDifference+tax.result.residentDifference)}</strong></div><div><small>実際の還付見込み</small><strong>{yen(tax.result.refund)}</strong></div></div><hr/><p className="v2-muted">{tax.year}年分／住民税は{tax.year+1}年度。減価償却費{man(tax.result.depreciation)}。税負担の軽減額と還付見込みは別の値です。</p><p className="v2-muted">本業の所得・控除・源泉徴収税額は両年共通の参考試算です。還付０円でも税負担が軽減される場合があります。</p><p className="v2-positive"><b>所得税 {signed(-tax.result.taxDifference)} / 住民税 {signed(-tax.result.residentDifference)}</b></p><TextLink href="/v2/tax-effects">翌年の税効果・計算根拠を見る →</TextLink><details className="v2-results01-tax-details"><summary>翌年の税効果・計算根拠を見る →</summary>{r.taxes.map(({year,result:t})=><section key={year}><h4>{year}年分／住民税は{year+1}年度</h4><Rows items={[["所得税の還付増加見込み",yen(t.refund)],['所得税の軽減（負は負担増）',yen(t.taxDifference)],['住民税の軽減（負は負担増）',yen(t.residentDifference)],['減価償却費',yen(t.depreciation)],['不動産所得',yen(t.propertyIncome)]]}/></section>)}</details></>}</Card></div>
 <Card title="運用と売却のタイミング" className="v2-timeline v2-results01-integrated" action={<TextLink href="/v2/timeline">月次・年次の明細を見る →</TextLink>}><IntegratedForecastChart key={r.key} rows={r.sold} holding={r.holding} forecast={r.key}/></Card>
 <div className="v2-section-heading"><h2>売却したら、いくら残る？</h2><small>参考価格は、確認してから反映</small></div><div className="v2-grid three v2-sale-cards"><Card title="想定売却条件"><Field label="売却年月" value={`${r.sale.calendarYear} / ${r.sale.month}`} unit="年月" readOnly/><Field label="想定売却価格" value={(r.sale.salePrice/10000).toLocaleString('ja-JP')} unit="万円" readOnly/><p className="v2-positive">この物件の予測だけに反映</p><Button primary href="/v2/scenario-settings">売却条件を編集・再計算</Button></Card><Card title="地域モデルの参考価格" action={<span className="v2-warning">未接続</span>}><strong className="v2-big">—</strong><p className="v2-muted">地域モデルの推論結果は未接続です。サンプル価格は表示しません。</p><TextLink href="/v2/sale-reference">参考価格を見る・モデル詳細 →</TextLink><div className="v2-spacer"/><Button disabled>この価格を想定売却価格へ反映</Button><p className="v2-muted">利回り維持の参考価格：{reference?.price===null||!reference?'算定不可':man(reference.price)}</p><small>参考値であり、成約価格を保証しません。</small></Card><Card title="売却手取りの内訳"><Rows items={[["売却価格",man(r.sale.salePrice)],['売却諸費用','−'+man(r.sale.saleCosts)],['ローン残債','−'+man(r.sale.balance)],['譲渡税（概算）','−'+man(r.sale.transferTax.total)]]}/><div className="v2-sale-total">売却手取り <strong>{man(r.sale.saleNetAfterTransferTax)}</strong></div><p className="v2-muted">保有中の累計収支・初期自己負担・未払固定資産税も含めて総損益を算出します。</p><TextLink href="/v2/sale-basis">売却手取り・総損益の計算根拠を見る →</TextLink><details className="v2-results01-sale-details"><summary>総損益 {man(r.sale.saleProfitAfterTransferTax)} / 根拠を見る →</summary><SaleResult property={r.property} sale={r.sale} totals={holdingTotals(r.holding,r.sale.elapsedMonths)}/></details></Card></div><footer className="v2-footer">試算は将来の収益を保証しません。保存済みの入力条件に基づく概算です。運用中の本業の税効果は総損益に含めていません。</footer>
 </>}
 {c.error&&<Note warning>{c.error}</Note>}<details className="v2-results01-data"><summary>物件の選択・保存状態</summary><DataToolbar/></details></div>;
}


