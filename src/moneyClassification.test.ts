import {renderPropertyReport} from './reportHtml';
import {calculatePropertyReport} from './reportData';
import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,calculate} from './calculator';
import {classifiedCashFlows,classifiedCashTsv,classifiedYearTotals} from './classifiedCashFlows';
import {moneyTotal,monthlyMoneyEstimate} from './moneyClassification';
import {cashFlowLedger} from './cashFlowLedger';
import {multiInvestment} from './multiInvestment';
import {newManagementCompany} from './management';
import {normalizePortfolio,addProperty,withSharedFinance} from './portfolio';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';
const p={...defaultProperty,rent:98000,rate:2,years:35,vacancy:1.5,costs:{management:6000,reserve:7500,agency:0,accountant:0,tax:2000,insurance:1000,other:0},renewalTerms:{mode:'months' as const,amount:1,intervalMonths:24}};
const s={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:42,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:10,upperMode:'none' as const,upperValue:0}],ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0.5}],managementInflation:5,reserveInflation:10};
test('three money classifications reconcile every month and year including acquisition, day proration, repair, sale and taxes',()=>{
 const property={...p,purchaseTerms:{date:'2026-12-25'},repairEvents:[{id:'repair',name:'repair',year:2027,month:2,amount:500000}]};
 const rows=projectCashFlow(property,s,defaultProfile,true),ledger=cashFlowLedger(property,rows),months=classifiedCashFlows(property,rows);
 for(const [i,m] of months.entries()){expect(moneyTotal(m.totals)).toBeCloseTo(ledger[i].total,5);expect(m.lines.reduce((n,l)=>n+l.value,0)).toBeCloseTo(m.total,5);}
 expect(months[11].lines.find(l=>l.label==='家賃収入（登録家賃）')!.value).toBeCloseTo(98000*7/31);
 for(const [year,v] of classifiedYearTotals(property,rows))expect(moneyTotal(v)).toBeCloseTo(ledger.filter(m=>m.year===year).reduce((n,m)=>n+m.total,0),5);
});
test('rent, percentage agency and renewal deltas are simulated while registered amounts remain fixed',()=>{
 const portfolio=normalizePortfolio(null,p,2026,s),company=newManagementCompany('test','test');company.managementMode='percent';company.managementRate=5;company.renewalOwnerPercent=50;
 const property=withSharedFinance(portfolio.properties[0].facts,portfolio.finance,company,2026),rows=projectCashFlow(property,s),m=rows[2].months[0].money;
 expect(m.rentBase).toBe(98000);expect(m.rentChange).toBeCloseTo(9800);expect(m.costsChange.agency).toBe(490);expect(m.renewalChange).toBe(4900);
});
test('fixed registered rate amortization is independent of forecast rate and remains noncash classification only',()=>{
 const rows=projectCashFlow(p,s),fixed=projectCashFlow(p,{...s,ratePeriods:[],rateStep:0});
 const m=rows[2].months[0],reference=fixed[2].months[0];expect(m.money.principalBase).toBeCloseTo(reference.loanPrincipal);expect(m.money.interestBase).toBeCloseTo(reference.loanInterest);
 expect(m.money.principalChange+m.money.interestChange).toBeCloseTo(m.loanPrincipal+m.loanInterest-reference.loanPrincipal-reference.loanInterest);
 expect(m.money.interestChange>0).toBe(true);
});
test('negative rent assumptions and missing cost estimates have correct signs and explicit zero remains confirmed',()=>{
 const rows=projectCashFlow({...p,costs:{management:0,reserve:0,other:0}},{...s,rentPeriods:[{...s.rentPeriods[0],value:-10}]});
 const m=rows[2].months[0].money;expect(m.rentChange).toBeCloseTo(-9800);expect(m.costsBase.management).toBe(0);expect(m.costsChange.management).toBe(0);expect(m.costsBase.agency).toBe(0);expect(m.costsChange.agency>0).toBe(true);
});
test('monthly guide separates tax/insurance earmarks and reserve from vacancy, preserving the existing available amount',()=>{
 const current=calculate(p,defaultProfile),v=monthlyMoneyEstimate(current.cf,current.vacancyLoss,current.costs.tax,current.costs.insurance,1250);
 expect(v.internal).toBe(-4250);expect(v.simulation).toBe(-1470);expect(moneyTotal(v)).toBeCloseTo(current.cf-1250);
});
test('purchase plan classified rows reconcile with prepayments and future purchases and keep transfer funds out of income',()=>{
 const portfolio=addProperty(normalizePortfolio(null,p,2026,s),'second',true);portfolio.finance.yearsMode='manual';
 const result=multiInvestment(portfolio,defaultProfile,s,{forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2026,month:1,initialCash:null},{propertyId:'second',year:2027,month:6,initialCash:300000}],prepayments:[{id:'own',funding:'owner',targetPropertyId:portfolio.properties[0].id,year:2028,month:1,amount:1000000}]});
 for(const y of result.rows){expect(moneyTotal(y.money)).toBeCloseTo(y.cashFlow,4);for(const part of y.parts)expect(part.moneyLines.reduce((n,l)=>n+l.value,0)).toBeCloseTo(part.investmentCashFlow-part.initialPayment,4);}
 expect(multiInvestmentDetailsTsv(result).includes('金額区分')).toBe(true);
 const report=calculatePropertyReport({portfolio,profile:defaultProfile,projection:s},portfolio.properties[0].id),html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026-12-04');expect(/height="-/.test(html)).toBe(false);expect(html.includes('金額区分')).toBe(true);
});
test('classified Excel uses separate kind and numeric columns, signed rows and exact rounded subtotals',()=>{
 const rows=projectCashFlow(p,s,defaultProfile,true),cells=classifiedCashTsv(p,rows).split('\n').slice(1).map(l=>l.split('\t'));
 for(const m of classifiedCashFlows(p,rows)){const date=`${m.year}/${String(m.month).padStart(2,'0')}`,group=cells.filter(l=>l[0]===date);expect(group.reduce((n,l)=>n+Number(l[4]),0)).toBe(Math.round(m.total)||0);expect(group.filter(l=>l[2]!=='集計・参考').reduce((n,l)=>n+Number(l[3]),0)).toBe(group.filter(l=>l[2]==='集計・参考'&&l[1].includes('小計')).reduce((n,l)=>n+Number(l[4]),0));}
 expect(monthlyBreakdownTsv(p,rows)).toBe(classifiedCashTsv(p,rows));
});
