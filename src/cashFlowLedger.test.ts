import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,initialCash,calculate} from './calculator';
import {cashFlowLedger} from './cashFlowLedger';
import {annualCashFlows,annualStatements} from './annualStatements';
import {annual18Data} from './annual18Data';
import {monthly19Data} from './monthly19Data';
import {normalizePortfolio} from './portfolio';
import {calculateV2PropertyResults} from './v2PropertyResults';
import {calculateV2PurchaseResults} from './v2PurchaseResults';

test('single property 18/19/22 and one-property purchase plan use the same CF through purchase, repair, sale and later taxes',()=>{
 const settings={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:36,rentPeriods:[],ratePeriods:[]};
 const target={id:'ac',name:'設備',scope:'all' as const,firstAge:2,interval:1,unitCost:77328};
 const facts={...defaultProperty,constructionYear:2026,constructionMonth:1,down:10,closing:5,acquisitionTax:3,repairUnits:{ac:1},repairTargets:[target],repairEvents:[]};
 const portfolio=normalizePortfolio(null,facts,2026,settings);portfolio.finance.yearsMode='manual';portfolio.repairTargets=[target];
 const data={portfolio,profile:defaultProfile,projection:settings};
 const single=calculateV2PropertyResults(data).result!,multi=calculateV2PurchaseResults(data,{forecast:'optimistic',items:[{propertyId:portfolio.selectedId,year:2026,month:1,initialCash:null}]}).result!;
 const annual=annual18Data(single.property,single.sold),months=monthly19Data(single.property,single.sold),cf=annualCashFlows(single.property,single.sold);
 for(let i=0;i<annual.length;i++){
  expect(annual[i].cf).toBeCloseTo(multi.rows[i].cashFlow,5);
  expect(annual[i].cf).toBeCloseTo(months.filter(m=>m.year===annual[i].year).reduce((n,m)=>n+m.cashFlow,0),5);
  expect(annual[i].cf).toBeCloseTo(cf[i].netCashFlow,5);
  expect(annual[i].regular+annual[i].temporary).toBeCloseTo(annual[i].cf,5);
 }
 expect(cf[0].acquisitionPayment).toBe(180000);expect(cf[1].acquisitionPayment).toBe(0);
 expect(cf[2].saleNet).toBeGreaterThan(0);expect(cf[3].incomeTaxPayment+cf[3].residentTaxPayment).toBeGreaterThan(0);
});

test('a short reserve is floored at zero, only the shortfall leaves current CF, and PL records the full bill',()=>{
 const base={...defaultProperty,constructionYear:2017,constructionMonth:1,repairUnits:{},repairTargets:[],repairEvents:[]};
 const p={...base,repairUnits:{ac:1},repairTargets:[{id:'ac',name:'設備',scope:'all' as const,firstAge:10,interval:10,unitCost:120000}]};
 const settings={...defaultProjection,startYear:2026,horizon:2,saleAfterMonths:24};
 const rows=projectCashFlow(p,settings),plain=projectCashFlow(base,settings),month=rows[1].months[0],fund=month.repairFund;
 expect(fund.paid).toBe(120000);expect(fund.fundUsed).toBe(13000);expect(fund.shortfall).toBe(107000);expect(fund.balance).toBe(0);
 expect(plain[1].months[0].cashFlow-month.cashFlow).toBeCloseTo(108000);
 const bs=annualStatements(p,rows[1]),old=annualStatements(base,plain[1]);
 expect(bs.plCosts.repair).toBe(120000);expect(old.assets-bs.assets).toBeCloseTo(120000);
 const ledger=cashFlowLedger(p,rows);expect(ledger[0].acquisition).toBe(initialCash(p));
 expect(ledger.filter(m=>m.acquisition>0).length).toBe(1);
 // Screen01/26 use the monthly estimate, not acquisition/sale CF.
 expect(calculate(p,defaultProfile).monthlyPayment).toBe(calculate(base,defaultProfile).monthlyPayment);
});
