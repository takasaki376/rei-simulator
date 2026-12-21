import {test,expect} from 'bun:test';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';
import {classifiedCashFlows} from './classifiedCashFlows';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
test('monthly breakdown exports all months and reconciles signed classified detail and totals',()=>{
 const p={...defaultProperty,rent:100001,vacancy:3.33,costs:{management:1234.56,reserve:2345.67}},rows=projectCashFlow(p,{...defaultProjection,horizon:3,saleAfterMonths:19},defaultProfile,true);
 const cells=monthlyBreakdownTsv(p,rows).split('\n').slice(1).map(l=>l.split('\t'));expect([...new Set(cells.map(r=>r[0]))].length).toBe(36);
 for(const m of classifiedCashFlows(p,rows)){const group=cells.filter(r=>r[0]===m.year+'/'+String(m.month).padStart(2,'0')),net=group.find(r=>r[1].startsWith('この月の収支'))!;
 expect(group.reduce((n,r)=>n+Number(r[4]),0)).toBe(Number(net[5]));expect(Number(net[5])).toBe(Math.round(m.total)||0);
 expect(group.filter(r=>r[2]!=='集計・参考').reduce((n,r)=>n+Number(r[3]),0)).toBe(group.filter(r=>r[1].endsWith('の小計')).reduce((n,r)=>n+Number(r[4]),0));
 for(const row of group){expect(row.length).toBe(6);expect(row.slice(3).filter(Boolean).every(v=>/^-?\d+$/.test(v))).toBe(true);}
 }
});
test('copy includes optional personal-tax references and keeps maintenance references out of totals',()=>{
 const p={...defaultProperty,repairEvents:[{id:'repair',name:'設備',year:2027,month:5,amount:123456}]},rows=projectCashFlow(p,{...defaultProjection,horizon:3});
 const without=monthlyBreakdownTsv(p,rows),withTax=monthlyBreakdownTsv(p,rows,true);expect(without.includes('本業の所得税等')).toBe(false);expect(withTax.includes('本業の所得税等の納付・還付増減（参考）')).toBe(true);expect(withTax.includes('本業の住民税の支払増減（参考）')).toBe(true);expect(withTax.includes('メンテ積立金残高（参考・合計には含めない）')).toBe(true);expect(withTax.includes('譲渡所得税の支払い（想定）')).toBe(true);
});
test('tax refunds are positive and category subtotals reconcile with profit over all periods',()=>{
 const p={...defaultProperty,depreciation:2000000},rows=projectCashFlow(p,{...defaultProjection,horizon:3}),cells=monthlyBreakdownTsv(p,rows,true).split('\n').slice(1).map(l=>l.split('\t'));
 expect(cells.filter(r=>r[1]==='本業の所得税等の納付・還付増減（参考）').some(r=>Number(r[3])>0)).toBe(true);
 expect(cells.reduce((n,r)=>n+Number(r[4]),0)).toBe(cells.filter(r=>r[1].startsWith('この月の収支')).reduce((n,r)=>n+Number(r[5]),0));
});
