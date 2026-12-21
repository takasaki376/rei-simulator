import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {defaultRepairTargets} from './repairWarranty';
import {repairMonthDetails} from './repairMonthDetails';
const property={...defaultProperty,constructionYear:2019,constructionMonth:1,repairTargets:defaultRepairTargets,repairUnits:{aircon:1},repairWarranty:{enabled:true,amount:1000,period:'month' as const,coverage:[{targetId:'aircon',mode:'limited' as const,limit:100000}]},repairEvents:[{id:'old',name:'旧予定の修繕',year:2029,month:1,amount:5000}]};
const settings={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48};
test('repair lines identify units, gross cost, coverage and cash expense separately from legacy fund payments',()=>{
 const rows=projectCashFlow(property,settings,defaultProfile,true),d=repairMonthDetails(property,rows,37)!;
 expect(d.payments.length).toBe(2);expect(d.expense).toBe(55000);expect(d.payment).toBe(55000);expect(d.warranty).toBe(1000);
 const common=d.payments.find(v=>v.source==='共通メンテ対象')!;
 expect([common.units,common.unitCost,common.gross,common.covered,common.owner,common.payment,common.expense]).toEqual([1,150000,150000,100000,50000,50000,50000]);
 const legacy=d.payments.find(v=>v.source!=='共通メンテ対象')!;expect(legacy.payment).toBe(5000);expect(legacy.expense).toBe(5000);
});
test('detail totals reconcile with the exact fund ledger and monthly cash-flow calculation',()=>{
 const rows=projectCashFlow(property,settings,defaultProfile,true),d=repairMonthDetails(property,rows,37)!;
 expect(d.payments.reduce((n,r)=>n+r.payment,0)).toBe(d.payment);
 expect(d.payments.reduce((n,r)=>n+r.expense,0)).toBe(d.expense);
 expect(d.savings.reduce((n,r)=>n+r.contribution,0)).toBe(d.contribution);
 expect(d.opening+d.contribution-d.fundUsed-d.released).toBe(d.balance);
 expect(d.expense).toBe(rows[3].months[0].repairPayment);
});
test('a month with saving and no failure shows future targets without inventing repair expenses',()=>{
 const d=repairMonthDetails(property,projectCashFlow(property,settings),1)!;
 expect(d.payments.length).toBe(0);expect(d.expense).toBe(0);expect(d.savings.length).toBe(2);
 expect(d.savings.every(v=>v.year===2029&&v.month===1)).toBe(true);
});
test('fully covered failures remain visible even with no owner or fund payment',()=>{
 const p={...property,repairUnits:{aircon:2},repairEvents:[],repairWarranty:{...property.repairWarranty,coverage:[{targetId:'aircon',mode:'full' as const,limit:0}]}};
 const d=repairMonthDetails(p,projectCashFlow(p,settings),37)!;
 expect(d.payments.length).toBe(1);expect(d.payments[0].gross).toBe(300000);expect(d.payments[0].covered).toBe(300000);expect(d.payment).toBe(0);expect(d.expense).toBe(0);
});
test('second legacy repair and sale cutoff follow the existing plan engine',()=>{
 const p={...defaultProperty,repairEvents:[{id:'old',name:'設備',year:2026,month:1,amount:1200,second:{year:2027,month:1,amount:2400}}]};
 const d=repairMonthDetails(p,projectCashFlow(p,settings),13)!;
 expect(d.payments[0].name).toBe('設備（２回目）');expect(d.payment).toBe(2400);expect(d.expense).toBe(2400);
 const after=repairMonthDetails(property,projectCashFlow(property,{...settings,saleAfterMonths:24},defaultProfile,true),37)!;
 expect(after.payments.length).toBe(0);expect(after.savings.length).toBe(0);expect(after.balance).toBe(0);
 expect(repairMonthDetails(property,[],1)).toBe(null);
});
