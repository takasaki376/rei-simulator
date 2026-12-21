import {withMoneyKind} from './moneyClassification';
import type {Property} from './calculator';
import {annualStatements,type AnnualProjectionRow} from './annualStatements';
export type StatementCopyDetail={label:string;value:number;column:number};
export function propertyStatementTsv(year:number,kind:string,details:StatementCopyDetail[]){return withMoneyKind([['対象年','区分','項目','明細','小計','合計','最終損益'],...details.map(d=>{const cells=[String(year),kind.toUpperCase(),d.label,'','','',''];cells[d.column+1]=String(Math.round(d.value)||0);return cells;})].map(row=>row.join('\t')).join('\n'),3);}
export function bsStatementTsv(property:Property,row:AnnualProjectionRow){const s=annualStatements(property,row);return propertyStatementTsv(row.calendarYear,'bs',[{label:'物件価値（土地・建物）',value:s.propertyValue,column:2},{label:'預金（メンテ積立振替後）',value:s.deposits,column:2},{label:'メンテ積立金',value:s.repairFundBalance,column:2},{label:'資産合計',value:s.assets,column:3},{label:'ローン残債（控除）',value:-s.liabilities,column:3},{label:'純資産',value:s.equity,column:4}]);}
