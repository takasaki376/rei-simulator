'use client';
import {PropertyResultBack} from "../../common/navigation/PropertyResultBack";

import {useEffect,useState} from 'react';
import {PropertyResultTabs as ResultTabs} from "../../common/navigation/ResultTabs";
import {annualStatements} from "../../../annualStatements";
import {bsStatementTsv} from "../../../propertyStatementTsv";
import {Card,Heading,Metric,Note,TextLink} from "../../common/ui/components";
import {usePropertyResult} from "../../common/financial/PropertyFinancialDataPages";
import {statementStates,statementSamples,type StatementState} from "../../common/financial/statementPreview";
type Values={propertyValue:number;deposits:number;repairFundBalance:number;assets:number;liabilities:number;equity:number};
const money=(n:number)=>Math.round(n).toLocaleString('ja-JP')+' 円';
const man=(n:number)=>Number((n/10000).toFixed(4)).toLocaleString('ja-JP',{maximumFractionDigits:4})+' 万円';
export function Bs20Page({preview=false}:{preview?:boolean}){const {result:r,error}=usePropertyResult(),[year,setYear]=useState<number|null>(null),[state,setState]=useState<StatementState>('normal'),[zero,setZero]=useState(true),[copied,setCopied]=useState(''),[fallback,setFallback]=useState('');
 useEffect(()=>{const q=new URLSearchParams(location.search),y=q.get('year'),s=q.get('state');if(y&&/^\d{4}$/.test(y))setYear(Number(y));if(preview&&s&&Object.hasOwn(statementStates,s))setState(s as StatementState);},[preview]);
 const row=r?.sold.find(v=>v.calendarYear===year)??r?.sold[0],real=row&&r?annualStatements(r.property,row):null,sample=statementSamples[state];
 const values:Values|null=preview?{propertyValue:sample.bs[0],deposits:sample.bs[1],repairFundBalance:sample.bs[2],assets:sample.bs[3],liabilities:sample.bs[4],equity:sample.bs[5]}:real;
 const y=preview?sample.year:row?.calendarYear,name=preview?'中野レジデンス':r?.property.name??'選択中の物件',forecast=preview?'standard':r?.key??'optimistic';
 const fund=preview?sample.fund:row?[row.repairFund.contribution,row.repairFund.paid,row.repairFund.released,row.repairFund.balance]:null;
 const candidates=Object.fromEntries((Object.keys(statementStates) as StatementState[]).map(key=>[key,r?.sold.find((v,i)=>{const s=annualStatements(r!.property,v);switch(key){case 'purchase':return i===0;case 'sale':return v.saleIncome>0;case 'tax':return v.ownedMonths===0&&(v.incomeTaxPayment>0||v.residentTaxPayment>0);case 'deficit':return s.deposits<0;case 'maintenance':return v.repairFund.paid>0||v.repairFund.contribution>0;default:return i>0&&v.ownedMonths>0&&v.saleIncome===0&&s.deposits>=0;}})]));
 const activeState:StatementState=preview?state:row?(candidates[state]?.calendarYear===row.calendarYear?state:row.saleIncome>0?'sale':row.ownedMonths===0?'tax':row.year===1?'purchase':values&&values.deposits<0?'deficit':row.repairFund.paid>0?'maintenance':'normal'):'normal';
 async function copy(){if(preview){setCopied('デザイン確認用です。実データのコピーは通常画面で行います。');return;}if(!r||!row)return;const text=bsStatementTsv(r.property,row);try{await navigator.clipboard.writeText(text);setCopied('コピーしました。');setFallback('');}catch{setCopied('下のテキストをコピーしてください。');setFallback(text);}}
 const amount=(value:number|undefined)=>value===undefined?'算定不可（結果未取得）':money(value);
 const line=(label:string,key:keyof Values,total=false)=><div className={total?'total':''} data-bs-key={key}><span>{label}</span><strong className={values&&values[key]<0?'v2-negative':''}>{amount(values?.[key])}</strong></div>;
 return <div className="v2-financial-page v2-bs20" data-financial-kind="bs" data-statement-kind="bs" data-bs20><PropertyResultBack name={name}/><Heading title="BS 貸借対照表" description="購入価格基準の物件価値と、年末の資金・負債を確認します。金額は既存計算の結果をそのまま表示します。"/>
 <ResultTabs active="bs" year={y} forecast={forecast} preview={preview}/><div className="v2-statement-context"><label className="v2-bs20-year"><b>対象年：</b>{preview?<b>{y}年12月31日時点</b>:<><select aria-label="対象年" value={row?.calendarYear??''} disabled={!r} onChange={e=>{setYear(Number(e.target.value));setState('normal');setCopied('');setFallback('');}}>{r?r.sold.map(v=><option key={v.calendarYear} value={v.calendarYear}>{v.calendarYear}年12月31日時点</option>):<option value="">未算出</option>}</select></>}</label><b>対象物件：{name}</b><b className="v2-positive">予測ケース：{forecast==='standard'?'標準':forecast==='pessimistic'?'悲観':'楽観'}</b><button className="v2-button" disabled={!preview&&!values} onClick={copy}>Excelコピー</button></div>
 <nav className="v2-statement-states" aria-label="財務明細の表示状態">{(Object.keys(statementStates) as StatementState[]).map(key=><button key={key} type="button" disabled={!preview&&!candidates[key]} aria-pressed={activeState===key} className={activeState===key?'active':''} onClick={()=>{setState(key);if(!preview)setYear(candidates[key]!.calendarYear);setCopied('');setFallback('');}}>{statementStates[key]}</button>)}</nav>
 {!preview&&error&&<Note warning>{error}</Note>}<Note warning={!!values&&values.deposits<0}><b>表示中：{statementStates[activeState]}</b><p>{y??'対象年未算出'}年末の既存結果を参照。<label className="v2-bs20-zero"><input type="checkbox" aria-label="0円の項目も表示" checked={zero} onChange={e=>setZero(e.target.checked)}/>0円の項目も表示：{zero?'ON':'OFF'}</label> ／ 金額は読み取り専用。</p></Note>
 <div className="v2-grid three v2-statement-summary">{[['資産合計',values?.assets,'物件価値＋預金＋メンテ積立金'],['ローン残債',values?.liabilities,`${y??'—'}年末時点の受取値`],['純資産',values?.equity,'資産 − 負債の既存結果']].map(([label,value,detail],i)=><Metric key={String(label)} green={i===0} label={String(label)} value={typeof value==='number'?man(value):'算定不可'} detail={String(detail)}/>)}</div>
 <div className="v2-grid two v2-statement-bs"><Card title="資産の部"><div className="v2-statement-balances">{line('物件価値','propertyValue')}{line('預金（メンテ積立への振替後）','deposits')}{line('メンテ積立金（オーナー資金）','repairFundBalance')}{line('資産合計','assets',true)}</div></Card><Card title="負債・純資産の部"><div className="v2-statement-balances">{line('ローン残債','liabilities')}{line('純資産（資産−負債）','equity')}{line('負債・純資産合計','assets',true)}</div></Card></div>
 <Note><b>物件価値は、保有中は購入価格・売却後は0円</b><p>土地と償却後建物の帳簿価額には置き換えません。預金は積立振替後の残高、メンテ積立金は独立した資産として表示します。</p></Note><Note warning><b>預金がマイナスの場合</b><p>累計の持ち出しを示す試算値で、実際の口座残高ではありません。</p></Note>
 <details key={`${y}-${activeState}`} className="v2-card v2-statement-fold" open={activeState!=='tax'}><summary>メンテ計画の詳細<span className="v2-statement-open-label"> / 展開中</span><span className="v2-statement-closed-label"> / 折りたたみ</span></summary><div className="v2-statement-table" role="region" tabIndex={0} aria-label="メンテ計画の詳細"><table><thead><tr><th>項目</th><th>金額（読み取り専用）</th><th>対象・補足</th></tr></thead><tbody>{[['今年の積立（預金からの内部振替）','預金からメンテ積立金へ。同額の内部振替'],['今年のメンテ費の支払い（積立金から）','実支出がある年の受取値を表示'],['売却に伴う預金への積立戻し','積立金から預金へ戻す内部振替'],['年末のメンテ積立金','積立・取崩し・売却戻し後の受取値']].map(([label,note],i)=>zero||fund?.[i]!==0?<tr key={label} data-fund-index={i}><th>{label}</th><td>{amount(fund?.[i])}</td><td>{note}</td></tr>:null)}</tbody></table></div><p className="v2-statement-scroll-hint">← 表の中を横スクロールして全列を確認 →</p></details>
 <Note><b>内部振替で資産合計は増減しません</b><p>預金と積立金の移動は参考明細で確認します。同じ積立金を「預金の内数」として再表示・加算しません。</p></Note>
 <Card title="金額の表示状態"><div className="v2-grid four">{[['プラス','+156,000 円'],['マイナス','−50,000 円'],['ゼロ','0 円'],['算定不可','算定不可（結果未取得）']].map(([label,value])=><div key={label}><small className="v2-muted">{label}</small><p><b>{value}</b></p></div>)}</div></Card>
 <p role="status">{copied}</p>{fallback&&<textarea aria-label="財務明細コピー用テキスト" rows={8} readOnly value={fallback} style={{width:'100%'}}/>}
 <p className="v2-muted">{preview?'デザイン確認用サンプル。':'保存済み条件の結果。金額の表示状態のカードは表記の例です。'}集計・税務・会計判断を画面側で追加せず、既存の試算BSを表示します。</p></div>;
}

