import {test,expect} from 'bun:test';
import {excelStatementCell,excelStatementAmountRow} from './statementClipboard';
test('Excel amounts retain negative signs, remove separators and scale man-yen to yen',()=>{
 expect(excelStatementCell('−1,234,567 円')).toBe('-1234567');
 expect(excelStatementCell('+1,200 円')).toBe('1200');
 expect(excelStatementCell('0円')).toBe('0');
 expect(excelStatementCell('164 万円')).toBe('1640000');
 expect(excelStatementCell('未判定')).toBe('未判定');
 expect(excelStatementCell('管理費（管理組合）')).toBe('管理費（管理組合）');
 expect(excelStatementCell('1.80～2.00%')).toBe('1.80～2.00%');
});
test('statement export places detail, subtotals, totals and final profit in B through E with empty cells',()=>{
 expect(excelStatementAmountRow('満室時の年間家賃','1,200,000 円',2)).toEqual(['満室時の年間家賃','1200000','','','']);
 expect(excelStatementAmountRow('運営費の必要経費（小計）','−120,000 円',3)).toEqual(['運営費の必要経費（小計）','','-120000','','']);
 expect(excelStatementAmountRow('年間家賃収入（空室反映）','1,140,000 円',4)).toEqual(['年間家賃収入（空室反映）','','','1140000','']);
 expect(excelStatementAmountRow('不動産所得','−40,000 円',5)).toEqual(['不動産所得','','','','-40000']);
});
