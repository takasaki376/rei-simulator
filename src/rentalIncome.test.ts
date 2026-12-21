import {test,expect} from 'bun:test';
import {rentalIncome} from './rentalIncome';
import {calculate,defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
import {monthlyBreakdown} from './monthlyBreakdown';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';
import {normalizePortfolio,addProperty} from './portfolio';
import {multiInvestment} from './multiInvestment';
import {annualStatements} from './annualStatements';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';

const property={...defaultProperty,rent:107500,vacancy:1.5,years:35,propertyTaxAnnual:123457,insuranceBilling:{amount:1234,period:'month' as const,years:5},repairEvents:[{id:'repair',name:'実費',year:2026,month:5,amount:11111,expense:true}]};
const settings={...defaultProjection,startYear:2026,horizon:3,saleAfterMonths:36,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:0}]};
test('vacancy loss is rounded once before subtracting, including half-yen losses',()=>{
 expect(rentalIncome(107500,1.5)).toEqual({grossRent:107500,vacancyLoss:1613,effectiveRent:105887});
 expect(rentalIncome(100000,1.5).effectiveRent).toBe(98500);
 expect(rentalIncome(107500,0).effectiveRent).toBe(107500);
 expect(rentalIncome(107500,100).effectiveRent).toBe(0);
});
test('current UI calculation, monthly snapshots, annual PL and Excel consume the same rental income',()=>{
 const current=calculate(property,defaultProfile,2026),rows=projectCashFlow(property,settings,defaultProfile);
 expect(current.vacancyLoss).toBe(1613);expect(current.effectiveRent).toBe(105887);
 expect(rows[0].income).toBe(105887*12);
 expect(rows[0].months.every(m=>m.vacancyLoss===1613&&m.rentalIncome===105887)).toBe(true);
 expect(annualStatements(property,rows[0]).vacancyLoss).toBe(1613*12);
 // The display must read the already calculated snapshots, not recalculate vacancy.
 expect(monthlyBreakdown({...property,vacancy:0},rows)[0].income).toBe(107500);
 const tsv=monthlyBreakdownTsv(property,rows);
 expect(tsv.split('\n').some(line=>line.startsWith('2026/01\t家賃収入（登録家賃）\t確定収入・支出\t107500\t'))).toBe(true);
 expect(current.annual).toBeCloseTo(rows[0].afterTaxCashFlow,5);
});
test('PDF report uses identical rounded loss and net rent in monthly and annual data',()=>{
 const portfolio=normalizePortfolio(null,property,2026,settings);portfolio.finance.yearsMode='manual';
 const report=calculatePropertyReport({portfolio,profile:defaultProfile,projection:settings},portfolio.selectedId);
 expect(report.current.vacancyLoss).toBe(1613);expect(report.monthly[0].income).toBe(107500);
 expect(report.rows[0].income).toBe(105887*12);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026-11-23');
 expect(html.includes('107,500')).toBe(true);expect(html.includes('1,613')).toBe(true);
});
test('purchase-plan root, future acquisitions and the prepayment engine share rental and operating-cost calculations',()=>{
 const portfolio=addProperty(normalizePortfolio(null,property,2026,settings),'future',true);portfolio.finance.yearsMode='manual';portfolio.properties[1].facts.name='将来購入';
 const plan={forecast:'optimistic' as const,items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'future',year:2027,month:7,initialCash:null}]};
 const ordinary=multiInvestment(portfolio,defaultProfile,settings,plan);
 const joint=multiInvestment(portfolio,defaultProfile,settings,{...plan,prepayments:[{id:'zero',funding:'owner',targetPropertyId:'initial-property',year:2026,month:12,amount:0}]});
 const single=projectCashFlow(ordinary.components[0].property,settings,defaultProfile,true);
 expect(ordinary.rows[1].parts[1].income).toBe(105887*6);
 for(const year of single){
  const root=joint.rows.find(row=>row.calendarYear===year.calendarYear)!.parts[0],statement=annualStatements(property,year);
  expect(root.income).toBe(year.income);
  for(const key of Object.keys(root.costs) as (keyof typeof root.costs)[]){expect(root.costs[key]).toBeCloseTo(statement.costs[key],5);expect(root.plCosts[key]).toBeCloseTo(statement.plCosts[key],5);}
  expect(root.propertyIncome).toBeCloseTo(year.propertyIncome,5);
 }
 for(const year of ordinary.rows)for(const part of year.parts){const peer=joint.rows.find(row=>row.calendarYear===year.calendarYear)!.parts.find(p=>p.id===part.id)!;expect(peer.income).toBe(part.income);}
 expect(multiInvestmentDetailsTsv(joint).split('\n').some(line=>line.startsWith('2026/12\t')&&line.includes('\tCF\t確定収入・支出／家賃収入（登録家賃）\t確定収入・支出\t1290000\t'))).toBe(true);
});
