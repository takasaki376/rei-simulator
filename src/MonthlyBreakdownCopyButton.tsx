import {useState} from 'react';
import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';

export function MonthlyBreakdownCopyButton({property,rows,includeTaxes}:{property:Property;rows:AnnualProjectionRow[];includeTaxes:boolean}){
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState<{property:Property;rows:AnnualProjectionRow[];includeTaxes:boolean;message:string;fallback:string}|null>(null);
 const shown=result?.property===property&&result.rows===rows&&result.includeTaxes===includeTaxes?result:null;
 const copy=async()=>{
  setBusy(true);const text=monthlyBreakdownTsv(property,rows,includeTaxes);
  const context={property,rows,includeTaxes};
  try{await navigator.clipboard.writeText(text);setResult({...context,message:'全期間の月ごとの内訳をコピーしました。Excelに貼り付けできます。',fallback:''});}
  catch{setResult({...context,message:'下の選択済みテキストをCtrl+C（Macは⌘C）でコピーしてください。',fallback:text});}
  finally{setBusy(false);}
 };
 return <div className="monthly-breakdown-copy"><button type="button" className="outline-button" disabled={busy||!rows.length} onClick={copy}>{busy?'コピー中…':'全期間の月別内訳をExcel用にコピー'}</button><p className="fine-print">表示単位・期間・内訳の選択にかかわらず、全期間を月ごとに出力します。A列：年月、B列：項目名、C列：支出明細、D列：家賃収入・支出合計、E列：収支。金額は円単位でカンマ・単位なし。収入・還付・軽減はプラス、支出はマイナスです。D列を合計するとE列の収支に一致し、E列を全期間分合計すると家賃収支の合計になります。明細・合計・収支をまとめて足すと重複するため、集計には同じ列を使ってください。本業の税効果はチェック設定に従います。参考項目は合計対象外です。</p><p role="status" aria-live="polite">{shown?.message}</p>{shown?.fallback&&<textarea className="annual-copy-fallback" aria-label="全期間の月別内訳のExcel貼り付け用データ" rows={6} readOnly value={shown.fallback} ref={e=>{e?.select();}}/>}</div>;
}
