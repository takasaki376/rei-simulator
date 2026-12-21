import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {monthlyBreakdown} from './monthlyBreakdown';
import {monthlyChartBudget,monthlyChartExpenseItems} from './monthlyChartBudget';
import {annualStatements} from './annualStatements';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
import {normalizePortfolio,updatePropertyProjection} from './portfolio';
const p={...defaultProperty,constructionYear:2026,constructionMonth:3,repairTargets:[{id:'air',name:'エアコン',scope:'all' as const,firstAge:10,interval:0,unitCost:600000}],repairUnits:{air:1},costs:{reserve:10000}};
const settings={...defaultProjection,startYear:2026,horizon:12,saleAfterMonths:144};
test('chart uses monthly maintenance savings instead of the large repair bill without mutating cash data',()=>{
 const rows=projectCashFlow(p,settings,defaultProfile,true),actual=monthlyBreakdown(p,rows),before=JSON.stringify(actual),chart=monthlyChartBudget(actual);
 expect(monthlyChartExpenseItems.some(item=>String(item.key)==='repair')).toBe(false);
 expect(monthlyChartExpenseItems.some(item=>item.key==='maintenanceSaving')).toBe(true);
 expect(chart[122].expenses.maintenanceSaving).toBe(actual[122].repairContribution);
 expect(chart[122].expenses.repair).toBe(600000);expect(chart[122].expenses.maintenanceSaving).toBeLessThan(5000);
 expect(chart[0].expenses.maintenanceSaving).toBeGreaterThan(0);expect(actual[0].expenses.repair).toBe(0);
 expect(JSON.stringify(actual)).toBe(before);
 expect(annualStatements(p,rows[10]).plCosts.repair).toBe(600000);
});
test('external condominium reserve is independent, and the chart total counts maintenance exactly once',()=>{
 const actual=monthlyBreakdown(p,projectCashFlow(p,settings)),chart=monthlyChartBudget(actual),month=chart[122];
 expect(month.expenses.reserve).toBe(10000);
 const costItems=monthlyChartExpenseItems.filter(item=>!['saleIncomeTax','saleResidentTax','incomeTax','residentTax'].includes(item.key));
 const total=costItems.reduce((sum,item)=>sum+month.expenses[item.key],0);
 const cash=Object.entries(actual[122].expenses).filter(([key])=>!['saleIncomeTax','saleResidentTax','incomeTax','residentTax'].includes(key)).reduce((n,[,v])=>n+v,0);
 expect(total).toBeCloseTo(cash-600000);
});
test('sale stops maintenance saving while actual cash-flow data remains untouched',()=>{
 const rows=projectCashFlow(p,{...settings,saleAfterMonths:24},defaultProfile,true),chart=monthlyChartBudget(monthlyBreakdown(p,rows));
 expect(chart[122].expenses.maintenanceSaving).toBe(0);expect(rows[10].repairPayment).toBe(0);
});
test('PDF graph labels show maintenance savings while detailed cash rows retain actual costs',()=>{
 let portfolio=normalizePortfolio(null);portfolio.repairTargets=p.repairTargets;portfolio.properties[0].facts={...portfolio.properties[0].facts,constructionYear:2026,constructionMonth:3,repairUnits:{air:1}};portfolio=updatePropertyProjection(portfolio,settings);
 const r=calculatePropertyReport({portfolio,profile:defaultProfile,projection:settings},portfolio.selectedId),html=renderPropertyReport(r,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026/11/22');
 expect(html.includes('内部メンテ積立')).toBe(true);expect(html.includes('メンテ費（オーナー負担・実費）')).toBe(true);
 expect(html.includes('内部メンテ積立')).toBe(true);expect(html.includes('undefined')).toBe(false);
});
