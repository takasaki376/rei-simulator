import {moneyKindForLabel} from './moneyClassification';
// Convert displayed amounts, retaining the same rounding and expense signs.
export function excelStatementCell(text:string){
 const clean=text.replace(/[\t\r\n]+/g,' ').replace(/\s+/g,' ').trim();
 const numeric=clean.replace(/[−－]/g,'-').replace(/＋/g,'+');
 if(/^[+-]?[\d,]+(?:\.\d+)?\s*(?:円|万円|%|％|年|月|か月)?$/.test(numeric)){
  const value=Number(numeric.replace(/[,\s]/g,'').replace(/(?:万円|円|%|％|年|か月|月)$/,''));
  return String(value*(numeric.endsWith('万円')?10000:1));
 }
 return clean;
}

export function excelStatementAmountRow(label:string,amount:string,column:number){
 const cells=Array<string>(5).fill('');
 cells[0]=excelStatementCell(label);
 cells[Math.max(2,Math.min(5,column))-1]=excelStatementCell(amount);
 return cells;
}

export function statementClipboardTsv(root:HTMLElement){
 const lines:string[][]=[];
 const title=root.querySelector('h2')?.textContent;
 if(title)lines.push([title.trim()]);
 const subtitle=root.querySelector('.year-statement-header p')?.textContent;
 if(subtitle)lines.push([subtitle.trim()]);
 for(const control of root.querySelectorAll<HTMLSelectElement>('select')){
  lines.push([control.closest('label')?.querySelector('span')?.textContent??'表示設定',control.selectedOptions[0]?.textContent??'']);
 }
 for(const control of root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))lines.push([control.closest('label')?.textContent?.trim()??'表示設定',control.checked?'含める':'含めない']);
 let previous:Element|null=null;
 for(const table of root.querySelectorAll('table')){
  const section=table.closest('.statement-section');
  if(section!==previous){lines.push([],[(section?.querySelector('h3')?.textContent??'').trim()]);previous=section;}
  const transfer=table.closest('.statement-transfers');
  const caption=transfer?.querySelector('h4')?.textContent??table.caption?.textContent;
  if(caption)lines.push([caption.trim()]);
  const hierarchical=Array.from(table.rows).some(row=>row.dataset.excelColumn);
  if(hierarchical)lines.push(['項目','明細','小計・中間集計','収入・必要経費合計','最終損益']);
  for(const row of table.rows){
   if(row.cells.length===2&&row.dataset.excelColumn)lines.push(excelStatementAmountRow(row.cells[0].textContent??'',row.cells[1].textContent??'',Number(row.dataset.excelColumn)));
   else lines.push(Array.from(row.cells,cell=>excelStatementCell(cell.textContent??'')));
  }
 }
 return lines.map(row=>{const copy=[...row];copy.splice(1,0,row[0]==='項目'?'金額区分':moneyKindForLabel(row[0]??''));return copy.map(cell=>cell.replace(/[\t\r\n]+/g,' ')).join('\t');}).join('\n');
}
