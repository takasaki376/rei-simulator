import {test,expect} from 'bun:test';
import {renewalIncome,validRenewalTerms} from './renewalIncome';
import {newManagementCompany,isManagementCompany} from './management';
import {defaultProperty,defaultProjection,defaultProfile,calculate,projectCashFlow} from './calculator';
import {normalizePortfolio,addProperty,validPropertyFacts} from './portfolio';
import {multiInvestment} from './multiInvestment';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';
import {annualStatements} from './annualStatements';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';

const company={...newManagementCompany('renewal-company','更新料テスト'),renewalOwnerPercent:50};
const property={...defaultProperty,rent:100000,vacancy:0,managementCompany:company,renewalTerms:{mode:'months' as const,amount:1.1,intervalMonths:24}};
const settings={...defaultProjection,startYear:2026,horizon:5,saleAfterMonths:60,rentPeriods:[{startYear:2026,endYear:null,mode:'percent' as const,value:0}],ratePeriods:[]};
function portfolio(){const p=normalizePortfolio(null,property,2026,settings);p.finance.yearsMode='manual';p.managementCompanies=[company];p.properties[0].managementCompanyId=company.id;return p;}

test('renewal uses current new rent, interval and owner share; vacancy never reduces the owner contractual share',()=>{
 expect(renewalIncome(property,120000,23)).toBe(0);
 expect(renewalIncome(property,120000,24)).toBe(66000);
 expect(renewalIncome(property,120000,48)).toBe(66000);
 expect(renewalIncome({...property,renewalTerms:{mode:'fixed',amount:30000,intervalMonths:12}},120000,12)).toBe(15000);
 expect(renewalIncome({...property,rent:107500,vacancy:1.5,renewalTerms:{mode:'months',amount:1,intervalMonths:1},managementCompany:{...company,renewalOwnerPercent:100}},107500,1)).toBe(107500);
 expect(renewalIncome({...property,managementCompany:undefined},100000,24)).toBe(0);
 expect(renewalIncome({...property,managementCompany:{...company,renewalOwnerPercent:0}},100000,24)).toBe(0);
 expect(renewalIncome(property,100000,0)).toBe(0);
});
test('monthly, annual, reference taxes and Excel count owner renewal income exactly once and stop after sale',()=>{
 const rows=projectCashFlow(property,settings,defaultProfile,true);
 expect(rows[0].income).toBe(1200000);expect(rows[2].income).toBe(1255000);
 expect(rows[2].months[0].renewalIncome).toBe(55000);
 expect(annualStatements(property,rows[2]).renewalIncome).toBe(55000);
 expect(calculate(property,defaultProfile,2026,2).propertyIncome).toBeCloseTo(rows[2].propertyIncome,5);
 const copy=monthlyBreakdownTsv(property,rows);
 expect(copy.includes('2028/01\t更新料収入（登録家賃基準）\t確定収入・支出\t55000\t')).toBe(true);
 const sold=projectCashFlow(property,{...settings,saleAfterMonths:24},defaultProfile,true);
 expect(sold[2].income).toBe(0);
 const saleOnRenewal=projectCashFlow(property,{...settings,saleAfterMonths:25},defaultProfile,true);
 expect(saleOnRenewal[2].income).toBe(155000);
});
test('renewal fields survive storage normalization and invalid input is rejected without rejecting legacy data',()=>{
 const p=portfolio(),saved=normalizePortfolio(JSON.parse(JSON.stringify(p)),defaultProperty,2026,settings);
 expect(saved.properties[0].facts.renewalTerms).toEqual(property.renewalTerms);
 expect(saved.managementCompanies![0].renewalOwnerPercent).toBe(50);
 expect(validRenewalTerms({mode:'months',amount:1.1,intervalMonths:0})).toBe(false);
 expect(validRenewalTerms({mode:'months',amount:1,intervalMonths:1.5})).toBe(false);
 expect(validPropertyFacts({...p.properties[0].facts,renewalTerms:{mode:'fixed',amount:-1,intervalMonths:12}})).toBe(false);
 expect(isManagementCompany({...company,renewalOwnerPercent:101})).toBe(false);
 expect(isManagementCompany({...company,renewalOwnerPercent:undefined})).toBe(true);
});
test('future purchase and prepayment engines use acquisition-based renewal dates and shared totals',()=>{
 const p=addProperty(portfolio(),'future',true);p.properties[1].managementCompanyId=company.id;
 const plan={forecast:'optimistic' as const,items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'future',year:2027,month:7,initialCash:null}]};
 const normal=multiInvestment(p,defaultProfile,settings,plan);
 const joint=multiInvestment(p,defaultProfile,settings,{...plan,prepayments:[{id:'zero',funding:'owner',targetPropertyId:'initial-property',year:2026,month:12,amount:0}]});
 for(const result of [normal,joint]){
  expect(result.rows.find(y=>y.calendarYear===2028)!.parts[0].renewalIncome).toBe(55000);
  expect(result.rows.find(y=>y.calendarYear===2028)!.parts[1].renewalIncome).toBe(0);
  expect(result.rows.find(y=>y.calendarYear===2029)!.parts[1].renewalIncome).toBe(55000);
  expect(multiInvestmentDetailsTsv(result).includes('CF\t確定収入・支出／更新料収入（登録家賃基準）\t確定収入・支出\t55000\t')).toBe(true);
 }
});
test('PDF calculates the same renewal income, exposes settings and separates received renewal income',()=>{
 const p=portfolio(),report=calculatePropertyReport({portfolio:p,profile:defaultProfile,projection:settings},p.selectedId);
 expect(report.monthly.find(m=>m.year===2028&&m.month===1)!.renewalIncome).toBe(55000);
 const html=renderPropertyReport(report,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026-11-23');
 expect(html.includes('新家賃の1.1か月分')).toBe(true);
 expect(html.includes('更新料収入（オーナー受取分）')).toBe(true);
 expect(html.includes('55,000')).toBe(true);
});
