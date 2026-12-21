import {test,expect} from 'bun:test';
import {acquisitionTaxEstimates,defaultProperty,defaultProfile,calculate} from './calculator';

test('future acquisition uses acquisition year and excludes acquisition tax in the second year',()=>{
 const property={...defaultProperty,acquisitionYear:2027,constructionYear:2027,structure:'rc' as const,depreciationMode:'auto' as const,acquisitionTax:50};
 const rows=acquisitionTaxEstimates(property,defaultProfile,2026);
 expect(rows.map(row=>row.year)).toEqual([2027,2028]);
 expect(rows[0].result.depreciation).toBeGreaterThan(0);
 expect(rows[1].result.depreciation).toBe(rows[0].result.depreciation);
 const withoutTax=acquisitionTaxEstimates({...property,acquisitionTax:0},defaultProfile,2026);
 expect(withoutTax[0].result.propertyIncome-rows[0].result.propertyIncome).toBeCloseTo(500000);
 expect(withoutTax[1].result.propertyIncome).toBe(rows[1].result.propertyIncome);
 expect(rows[1].result.interest).toBeLessThan(rows[0].result.interest);
});

test('missing acquisition year falls back to simulation start, and old acquisitions show their first year',()=>{
 expect(acquisitionTaxEstimates(defaultProperty,defaultProfile,2030).map(row=>row.year)).toEqual([2030,2031]);
 const property={...defaultProperty,acquisitionYear:2020};
 expect(acquisitionTaxEstimates(property,defaultProfile,2026)[0].result.depreciation).toBe(calculate(property,defaultProfile,2020).depreciation);
});
