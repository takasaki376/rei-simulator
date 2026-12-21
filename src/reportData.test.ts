import {describe,test,expect} from 'bun:test';
import {normalizePortfolio,addProperty,updatePortfolio} from './portfolio';
import {defaultProfile,defaultProjection,calculate,projectCashFlow} from './calculator';
import {calculatePropertyReport,reportPropertyIds,validateReport} from './reportData';
import {renderPropertyReport,reportDocument} from './reportHtml';
import {newManagementCompany} from './management';

describe('PDF report snapshots',()=>{
 const options={scope:'selected' as const,annualDetails:true,monthlyDetails:true};
 const make=()=>({portfolio:normalizePortfolio(null),profile:defaultProfile,projection:{...defaultProjection,horizon:3,saleAfterMonths:24}});
 test('fresh inputs are calculated without relying on visited result tabs or mutating data',()=>{
  const input=make();input.portfolio=updatePortfolio(input.portfolio,'rent',180000);
  const before=JSON.stringify(input),r=calculatePropertyReport(input,input.portfolio.selectedId);
  expect(r.current.cf).toBe(calculate(r.property,r.profile,r.settings.startYear).cf);
  expect(r.rows[0].investmentCashFlow).toBe(projectCashFlow(r.property,r.settings,r.profile,true)[0].investmentCashFlow);
  expect(r.property.rent).toBe(180000);expect(JSON.stringify(input)).toBe(before);
  expect(r.rows.length).toBe(3);expect(r.statements.length).toBe(3);
 });
 test('scope and selected property remain independent',()=>{
  const input=make();input.portfolio=addProperty(input.portfolio,'report-second');
  expect(reportPropertyIds(input,options)).toEqual(['report-second']);
  expect(reportPropertyIds(input,{...options,scope:'all'}).length).toBe(2);
 });
 test('each report resolves its own management company and finance conditions',()=>{
  const input=make();input.portfolio=addProperty(input.portfolio,'report-company');
  const company={...newManagementCompany('company-test','PDF管理会社'),finance:{...input.portfolio.finance,rate:4,years:20,yearsMode:'manual' as const},memo:'長文メモ\n'.repeat(100)+'メモ末尾'};
  input.portfolio.managementCompanies=[company];input.portfolio.properties[1].managementCompanyId=company.id;
  const report=calculatePropertyReport(input,'report-company');expect(report.property.rate).toBe(4);expect(report.property.years).toBe(20);
  expect(calculatePropertyReport(input,input.portfolio.properties[0].id).property.rate).toBe(input.portfolio.finance.rate);
  const html=renderPropertyReport(report,options,'date');expect(html.includes('メモ末尾')).toBe(true);
  expect(html.includes('PDF管理会社')).toBe(true);expect(html.includes('NaN')).toBe(false);
 });
 test('invalid schedules block the entire export',()=>{
  const input=make();input.projection.ratePeriods=[{startYear:2026,endYear:2029,intervalMonths:6,step:.25},{startYear:2028,endYear:null,intervalMonths:12,step:.3}];
  let blocked=false;try{validateReport(input,options);}catch{blocked=true;}expect(blocked).toBe(true);
 });
 test('all sections are ordered, escaped, and details can be omitted explicitly',()=>{
  const input=make();input.portfolio=updatePortfolio(input.portfolio,'name','<img src=x onerror=alert(1)>');
  const r=calculatePropertyReport(input,input.portfolio.selectedId),html=renderPropertyReport(r,options,'2026/11/19');
  expect(html.includes('<img src=x')).toBe(false);expect(html.includes('&lt;img src=x')).toBe(true);
  expect(html.indexOf('管理委託先')<html.indexOf('シミュレーションの前提：入力条件')).toBe(true);
  expect(html.indexOf('シミュレーションの前提：入力条件')<html.indexOf('シミュレーション結果：収支')).toBe(true);
  expect(html.includes('各年のBS／PL／CF：')).toBe(true);expect(html.includes('全月の賃貸収支明細')).toBe(true);
  const light=renderPropertyReport(r,{...options,annualDetails:false,monthlyDetails:false},'date');
  expect(light.includes('各年のBS／PL／CF：')).toBe(false);expect(light.includes('全月の賃貸収支明細')).toBe(false);
  expect(reportDocument([html],'<script>bad</script>').includes('<title>&lt;script&gt;bad&lt;/script&gt;</title>')).toBe(true);
  expect(html.includes('NaN')).toBe(false);expect(html.includes('undefined')).toBe(false);
 });
});
