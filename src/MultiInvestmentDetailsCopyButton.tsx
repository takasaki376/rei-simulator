import {useState} from 'react';
import type {MultiInvestment} from './multiInvestment';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';

export function MultiInvestmentDetailsCopyButton({result,label='物件別の全期間明細をExcel用にコピー',showNote=true}:{result:MultiInvestment;label?:string;showNote?:boolean}){
 const [busy,setBusy]=useState(false);
 const [copied,setCopied]=useState<{result:MultiInvestment;message:string;fallback:string}|null>(null);
 const shown=copied?.result===result?copied:null;
 const copy=async()=>{
  setBusy(true);const text=multiInvestmentDetailsTsv(result);
  try{await navigator.clipboard.writeText(text);setCopied({result,message:'全期間・全物件のBS／PL／CF明細をコピーしました。Excelに貼り付けできます。',fallback:''});}
  catch{setCopied({result,message:'下の選択済みテキストをCtrl+C（Macは⌘C）でコピーしてください。',fallback:text});}
  finally{setBusy(false);}
 };
 return <div className="multi-investment-details-copy"><button type="button" className="outline-button" disabled={busy||!result.rows.length} onClick={copy}>{busy?'コピー中…':label}</button>{showNote&&<p className="fine-print">全期間・全物件の年次明細を出力します。A列は各年の12月（その年１～12月の収支・年末資産）、B列は物件名、C列はBS／PL／CFなどの区分、D列は項目名、E列以降は明細→小計→合計→最終損益・累計です。金額は円単位・カンマなし、収入はプラス、支出はマイナス。BS・PL・CF、資金振替の参考行、累計はそれぞれ別に集計してください。</p>}<p role="status" aria-live="polite">{shown?.message}</p>{shown?.fallback&&<textarea className="annual-copy-fallback" aria-label="複数物件の全期間明細のExcel貼り付け用データ" readOnly rows={6} value={shown.fallback} ref={element=>{element?.select();}}/>}</div>;
}
