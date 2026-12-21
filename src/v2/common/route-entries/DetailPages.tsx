'use client';
import {PropertyResultBack} from "../navigation/PropertyResultBack";

import Link from 'next/link';
import {Monthly19Page} from "../../screens/19-monthly/Monthly19Page";
import {PropertyResultTabs as ResultTabs} from "../navigation/ResultTabs";
import {useState,type ReactNode} from 'react';
import {Button,Card,Field,Footer,Heading,LineChart,Metric,Note,PropertyTabs,Rows,Select,Steps,TextLink} from "../ui/components";

const destinations=[['timeline','運用・売却'],['annual','年次一覧'],['monthly','月次一覧'],['bs','BS'],['pl','PL'],['cf','CF'],['nisa','NISA比較']];
function DetailNav({active}:{active:string}){return <ResultTabs active={active} preview/>;}
function DetailHeading({title,description,active}:{title:string;description:string;active:string}){return <><PropertyResultBack name="中野レジデンス"/><Heading title={title} description={description} actions={<Button href="/v2/export">出力・コピー</Button>}/><DetailNav active={active}/></>;}
export function PreviewTable({headers,rows,caption,footer}:{headers:string[];rows:ReactNode[][];caption?:string;footer?:ReactNode}){return <div className="v2-detail-table" tabIndex={0} role="region" aria-label={caption??headers.join('・')}><table><thead><tr>{headers.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table>{footer}</div>;}
function Scenario(){return <Select label="予測シナリオ" options={['標準シナリオ','楽観シナリオ','悲観シナリオ']}/>;}
function YearSelect(){return <Select label="表示年" options={Array.from({length:10},(_,i)=>`${2027+i}年`)}/>;}

export {AssessmentPage} from "../../screens/14-assessment/AssessmentPage";

export {FinanceConditionsDesign as FinanceConditionsPage} from "../finance/FinanceConditionsDesign";

export {MaintenancePage} from "../../screens/16-maintenance/MaintenancePage";

export {Annual18Preview as AnnualPage} from "../../screens/18-annual/Annual18Preview";

export function MonthlyPage(){return <Monthly19Page preview/>;}

export {StatementPage} from "../financial/StatementPages";
export {TimelinePage} from "../../screens/17-timeline/TimelinePage";

function SampleBars({values,onFocus}:{values:number[];onFocus:(year:number)=>void}){const signed=values.some(v=>v<0),zero=signed?110:190,scale=signed?.35:15;return <div className="v2-chart"><svg viewBox="0 0 540 220" role="img" aria-label="年ごとの比較サンプル"><line x1="0" y1={zero} x2="540" y2={zero} stroke="#a9bcb0"/>{values.map((v,i)=>{const x=42+i*105,height=Math.max(3,Math.abs(v)*scale);return <g key={i} tabIndex={0} role="button" aria-label={`${2028+i*2}年 ${v}万円`} onMouseEnter={()=>onFocus(2028+i*2)} onFocus={()=>onFocus(2028+i*2)} onKeyDown={e=>{if(e.key==='ArrowRight')onFocus(Math.min(2036,2030+i*2));if(e.key==='ArrowLeft')onFocus(Math.max(2028,2026+i*2));}}><rect x={x} y={v<0?zero:zero-height} width="26" height={height} rx="2" fill={v<0?'#c69b85':'#195e4b'}/><text x={x+13} y={v<0?zero+height+16:zero-height-9} textAnchor="middle" fontSize="11" fill="#71827a">{v>0?'+':''}{v}</text><text x={x+13} y="213" textAnchor="middle" fontSize="11" fill="#71827a">{2028+i*2}</text></g>;})}</svg></div>;}

export function NisaPage(){return <><DetailHeading active="nisa" title="NISAと比較" description="オーナーが最初に拠出する440万円をそろえ、10年後に残る資金を比較します。"/><div className="v2-grid three v2-detail-gap"><Metric green label="不動産：最終手元資金" value="676万円" detail="売却手取り580 ＋ 積立後CF累計96"/><Metric label="NISA：10年後の評価額" value="651.3万円" detail="440万円 ×（1＋4%）の10乗"/><Metric label="最終資金の差" value="+24.7万円" detail="不動産 − NISA / 追加拠出なしの例"/></div><Card title="比較条件"><div className="v2-grid three"><Field label="初期投資額（自己負担に連動）" value="440" unit="万円"/><Field label="想定NISA利回り（共通）" value="4.0" unit="% / 年"/><Field label="比較期間" value="10" unit="年"/></div><p className="v2-muted">NISAは追加積立なし・手数料0円の単純複利。不動産CFは再投資せず現金保有。共通のNISA利回りを変えると他物件の比較にも反映されます。</p></Card><Card title="拠出とリターンの比較"><PreviewTable headers={['比較項目','不動産','NISA']} rows={[
['オーナーの初期拠出','440万円','440万円'],['借入元本','2,120万円','0円'],['10年後の手元資金・評価額','676万円','651.3万円'],['初期拠出からの利益','+236万円','+211.3万円'],['ROI','53.6%','48.0%'],['流動性・主なリスク','売却まで時間・空室・修繕・金利・借入','価格変動・元本保証なし'],['税の扱い','譲渡税50万円を控除。運用中税効果は別','運用益は非課税と仮定']]}/><p className="v2-muted">制度利用枠・商品・手数料等の条件は別途確認が必要です。想定利回りは将来の運用成果を保証しません。</p></Card><Note><b>同じ自己資金でもリスクは同じではありません</b><p>不動産には借入・運営・売却のリスクがあります。金額差だけで優劣を決めず、悲観ケースと資金の必要時期を合わせて確認します。</p></Note><div className="v2-actions"><Button href="/v2/settings">共通のNISA利回りを編集</Button><Button href="/v2/scenario-settings">悲観シナリオを確認</Button></div><Footer/></>;}

