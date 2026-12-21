import {useEffect,useRef,useState} from 'react';
import type {ReportOptions} from './reportData';

export function PdfExportDialog({propertyName,count,busy,progress,error,onClose,onExport,notice,initialAnnualDetails=true,onAnnualDetailsChange}:{initialAnnualDetails?:boolean;onAnnualDetailsChange?:(value:boolean)=>void;notice?:string;propertyName:string;count:number;busy:boolean;progress:string;error:string;onClose:()=>void;onExport:(options:ReportOptions)=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const [scope,setScope]=useState<ReportOptions['scope']>('selected');
 const [annualDetails,setAnnualDetails]=useState(initialAnnualDetails),[monthlyDetails,setMonthlyDetails]=useState(true);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;ref.current?.showModal();return()=>{ref.current?.close();previous?.focus();};},[]);
 return <dialog ref={ref} className="pdf-export-dialog" aria-labelledby="pdf-export-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
  <h2 id="pdf-export-title">物件・シミュレーションをPDF出力</h2>
  {notice&&<p className="deduction-notice">{notice}</p>}
  <p>１ページ目は物件・管理委託先、２ページ目以降は楽観・悲観それぞれの入力条件、その後に両方の予測を最新条件で再計算した結果を出力します。グラフは両予測を比較し、明細は予測ごとに収録します。</p>
  <label className="field"><span>出力する物件</span><select value={scope} disabled={busy} onChange={e=>setScope(e.target.value as ReportOptions['scope'])}><option value="selected">選択中：{propertyName||'名称未設定'}</option><option value="all">登録物件すべて（{count}件）</option></select></label>
  <label className="check-label"><input type="checkbox" checked={annualDetails} disabled={busy} onChange={e=>{setAnnualDetails(e.target.checked);onAnnualDetailsChange?.(e.target.checked);}}/>各年のBS／PL／CFをすべて収録する</label>
  <label className="check-label"><input type="checkbox" checked={monthlyDetails} disabled={busy} onChange={e=>setMonthlyDetails(e.target.checked)}/>全月の家賃収入・支出明細を収録する</label>
  <p className="fine-print">グラフ、年次一覧、表面利回りの価格・賃料一覧、ローン返済・売却比較、物件の確認記録も収録します。詳細を含めるとページ数が増えます。複数物件は物件ごとに同じ順序でまとめます。</p>
  <p className="fine-print">複数物件の購入計画を保存している場合は、選択中のプランの楽観・悲観の両方も再計算して収録します。</p>
  <p className="fine-print">新しい印刷画面を開きます。保存先に「PDFとして保存」を選択してください。入力データは外部サービスへ送信しません。</p>
  {busy&&<p role="status" aria-live="polite">{progress||'最新の入力データで再計算しています…'}</p>}
  {error&&<p role="alert" className="deduction-notice">{error}</p>}
  <div className="pdf-export-actions"><button type="button" className="outline-button" onClick={onClose} disabled={busy}>閉じる</button><button type="button" className="primary-button" onClick={()=>onExport({scope,annualDetails,monthlyDetails})} disabled={busy}>{busy?'計算・作成中…':'再計算してPDF出力'}</button></div>
 </dialog>;
}
