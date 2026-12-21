import {test,expect} from 'bun:test';
import {annualProjectionTsv} from './annualProjectionTsv';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {annualCashFlows,annualStatements,annualPersonalTaxChanges} from './annualStatements';

test('TSV contains headers and one line per year, with numeric values and no formatting units',()=>{
 const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:3,saleAfterMonths:18},defaultProfile,true);
 const lines=annualProjectionTsv(rows,defaultProperty).split('\n');
 expect(lines.length).toBe(4);
 expect(lines[0].split('\t').length).toBe(21);
 for(let i=1;i<lines.length;i++){
  const cells=lines[i].split('\t');
  expect(cells.length).toBe(21);
  expect(cells[0]).toBe(String(rows[i-1].calendarYear));
  for(const value of cells.filter((_,index)=>index!==1))expect(value===''||/^-?\d+(\.\d+)?$/.test(value)).toBe(true);
 }
});
test('TSV preserves negative signs, rounds money and splits rate ranges into numeric columns',()=>{
 const row=projectCashFlow(defaultProperty,defaultProjection)[0];
 const cells=annualProjectionTsv([{...row,rateMin:1.25,rateMax:2.5,investmentCashFlow:-12345.6,rent:123456.7,depreciationYearsLeft:null}],defaultProperty).split('\n')[1].split('\t');
 expect(cells[2]).toBe('1.25');expect(cells[3]).toBe('2.50');
 expect(cells[4]).toBe('123457');expect(cells[7]).toBe('');expect(Number(cells[9])).toBe(Math.round(annualCashFlows(defaultProperty,[row])[0].netCashFlow));
});
test('empty TSV contains only the header row and no empty data lines',()=>{
 expect(annualProjectionTsv([],defaultProperty).split('\n').length).toBe(1);
 expect(annualProjectionTsv([],defaultProperty).split('\t').length).toBe(21);
});
test('summary export matches each year BS assets and investment cash totals for the actual property',()=>{
 const p={...defaultProperty,price:3333,down:100,repairEvents:[{id:'repair',name:'外壁',year:2027,month:12,amount:120000}]};
 const rows=projectCashFlow(p,{...defaultProjection,horizon:4,saleAfterMonths:30},defaultProfile,true);
 const lines=annualProjectionTsv(rows,p).split('\n');
 const taxes=annualPersonalTaxChanges(rows);
 rows.forEach((row,i)=>{
  const cells=lines[i+1].split('\t');
  expect(Number(cells[8])).toBe(Math.round(annualStatements(p,row).assets));
  expect(Number(cells[9])).toBe(Math.round(annualCashFlows(p,rows)[i].netCashFlow));
  expect(Number(cells[10])).toBe(Math.round(row.cumulativeInvestment));
  expect(Number(cells[11])).toBe(taxes[i].incomeTax);
  expect(Number(cells[12])).toBe(taxes[i].residentTax);
  expect(Number(cells[13])).toBe(taxes[i].cumulative);
 });
});


