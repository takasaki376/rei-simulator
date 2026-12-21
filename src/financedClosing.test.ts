import {test,expect} from 'bun:test';
import {defaultProperty,defaultProfile,defaultProjection,calculate,projectCashFlow,initialCash,loanPrincipal,payment} from './calculator';
import {normalizePortfolio,withSharedFinance,updatePortfolio} from './portfolio';
import {loanSaleTable} from './loanSaleTable';
import {multiInvestment} from './multiInvestment';
import {nisaComparison} from './nisaComparison';
import {saleRoi} from './saleRoi';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
const property={...defaultProperty,price:1000,down:100,closing:50,acquisitionTax:10,years:10};
const settings={...defaultProjection,startYear:2026,horizon:3,saleAfterMonths:24};
test('financing closing costs increases principal and reduces cash without financing acquisition tax',()=>{
 expect(loanPrincipal(property)).toBe(9000000);expect(initialCash(property)).toBe(1600000);
 const p={...property,financeClosing:true};expect(loanPrincipal(p)).toBe(9500000);expect(initialCash(p)).toBe(1100000);
 expect(calculate(p,defaultProfile).monthlyPayment).toBe(payment(9500000,p.rate,10));
});
test('monthly interest, repayment table, CF and NISA use the same principal and own cash',()=>{
 const p={...property,financeClosing:true},rows=projectCashFlow(p,settings,defaultProfile,true);
 expect(rows[0].months[0].loanInterest).toBe(9500000*p.rate/1200);
 expect(loanSaleTable(p,settings).initialBalance).toBe(9500000);
 expect(rows[0].months[0].cumulative).toBe(-1100000+rows[0].months[0].cashFlow);
 const comparison=nisaComparison(p,settings,projectCashFlow(p,settings));
 expect(comparison.years[0].principal).toBeGreaterThan(1100000-1);
});
test('financing does not count the closing cost twice in sale profit or ROI',()=>{
 const p={...property,rate:0,rent:0,buildingRatio:0,depreciation:0,costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
 const off=projectCashFlow(p,settings)[0].months[0],on=projectCashFlow({...p,financeClosing:true},settings)[0].months[0];
 expect(off.saleProfitAfterTransferTax).toBeCloseTo(-600000);expect(on.saleProfitAfterTransferTax).toBeCloseTo(off.saleProfitAfterTransferTax);
 const roi=saleRoi({...p,financeClosing:true},on,0,0);expect(roi.investment).toBe(10600000);
});
test('company-specific setting persists and does not leak to another company',()=>{
 let portfolio=normalizePortfolio(null);portfolio=updatePortfolio(portfolio,'financeClosing',true);
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(restored.finance.financeClosing).toBe(true);
 const facts=restored.properties[0].facts;
 expect(withSharedFinance(facts,restored.finance).financeClosing).toBe(true);
 const company={id:'a',name:'A',managementMode:'fixed' as const,managementRate:0,managementMonthly:0,brokerage:0,advertising:0,photography:0,renewal:0,guarantee:0,cleaning:0,restoration:0,accountant:0,memo:'',finance:{...restored.finance,financeClosing:false}};
 expect(withSharedFinance(facts,restored.finance,company).financeClosing).toBe(false);
});
test('multiple-property acquisition and PDF report use financed principal and self-funded closing amounts',()=>{
 const portfolio=normalizePortfolio(null);portfolio.finance.financeClosing=true;
 portfolio.properties[0].facts={...portfolio.properties[0].facts,price:1000,closing:50,acquisitionTax:10};portfolio.finance.down=100;
 portfolio.properties.push({...structuredClone(portfolio.properties[0]),id:'second'});
 const plan={forecast:'optimistic' as const,items:[{propertyId:portfolio.selectedId,year:2026,month:1,initialCash:null},{propertyId:'second',year:2027,month:7,initialCash:null}]};
 const result=multiInvestment(portfolio,defaultProfile,settings,plan);expect(result.initialTotal).toBe(2200000);
 const second=result.components[1];expect(second.years.get(2027)!.initialPayment).toBe(1100000);
 expect(second.years.get(2027)!.balance).toBeGreaterThan(9000000);
 const report=calculatePropertyReport({portfolio,profile:defaultProfile,projection:settings},portfolio.selectedId);
 expect(report.current.principal).toBe(9500000);expect(report.initialCash).toBe(1100000);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:false,monthlyDetails:false},'2026/11/21');expect(html.includes('購入諸費用の借入組込')).toBe(true);expect(html.includes('9,500,000')).toBe(true);
});
