import {test,expect} from 'bun:test';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow,normalizeProjection} from './calculator';
import {annualStatements,annualCashFlows} from './annualStatements';
import {monthlyBreakdown} from './monthlyBreakdown';
import {normalizePortfolio,addProperty,updatePropertyProjection,propertyProjection,compareProperties} from './portfolio';

const property={...defaultProperty,costs:{management:10000,reserve:20000,agency:3000,tax:0,insurance:0,other:0}};
const settings={...defaultProjection,horizon:5,managementInflation:3,reserveInflation:5};
test('management and reserve rise annually with separate compound percentages from year two',()=>{
 const rows=projectCashFlow(property,settings);
 expect(rows[0].monthlyOperatingCosts.management).toBe(10000);
 expect(rows[1].monthlyOperatingCosts.management).toBeCloseTo(10300);
 expect(rows[2].monthlyOperatingCosts.management).toBeCloseTo(10609);
 expect(rows[1].monthlyOperatingCosts.reserve).toBeCloseTo(21000);
 expect(rows[2].monthlyOperatingCosts.reserve).toBeCloseTo(22050);
 expect(rows[2].monthlyOperatingCosts.agency).toBe(3000);
});
test('CF, PL and monthly expense bars use the inflated costs exactly once',()=>{
 const rows=projectCashFlow(property,settings,defaultProfile,true);
 const base=projectCashFlow(property,{...settings,managementInflation:0,reserveInflation:0},defaultProfile,true);
 expect(rows[1].investmentCashFlow-base[1].investmentCashFlow).toBeCloseTo(-15600);
 const statement=annualStatements(property,rows[1]);
 expect(statement.costs.management).toBeCloseTo(10300*12);
 expect(statement.costs.reserve).toBeCloseTo(21000*12);
 const monthly=monthlyBreakdown(property,rows);
 expect(monthly[11].expenses.management).toBe(10000);
 expect(monthly[12].expenses.management+monthly[12].expenses.managementIncreaseRisk).toBeCloseTo(10300);
 expect(monthly[12].expenses.reserve+monthly[12].expenses.reserveIncreaseRisk).toBeCloseTo(21000);
 const cf=annualCashFlows(property,rows);
 expect(cf[1].operatingPayments).toBeCloseTo(statement.costs.management+statement.costs.reserve+statement.costs.agency);
});
test('shared inflation persists independently of property settings and zero retains legacy calculations',()=>{
 let portfolio=normalizePortfolio(null,defaultProperty,2026,defaultProjection);
 portfolio=addProperty(portfolio,'second');portfolio=updatePropertyProjection(portfolio,settings);
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)),defaultProperty,2026,defaultProjection);
 expect(saved.inflation!.managementInflation).toBe(3);
 expect(saved.inflation!.reserveInflation).toBe(5);
 expect(saved.properties[1].projection!.managementInflation).toBe(undefined);
 expect(saved.properties[0].projection!.managementInflation).toBe(undefined);
 const legacy=projectCashFlow(property,defaultProjection);
 const zero=projectCashFlow(property,{...defaultProjection,managementInflation:0,reserveInflation:0});
 expect(legacy.map(r=>r.costs)).toEqual(zero.map(r=>r.costs));
 expect(normalizeProjection({...settings,managementInflation:-1})).toEqual(defaultProjection);
});
test('legacy per-property rates migrate from the selected property once without overwriting its other settings',()=>{
 const portfolio=addProperty(normalizePortfolio(null),'selected');
 const legacy={...portfolio,inflation:undefined,properties:portfolio.properties.map((p,i)=>({...p,projection:{...defaultProjection,horizon:i?20:12,managementInflation:i?5:2,reserveInflation:i?7:3}}))};
 const migrated=normalizePortfolio(legacy);
 expect(migrated.inflation).toEqual({managementInflation:5,reserveInflation:7});
 expect(migrated.properties[0].projection!.horizon).toBe(12);
 expect(migrated.properties[1].projection!.horizon).toBe(20);
 expect(migrated.properties.every(p=>p.projection!.managementInflation===undefined&&p.projection!.reserveInflation===undefined)).toBe(true);
 expect(normalizePortfolio({...migrated,selectedId:migrated.properties[0].id}).inflation).toEqual(migrated.inflation);
});
test('edits from any property update all effective rates while horizon, rent and sale settings remain local',()=>{
 let portfolio=addProperty(normalizePortfolio(null,defaultProperty,2026,defaultProjection),'second');
 portfolio=updatePropertyProjection(portfolio,{...settings,saleAfterMonths:30,rentGrowth:2});
 const second=structuredClone(portfolio.properties[1].projection);
 portfolio={...portfolio,selectedId:portfolio.properties[0].id};
 portfolio=updatePropertyProjection(portfolio,{...defaultProjection,horizon:10,managementInflation:4,reserveInflation:6});
 expect(portfolio.properties[1].projection).toEqual(second);
 for(const entry of portfolio.properties){
  const effective=propertyProjection(portfolio,entry,defaultProjection);
  expect(effective.managementInflation).toBe(4);expect(effective.reserveInflation).toBe(6);
 }
 const rows=compareProperties(portfolio,defaultProfile,defaultProjection);
 expect(rows.map(r=>r.projection.managementInflation)).toEqual([4,4]);
 expect(rows[1].projection.rentGrowth).toBe(2);expect(rows[1].projection.saleAfterMonths).toBe(30);
 portfolio=addProperty(portfolio,'new');
 expect(propertyProjection(portfolio,portfolio.properties[2],defaultProjection).reserveInflation).toBe(6);
});
test('sale stops inflated payments and internal repair plans do not inflate automatically',()=>{
 const p={...property,repairEvents:[{id:'roof',name:'屋根',year:2027,month:12,amount:240000}]};
 const rows=projectCashFlow(p,{...settings,saleAfterMonths:30},defaultProfile,true);
 expect(rows[0].repairFund.contribution).toBe(120000);
 expect(rows[1].repairFund.contribution).toBe(120000);
 expect(rows[3].costs).toBe(0);
 expect(monthlyBreakdown(p,rows)[30].expenses.management).toBe(0);
 expect(monthlyBreakdown(p,rows)[30].expenses.reserve).toBe(0);
});
