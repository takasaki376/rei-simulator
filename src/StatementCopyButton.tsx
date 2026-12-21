import {useState} from 'react';
import {statementClipboardTsv} from './statementClipboard';

export function StatementCopyButton({getRoot,revision}:{getRoot:()=>HTMLElement|null;revision:unknown}){
 const [result,setResult]=useState<{revision:unknown;text:string;fallback:string}|null>(null);
 const [busy,setBusy]=useState(false);
 const shown=result?.revision===revision?result:null;
 const copy=async()=>{
  const root=getRoot();if(!root)return;
  const text=statementClipboardTsv(root);setBusy(true);
  try{await navigator.clipboard.writeText(text);setResult({revision,text:'コピーしました。Excelに貼り付けできます。',fallback:''});}
  catch{setResult({revision,text:'下の選択済みテキストをCtrl+C（Macは⌘C）でコピーしてください。',fallback:text});}
  finally{setBusy(false);}
 };
 return <div className="statement-copy"><button type="button" className="outline-button" disabled={busy} onClick={copy}>{busy?'コピー中…':'BS／PL／CFをExcel用にコピー'}</button><p className="fine-print">表示中の年の見出し・明細・合計をコピーします。金額は円単位の数値のみで、カンマ・単位は付きません。支出のマイナス符号は保持します。A列は項目、B列は金額区分です。明細はC列、小計はD列、PLの収入・必要経費合計はE列、最終損益はF列です。３区分の内訳と他の財務表は同じ金額の再掲です。集計は収入・経費それぞれのまとまりで行ってください。</p><p role="status" aria-live="polite">{shown?.text}</p>{shown?.fallback&&<textarea className="annual-copy-fallback" aria-label="BS／PL／CFのExcel貼り付け用データ" readOnly rows={6} value={shown.fallback} ref={e=>{e?.select();}}/>}</div>;
}
