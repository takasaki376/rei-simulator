import {ownerCostLabels,type OwnerCostKey,type OwnerCostBreakdown} from './ownerContributions';

const colors=['#396d60','#b57938','#697eb2','#ad96ce','#8eab74','#d4a34c','#90b9b8','#a792ba','#ba8d72','#5c93ad','#bd665b','#955b7c','#788c5d','#bca674','#7b92a8','#a1a9b0'];
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+'円';
export function OwnerContributionPie({year,breakdown,total,presentation}:{year:number;breakdown:OwnerCostBreakdown;total:number;presentation?:'plan'}){
 const items=(Object.keys(ownerCostLabels) as OwnerCostKey[]).map((key,i)=>({key,label:ownerCostLabels[key],value:breakdown[key],color:colors[i%colors.length]})).filter(item=>item.value>.00001).sort((a,b)=>b.value-a.value);
 const sum=items.reduce((n,item)=>n+item.value,0);
 let position=0;
 return <section className="owner-contribution-breakdown"><h4>{year}年末までのオーナー拠出内訳</h4>
 {presentation==='plan'&&<p className="v2-badge">対象：オーナー拠出分のみ／他物件からの充当を含みません</p>}
 {!presentation&&<p className="fine-print">各物件・各月の家賃収入をローン元金→ローン利息の順に充当し、残ればその月の運営費へ金額の比率で配分します。その残額をオーナー拠出として費目別に累計します。初期自己負担の調整額は頭金・購入諸費用・取得税の登録額の比率で配分します。他物件からの充当額は含めません。</p>}
 {sum>0?<div className="owner-contribution-pie-layout"><svg viewBox="0 0 240 240" role="img" aria-label={`${year}年末までのオーナー拠出額の費目別割合`}>
 {items.map(item=>{const start=position;position+=item.value/sum*2*Math.PI;const point=(a:number)=>`${120+105*Math.cos(a-Math.PI/2)},${120+105*Math.sin(a-Math.PI/2)}`;const title=`${item.label}：${money(item.value)}（${(item.value/sum*100).toFixed(1)}%）`;return item.value/sum>1-1e-10?<circle key={item.key} data-category={item.key} cx="120" cy="120" r="105" fill={item.color}><title>{title}</title></circle>:<path key={item.key} data-category={item.key} d={`M120,120 L${point(start)} A105,105 0 ${position-start>Math.PI?1:0} 1 ${point(position)} Z`} fill={item.color} stroke="white" strokeWidth="1"><title>{title}</title></path>;})}
 </svg>{presentation==='plan'&&<div className="v2-plan-pie-total"><strong>{money(total)}</strong><b>{year}年末までのオーナー拠出累計</b><p className="fine-print">上のサマリー「オーナー拠出累計」と同じ合計です。費目の金額が多い順に表示します。</p></div>}<div className="comparison-scroll"><table>{!presentation&&<thead><tr><th>費目（割合の多い順）</th><th>累計拠出額</th><th>割合</th></tr></thead>}<tbody>{items.map(item=><tr key={item.key} data-category={item.key} tabIndex={presentation==='plan'?0:undefined}><th><span className="owner-cost-swatch" style={{background:item.color}}/>{item.label}</th><td>{money(item.value)}</td><td>{(item.value/sum*100).toFixed(1)}%</td></tr>)}</tbody>{!presentation&&<tfoot><tr><th>オーナー拠出合計</th><td>{money(total)}</td><td>100%</td></tr></tfoot>}</table></div></div>:<p className="fine-print">この年までのオーナー拠出はありません。{presentation==='plan'&&` オーナー拠出合計 ${money(total)}`}</p>}
 {presentation==='plan'&&<p className="fine-print">各物件・各月の家賃をローン元金、次にローン利息へ充当し、残額を運営費へ比率配分した後の持ち出しを費目別に累計します。初期自己負担は登録額の比率で配分します。他物件からの充当を含みません。内部積立の資金移動をメンテ実費と二重には数えません。</p>}
 </section>;
}
