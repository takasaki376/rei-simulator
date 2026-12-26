'use client';
import {useMemo,useState} from 'react';
import {usePlanResult} from '../../common/purchase-plan/PlanResultsDataPages';
import {multiInvestmentDetailsTsv} from '../../../multiInvestmentDetailsTsv';
import {MultiInvestmentDetailsCopyButton} from '../../../MultiInvestmentDetailsCopyButton';
import {Button,Card,Heading,Metric,Note,Select,TextLink} from '../../common/ui/components';
import {PlanMoneySummary} from '../04-purchase-plan/PlanMoneySummary';
import {statementStates,type StatementState} from '../../common/financial/statementPreview';

const yen=(n:number,signed=false)=>{const r=Math.round(n)||0;return (r<0?'−':signed&&r>0?'+':'')+Math.abs(r).toLocaleString('ja-JP');};
// 万円は小数1桁（千円単位）で表示する。計算値そのものは変えず、表示時のみ四捨五入する。
const man=(n:number,signed=false)=>{const rounded=Math.round(Math.abs(n)/1000)/10;return (n<0&&rounded>0?'−':signed&&n>0&&rounded>0?'+':'')+rounded.toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1})+'万円';};
type Detail={label:string;value:number;when:string;note:string;level?:string;category?:string};

function Details44({title,rows,zero=true,description}:{title:string;rows:Detail[];zero?:boolean;description?:string}){
 return <details className="v2-card v2-statement-fold" open>
  <summary>{title}<span className="v2-statement-open-label"> / 展開中</span><span className="v2-statement-closed-label"> / 折りたたみ</span></summary>
  {description&&<p className="v2-plan44-cf-note">{description}</p>}
  <p className="v2-muted">0円も含む全項目を表示：{zero?'ON':'OFF'} ・ 折りたたみ可 ・ 金額は読み取り専用</p>
  <div className="v2-statement-table" tabIndex={0} role="region" aria-label={title}>
   <table><thead><tr>{['項目','金額（円）','対象時点・入出金年','区分・補足'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
   <tbody>{rows.filter(r=>zero||r.value!==0||r.level).map((r,i)=><tr key={r.label+i} className={r.level??''} data-category={r.category}><th scope="row">{r.label}</th><td>{yen(r.value,true)}</td><td>{r.when}</td><td>{r.note}</td></tr>)}</tbody></table>
  </div>
  <p className="v2-statement-scroll-hint">← 表内だけ横スクロールして全列を確認 →</p>
 </details>;
}

const parse=(text:string)=>text.split('\n').slice(1).map(line=>line.split('\t'));
const value=(row:string[])=>Number(row.slice(5).find(v=>v!=='')??0);

const stateDescriptions:Record<StatementState,string>={normal:'保有年の全物件合計と物件別のBS・PL・CFを表示します。',purchase:'購入初年を含む年の初期自己負担と保有期間に対応する収益・経費を確認します。',sale:'売却年を含む年の売却収支と譲渡所得税の発生・支払を区別します。',tax:'売却後の納税年として、譲渡所得税等の実支払を確認します。',deficit:'不動産所得または試算上の預金がマイナスになる年です。実際の口座残高とは異なります。',maintenance:'内部積立とメンテ実費を区別し、実費と資金の確保・取崩しを確認します。'};

export function PlanStatements44DataPage(){
 const {result,error,name}=usePlanResult();
 const [year,setYear]=useState<number|null>(null);
 const [state,setState]=useState<StatementState>('normal');
 const [view,setView]=useState('all');
 const [kind,setKind]=useState('all');
 const [showZero,setShowZero]=useState(true);
 const [expanded,setExpanded]=useState<Record<string,boolean>>({});
 const parsed=useMemo(()=>result?parse(multiInvestmentDetailsTsv(result)):[],[result]);
 const byId=useMemo(()=>new Map(result?.components.map(p=>[p.id,parse(multiInvestmentDetailsTsv({...result,rows:result.rows.map(row=>({...row,parts:row.parts.filter(part=>part.id===p.id)}))}))])??[]),[result]);

 const selected=result?.rows.find(r=>r.calendarYear===year)??result?.rows.at(-1);
 const y=selected?.calendarYear;
 // 年の状態は実データにある年へ移動するだけの表示切替で、計算条件は新設しない。該当年のない状態は選択できない。
 const candidates=result?Object.fromEntries((Object.keys(statementStates) as StatementState[]).map(key=>[key,result.rows.find((row,index)=>{
  switch(key){
   case 'purchase':return row.parts.some(p=>p.initialPayment>0)||result.components.some(c=>c.choice.year===row.calendarYear);
   case 'sale':return row.saleIncome>0;
   case 'tax':return row.parts.every(p=>p.ownedMonths===0)&&(row.transferPayment>0||row.incomeTax!==0||row.residentTax!==0);
   case 'deficit':return row.propertyIncome<0||row.deposits<0;
   case 'maintenance':return row.repairPaid>0||row.repairContribution>0;
   default:return index>0&&row.parts.some(p=>p.ownedMonths>0)&&row.saleIncome===0&&row.propertyIncome>=0&&row.deposits>=0;
  }
 })])):{};
 if(result)candidates.maintenance=result.rows.find(r=>r.repairPaid>0)??candidates.maintenance;
 const active:StatementState=selected?(candidates[state]?.calendarYear===y?state:selected.saleIncome>0?'sale':selected.parts.every(p=>p.ownedMonths===0)?'tax':selected.parts.some(p=>p.initialPayment>0)?'purchase':selected.propertyIncome<0||selected.deposits<0?'deficit':selected.repairPaid>0?'maintenance':'normal'):'normal';
 const changeState=(key:StatementState)=>{const candidate=candidates[key];if(!candidate)return;setState(key);setYear(candidate.calendarYear);};

 const header=<>
  <TextLink href="/v2/purchase-plan">← 購入計画へ戻る / {name}</TextLink>
  <Heading title="購入計画の年次・財務明細" description="全物件の合計と物件別のBS・PL・CFを同じ対象年で確認します。"/>
  <nav className="v2-detail-nav v2-plan-detail-nav v2-plan44-nav" aria-label="購入計画の詳細">
   <TextLink href="/v2/purchase-plan/repayment-comparison">CF比較</TextLink>
   <TextLink href="/v2/purchase-plan/statements" ariaCurrent="page">年次・財務明細</TextLink>
   <TextLink href="/v2/purchase-plan/contributions">拠出内訳</TextLink>
   <TextLink href="/v2/purchase-plan/history">変更履歴</TextLink>
   <Button href="/v2/export">出力・コピー</Button>
  </nav>
 </>;

 if(!result||!selected||y===undefined)return <div className="v2-financial-page v2-plan44" data-plan-results="44">{header}<PlanMoneySummary hideZeroLines/><Note warning>{error||'対象年の計算結果がありません。'}</Note><footer className="v2-footer">保存済みの購入計画による既存の計算結果を表示しています。試算は将来の収益を保証しません。</footer></div>;

 const date=y+'/12',forecast=result.forecast==='pessimistic'?'悲観':'楽観';
 const includes=(category:string)=>kind==='all'||kind===category;
 const totalRows:Detail[]=[
  {label:'確定収入・支出',value:selected.money.confirmed,when:y+'年',note:'登録条件を据え置いた収支'},
  {label:'内部積立',value:selected.money.internal,when:y+'年',note:'手元に確保する資金・戻し'},
  {label:'シミュレーション増減',value:selected.money.simulation,when:y+'年',note:'登録条件に対する予測差額・リスク'},
  {label:'毎月の運用収支',value:selected.regularCashFlow,when:y+'年',note:'通常の家賃・費用・返済・内部積立'},
  {label:'定期・一時的な収支',value:selected.temporaryCashFlow,when:y+'年',note:'保険・固定資産税・メンテ不足分・購入・売却・譲渡税等'},
  {label:'全物件の年間収支',value:selected.cashFlow,when:y+'年入出金',note:'本業税の増減を含めない実入出金CF',level:'total'},
  {label:'全物件の累計収支',value:selected.cumulative,when:y+'年末まで',note:'購入時の自己負担を含む',level:'total'},
  {label:'不動産投資のみの年間収支',value:selected.cashFlow,when:y+'年入出金',note:'税の支払増減と分離'},
  {label:'所得税等の支払増減',value:-selected.incomeTax,when:(y-1)+'年所得 → '+y+'年支払',note:'物件なしとの差額'},
  {label:'住民税の支払増減',value:-selected.residentTax,when:'既存の納付時期の集計',note:'物件なしとの差額'},
  {label:'税効果込み年間収支',value:selected.cashFlowWithTax,when:y+'年入出金',note:'年間収支の再掲・重複加算しない',level:'total'},
 ];
 const tableRows=(source:string[][],category:string):Detail[]=>source.filter(row=>row[0]===date&&row[2]===category).map(row=>({label:row[3],value:value(row),when:category==='BS'?y+'年末':y+'年'+(category==='PL'?'対応':'入出金'),note:row[4]+'／'+(category==='PL'?'既存の必要経費・期間按分の集計値':category==='資金振替・参考'?'CFへ再加算しない':'既存の費目別実入出金'),level:row[3].includes('端数調整')?undefined:/合計|累計|不動産所得|年間収支/.test(row[3])?'total':row[3].includes('小計')?'subtotal':undefined,category}));
 const outputExamples=['BS','PL','CF'].map(cat=>parsed.find(row=>row[0]===date&&row[1]!=='全物件合計'&&row[2]===cat)).filter((r):r is string[]=>!!r);
 const isOpen=(id:string,index:number)=>expanded[id]??(view==='property'||index===0);
 const expandedNames=result.components.filter((c,i)=>isOpen(c.id,i)).map(c=>c.name);

 return <div className="v2-financial-page v2-plan44" data-plan-results="44">
  {header}
  <div className="v2-actions v2-plan44-filters">
   <Select key={'year-'+y} label="表示年" value={String(y)} onChange={v=>{setYear(Number(v));setState('normal');}} options={result.rows.map(r=>({value:String(r.calendarYear),label:r.calendarYear+'年'}))}/>
   <Select label="表示区分" value={kind} onChange={setKind} options={['all','BS','PL','CF','本業の税効果','資金振替・参考'].map(k=>({value:k,label:k==='all'?'すべて':k}))}/>
  </div>
  <PlanMoneySummary row={selected} year={y} hideZeroLines/>
  <div className="v2-statement-context v2-plan44-target">
   <b>対象年：{y}年</b><b>全{result.components.length}物件</b><b className="v2-positive">使用予測：{forecast}</b>
   <span className="v2-plan44-target-copy"><MultiInvestmentDetailsCopyButton result={result} label="Excel用にコピー" showNote={false}/></span>
   <p>BSは{y}年末、PLは同年に対応する収益・経費、CFは内部積立と実際の支払元を反映した使える資金の入出金です。所得年と納税年を区別します。</p>
  </div>
  <label className="v2-plan44-state-select">年の状態：<select aria-label="年の状態" value={active} onChange={e=>changeState(e.target.value as StatementState)}>{(Object.keys(statementStates) as StatementState[]).map(key=><option key={key} value={key} disabled={!candidates[key]}>{statementStates[key]}</option>)}</select></label>
  <nav className="v2-statement-states v2-plan44-states" aria-label="財務明細の表示状態">{(Object.keys(statementStates) as StatementState[]).map(key=><button key={key} type="button" disabled={!candidates[key]} aria-pressed={active===key} className={active===key?'active':''} onClick={()=>changeState(key)}>{statementStates[key]}</button>)}</nav>
  <Note warning={active==='deficit'}><b>表示中：{statementStates[active]}</b><p>{stateDescriptions[active]} 該当する計算年がない状態は選択できません。</p></Note>
  <div className="v2-statement-context v2-statement-plan-controls v2-plan44-controls">
   {[['all','全物件合計'],['property','物件別に表示']].map(([v,label])=><label key={v}><input type="radio" name="plan-statement-view" checked={view===v} onChange={()=>{setView(v);if(v==='property')setExpanded(Object.fromEntries(result.components.map(c=>[c.id,true])));}}/>{label}</label>)}
   <span data-expanded-properties>{expandedNames.length?expandedNames.join('・')+'を展開中':'展開中の物件はありません'}</span>
   <Button onClick={()=>setShowZero(!showZero)}>0円の項目を表示：{showZero?'ON':'OFF'}</Button>
  </div>
  {view==='all'&&<>
   <div className="v2-grid three v2-statement-summary">
    <Metric green label="全物件の年間収支" value={man(selected.cashFlow,true)} detail="内部積立・購入時自己負担・売却・譲渡税を含む"/>
    <Metric label="全物件の累計収支" value={man(selected.cumulative)} detail="購入時の自己負担を含む"/>
    <Metric label="本業税効果込み（参考）" value={man(selected.cashFlowWithTax,true)} detail="本業の所得税等・住民税の差額を加えた参考値"/>
   </div>
   {(includes('CF')||includes('本業の税効果'))&&<Details44 title="全物件合計の年間収支・税効果" rows={totalRows} zero={showZero} description="通常の運用収支（毎月の運用収支）と、購入・売却などの一時的な収支（定期・一時的な収支）を分けて表示します。"/>}
   <Note><b>合計と内訳を二重に足しません</b><p>全物件の年間収支と税効果込み年間収支は既存結果の表示先です。参考行・内訳行を新たな収入や経費として足し直しません。</p></Note>
   <details id="annual-list" className="v2-card v2-statement-fold" open>
    <summary>年次一覧 / 全物件合計</summary>
    <p className="v2-muted">対象年を切り替えて確認。年次結果の全{result.rows.length}年分を表示し、表内だけ縦スクロールします。</p>
    <div className="v2-statement-table v2-plan44-annual-table" tabIndex={0} role="region" aria-label="全物件合計の年次一覧">
     <table><thead><tr>{['対象年','全物件の年間収支','累計収支','不動産投資のみ','所得税等の支払増減','住民税の支払増減','税効果込み年間収支'].map(h=><th key={h}>{h}</th>)}</tr></thead>
     <tbody>{result.rows.map(r=><tr key={r.calendarYear} className={r.calendarYear===y?'total':''}><th scope="row"><button className="v2-textlink" onClick={()=>{setYear(r.calendarYear);setState('normal');}}>{r.calendarYear}</button></th>{[r.cashFlow,r.cumulative,r.cashFlow,-r.incomeTax,-r.residentTax,r.cashFlowWithTax].map((n,i)=><td key={i}>{yen(n,true)}</td>)}</tr>)}</tbody></table>
    </div>
    <p className="v2-statement-scroll-hint">← 表内で横スクロール → 金額は既存の年次集計値です。</p>
   </details>
  </>}
  {result.components.map((component,i)=>{
   const part=selected.parts.find(p=>p.id===component.id),source=byId.get(component.id)??[],open=isOpen(component.id,i);
   if(!part)return null;
   const pl=tableRows(source,'PL');
   const opEnd=pl.findIndex(r=>r.label==='運営費の必要経費（小計）');
   const operating=opEnd>=0?pl.slice(0,opEnd+1):[];
   // 賃貸収入の明細（満室家賃・空室減・更新料）は経費表ではなく収入表へ振り分ける。分類接頭辞付きの明細名で判定する。
   const income=pl.filter(r=>/家賃収入|家賃の予測|更新料収入|更新料の予測|空室リスク/.test(r.label));
   const expense=pl.filter(r=>!operating.includes(r)&&!income.includes(r));
   const bsLine=(label:string,n:number,total=false)=><div key={label} className={total?'total':''}><span>{label}</span><strong className={label.startsWith('預金')&&n<0?'v2-plan44-negative':undefined} data-deposits={label.startsWith('預金')?Math.round(n):undefined}>{yen(n)} 円</strong></div>;
   return <details key={component.id} data-statement-property={component.id} className={'v2-statement-property '+(open?'expanded':'')} open={open} onToggle={e=>{const next=e.currentTarget.open;setExpanded(old=>old[component.id]===next?old:{...old,[component.id]:next});}}>
    <summary><b>{component.name} / BS・PL・CFの詳細を展開</b><span className="v2-plan44-property-meta">購入：{component.choice.year}年{component.choice.month}月 ・ 売却予定：{component.saleYear}年{component.saleMonth}月 ・ 対象年：{y}年 ・ 予測ケース：{forecast}</span></summary>
    <div className="v2-statement-property-body">
     {includes('BS')&&<><h2>BS / この物件の年末時点</h2>
      <div className="v2-grid two v2-statement-bs">
       <Card title="資産の部"><div className="v2-statement-balances">{bsLine('物件価値',part.propertyValue)}{bsLine('預金（メンテ積立への振替後）',part.deposits)}{bsLine('メンテ積立金（オーナー資金）',part.repairBalance)}{bsLine('資産合計',part.assets,true)}</div></Card>
       <Card title="負債・純資産の部"><div className="v2-statement-balances">{bsLine('ローン残債',part.balance)}{bsLine('純資産（資産−負債）',part.assets-part.balance)}{bsLine('負債・純資産合計',part.assets,true)}</div></Card>
      </div>
      <p className="v2-muted">物件価値は購入価格基準。預金（積立振替後）とメンテ積立金は独立した資産行です。預金がマイナスの場合は赤色で表示します。</p></>}
     {includes('PL')&&<><h2>PL / この年に対応する収益・経費</h2>
      <Details44 title="賃貸収入の明細" rows={[...income,{label:'年間賃貸収入（家賃・更新料、空室リスク控除後）の合計',value:part.income,when:y+'年対応',note:'既存の賃貸収入集計値',level:'total',category:'PL'}]} zero={showZero}/>
      <Details44 title="運営費の明細" rows={operating} zero={showZero}/>
      <Details44 title="必要経費合計・不動産所得" rows={expense} zero={showZero}/></>}
     {includes('CF')&&<><h2>CF / この年の実際の入出金</h2>
      <Details44 title={component.name+'のCF / 費目別の実入出金'} rows={tableRows(source,'CF')} zero={showZero} description="通常の運用収支と、購入・売却などの一時的な収支を含みます。購入月の初期自己負担・売却・譲渡所得税は一時的な収支として同じCFに1回だけ表示します。"/></>}
     {includes('資金振替・参考')&&<>
      <Details44 title="別の参考枠：繰上返済の資金元・物件間の充当" rows={tableRows(source,'資金振替・参考')} zero={showZero}/>
      <Note><b>内部の資金移動は参考表示です</b><p>繰上返済の実行額はCFで１回だけ表示。資金元の内訳や物件間の移動を収入・費用へ二重に加算しません。</p></Note></>}
     {kind==='本業の税効果'&&<Note>税効果は物件群の合算所得から計算するため、物件別には配分せず全物件合計で表示します。</Note>}
    </div>
   </details>;
  })}
  <Card title="Excelコピーの出力項目">
   <p className="v2-muted">年月・物件名・区分・項目・金額階層を保持。表示年・表示区分・折りたたみに関係なく全期間をコピーします。</p>
   <div className="v2-statement-table" role="region" tabIndex={0} aria-label="Excelコピーの出力項目">
    <table><thead><tr>{['年月','物件名','区分','項目','金額（円）','階層'].map(h=><th key={h}>{h}</th>)}</tr></thead>
    <tbody>{outputExamples.map((r,i)=><tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{yen(value(r))}</td><td>{r[7]!==''?'最終損益・累計':r[6]!==''?'合計':r[5]!==''?'小計':'明細'}</td></tr>)}</tbody></table>
   </div>
   <MultiInvestmentDetailsCopyButton result={result} label="Excel用にコピー"/>
  </Card>
  <footer className="v2-footer">保存済みの購入計画による既存の計算結果を表示しています。試算は将来の収益を保証しません。</footer>
 </div>;
}
