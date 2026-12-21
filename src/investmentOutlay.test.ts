import {test,expect} from 'bun:test';
import {investmentOutlay} from './investmentOutlay';
import {multiInvestment} from './multiInvestment';
import {defaultProperty,defaultProfile,defaultProjection,projectCashFlow,initialCash} from './calculator';
import {normalizePortfolio,addProperty} from './portfolio';

const settings={...defaultProjection,startYear:2026,horizon:3,saleAfterMonths:36,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:12,step:0}],rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:0}]};
const property={...defaultProperty,price:1000,down:0,closing:10,acquisitionTax:5,rate:0,years:10,rent:100000,vacancy:0,depreciation:0,depreciationMode:'manual' as const,propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month' as const,years:5},costs:{management:0,reserve:0,agency:0,accountant:0,tax:0,insurance:0,other:0}};
const profile={...defaultProfile,salary:0,sideRevenue:0,sideCosts:0,deductions:10000,residentDeductions:10000};
const fixture=()=>{const p=addProperty(normalizePortfolio(null,property,2026,settings),'source',true);p.finance={...p.finance,yearsMode:'manual'};return p;};
const items=[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2026,month:1,initialCash:null}];

test('owner cumulative includes initial and owner prepayment, while property funding is counted only in the second line',()=>{
 const result=multiInvestment(fixture(),profile,settings,{forecast:'optimistic',items:[items[0],{...items[1],saleDate:{year:2026,month:12}}],prepayments:[{id:'owner',funding:'owner',targetPropertyId:'initial-property',year:2026,month:12,amount:200000},{id:'source',funding:'property',sourcePropertyId:'source',targetPropertyId:'initial-property',propertySource:'sale',year:2026,month:12,amount:null}]});
 const data=investmentOutlay(result.rows),last=data.at(-1)!;
 expect(last.owner).toBeCloseTo(2*initialCash(property)+200000);
 const transferred=result.rows.reduce((sum,row)=>sum+row.transferIn,0);
 expect(transferred).toBeGreaterThan(0);
 expect(last.withTransfers-last.owner).toBeCloseTo(transferred);
 for(const point of data)expect(Object.values(point.ownerBreakdown).reduce((sum,n)=>sum+n,0)).toBeCloseTo(point.owner);
 expect(last.ownerBreakdown.prepayment).toBe(200000);
 expect(data.every((r,i)=>r.balance===result.rows[i].balance)).toBe(true);
 expect(data.every((r,i)=>i===0||r.owner>=data[i-1].owner&&r.withTransfers>=data[i-1].withTransfers)).toBe(true);
});
test('owner outlay uses monthly deficits even when the year is profitable and excludes rent-covered payments',()=>{
 const p={...property,down:1000,closing:0,acquisitionTax:0,rent:100000,insuranceBilling:{amount:10000,period:'month' as const,years:5}};
 const portfolio=normalizePortfolio(null,p,2026,settings);
 const result=multiInvestment(portfolio,profile,settings,{forecast:'optimistic',items:[items[0]]});
 const raw=projectCashFlow(p,settings,profile,true);
 const expected=raw[0].months.reduce((sum,m)=>sum+Math.max(0,-m.cashFlow),0);
 expect(expected).toBeGreaterThan(0);
 expect(raw[0].cashFlow).toBeGreaterThan(0);
 expect(investmentOutlay(result.rows)[0].owner).toBeCloseTo(initialCash(p)+expected);
 for(const point of investmentOutlay(result.rows))expect(Object.values(point.ownerBreakdown).reduce((sum,n)=>sum+n,0)).toBeCloseTo(point.owner);
 const noInsurance={...p,insuranceBilling:{...p.insuranceBilling,amount:0}};
 const covered=multiInvestment(normalizePortfolio(null,noInsurance,2026,settings),profile,settings,{forecast:'optimistic',items:[items[0]]});
 expect(investmentOutlay(covered.rows).at(-1)!.owner).toBe(initialCash(noInsurance));
});
test('joint monthly engine includes holding deficits after source prepayments without double-counting prepayment principal',()=>{
 const portfolio=fixture();portfolio.properties[0].facts.rent=10000;
 const result=multiInvestment(portfolio,profile,settings,{forecast:'optimistic',items,prepayments:[{id:'extra',funding:'owner',targetPropertyId:'initial-property',year:2026,month:12,amount:200000}]});
 const data=investmentOutlay(result.rows);
 expect(data[0].owner).toBeCloseTo(2*initialCash(property)+(10000000/120-10000)*12+200000);
 expect(data[0].withTransfers).toBe(data[0].owner);
 for(const point of data)expect(Object.values(point.ownerBreakdown).reduce((sum,n)=>sum+n,0)).toBeCloseTo(point.owner);
 expect(data[0].ownerBreakdown.loanPrincipal).toBeGreaterThan(0);
});
