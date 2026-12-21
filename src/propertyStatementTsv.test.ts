import {test,expect} from 'bun:test';
import {bsStatementTsv,propertyStatementTsv} from './propertyStatementTsv';
import {annualStatements} from './annualStatements';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
test('BS copy keeps existing numeric hierarchy and signed debt, independent of visible zero rows',()=>{const row=projectCashFlow(defaultProperty,{...defaultProjection,horizon:2},defaultProfile,true)[0],s=annualStatements(defaultProperty,row),lines=bsStatementTsv(defaultProperty,row).split('\n').map(r=>r.split('\t'));expect(lines.length).toBe(7);expect(lines[1][4]).toBe(String(Math.round(s.propertyValue)));expect(lines[4][5]).toBe(String(Math.round(s.assets)));expect(lines[5][5]).toBe(String(-Math.round(s.liabilities)));expect(lines[6][6]).toBe(String(Math.round(s.equity)));});
test('Shared statement serializer preserves zero, rounding, tabs and subtotal columns',()=>{const rows=propertyStatementTsv(2028,'pl',[{label:'ゼロ',value:0,column:2},{label:'小計',value:-1234.6,column:3}]).split('\n').map(r=>r.split('\t'));expect(rows[1][4]).toBe('0');expect(rows[2][5]).toBe('-1235');expect(rows[2][1]).toBe('PL');});
