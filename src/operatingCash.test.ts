import {test,expect} from 'bun:test';
import {operatingCostsForYear,monthlyOperatingCash,allocatedOperatingCosts,annualOperatingCash} from './operatingCash';
import {defaultProperty,defaultProjection,defaultProfile,operatingCosts,calculate,projectCashFlow} from './calculator';

test('shared monthly operating cash preserves acquisition month, prepaid insurance and post-sale property-tax installments',()=>{
 const p={...defaultProperty,propertyTaxAnnual:123457,insuranceBilling:{amount:1000,period:'month' as const,years:5},repairWarranty:{enabled:true,amount:12000,period:'year' as const,coverage:[]}};
 const base=operatingCosts(p),months=Array.from({length:24},(_,elapsed)=>({operatingCosts:monthlyOperatingCash(p,base,elapsed,13,elapsed===2?11111:0,7)}));
 expect(months[0].operatingCosts.insurance).toBe(60000);
 expect(months[0].operatingCosts.warranty).toBe(12000);
 expect(months[0].operatingCosts.tax).toBe(0);
 expect(months[10].operatingCosts.tax).toBe(31057);
 expect(months[17].operatingCosts.tax).toBe(30800);
 expect(months[17].operatingCosts.management).toBe(0);
 expect(months[17].operatingCosts.repair).toBe(0);
 const actual=annualOperatingCash(months);
 const allocated=allocatedOperatingCosts(actual,base,13,false);
 expect(allocated.insurance).toBe(13000);expect(allocated.warranty).toBe(13000);expect(allocated.reserve).toBe(0);
 expect(actual.insurance).toBe(60000);expect(actual.repair).toBe(11111);
});
test('inflation uses the shared schedule without changing its input cost values',()=>{
 const base=operatingCosts(defaultProperty),original=JSON.stringify(base);
 const inflated=operatingCostsForYear(base,2028,2026,{...defaultProjection,inflationPeriods:undefined,managementInflation:10,reserveInflation:5});
 expect(inflated.management).toBeCloseTo(base.management*1.1**2);
 expect(inflated.reserve).toBeCloseTo(base.reserve*1.05**2);
 expect(JSON.stringify(base)).toBe(original);
});
test('reference loan interest uses the same repayment engine, including full payoff before the second year',()=>{
 const p={...defaultProperty,years:1};
 const rows=projectCashFlow(p,{...defaultProjection,horizon:2,ratePeriods:[]},defaultProfile);
 expect(calculate(p,defaultProfile,2026).interest).toBeCloseTo(rows[0].interest,5);
 const next=calculate(p,defaultProfile,2026,1);
 expect(next.monthlyPayment).toBe(0);expect(next.interest).toBe(0);
});
