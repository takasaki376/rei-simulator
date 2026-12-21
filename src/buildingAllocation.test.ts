import {test,expect} from 'bun:test';
import {buildingAllocation} from './buildingAllocation';
import {defaultProperty,defaultProfile,calculate} from './calculator';
import {normalizePortfolio,updatePortfolio,withSharedFinance,validPropertyFacts} from './portfolio';
import {depreciationForYear} from './building';

const land={...defaultProperty,price:3000,area:50,siteArea:1000,landShareNumerator:1,landShareDenominator:100,landUnitPrice:1000000};

test('explicit manual allocation preserves inactive tax and land inputs across mode changes and reload',()=>{
 const property={...land,buildingRatio:55,buildingConsumptionTax:1000000,buildingAllocationMode:'manual' as const};
 expect(buildingAllocation(property).ratio).toBe(55);
 const p=normalizePortfolio(null);p.properties[0].facts={...p.properties[0].facts,...property};
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(p)));
 expect(restored.properties[0].facts.buildingRatio).toBe(55);
 expect(restored.properties[0].facts.buildingConsumptionTax).toBe(1000000);
 expect(buildingAllocation({...property,buildingAllocationMode:'auto'}).ratio).toBeCloseTo(1100/3000*100);
 expect(validPropertyFacts({...restored.properties[0].facts,buildingAllocationMode:'invalid'})).toBe(false);
});
test('land allocation uses the site share once and shows exclusive-area unit price',()=>{
 const value=buildingAllocation(land);
 expect(value.landPrice).toBe(10000000);
 expect(value.landPerArea).toBe(200000);
 expect(value.ratio).toBeCloseTo(2000/3000*100);
 expect(buildingAllocation({...land,area:100}).ratio).toBeCloseTo(value.ratio);
 expect(buildingAllocation({...land,landShareNumerator:1,landShareDenominator:1,siteArea:10}).ratio).toBeCloseTo(value.ratio);
});
test('consumption tax overrides land inputs and distinguishes zero from missing',()=>{
 const p={...land,buildingConsumptionTax:1000000};
 expect(buildingAllocation(p).ratio).toBeCloseTo(1100/3000*100);
 expect(buildingAllocation({...p,buildingConsumptionTax:0}).ratio).toBe(0);
 expect(buildingAllocation({...p,buildingConsumptionTax:undefined}).source).toBe('land');
 expect(buildingAllocation({...p,price:6000}).ratio).toBeCloseTo(1100/6000*100);
});
test('incomplete or impossible inputs keep manual ratio and flag impossible amounts',()=>{
 expect(buildingAllocation(defaultProperty).ratio).toBe(defaultProperty.buildingRatio);
 expect(buildingAllocation({...land,landShareDenominator:undefined}).automatic).toBe(false);
 expect(buildingAllocation({...land,landShareDenominator:0}).error.length).toBeGreaterThan(0);
 expect(buildingAllocation({...land,landShareNumerator:101}).automatic).toBe(false);
 expect(buildingAllocation({...land,landUnitPrice:4000000}).automatic).toBe(false);
 expect(buildingAllocation({...land,buildingConsumptionTax:3000000}).automatic).toBe(false);
});
test('new property inputs survive save and reload, derive ratio and flow into depreciation and tax',()=>{
 let portfolio=normalizePortfolio(null);
 for(const key of ['siteArea','landShareNumerator','landShareDenominator','landUnitPrice'] as const)portfolio=updatePortfolio(portfolio,key,land[key]);
 portfolio=updatePortfolio(portfolio,'buildingConsumptionTax',1000000);
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 const property=withSharedFinance(restored.properties[0].facts,restored.finance);
 expect(property.siteArea).toBe(1000);
 expect(property.landShareDenominator).toBe(100);
 expect(property.buildingConsumptionTax).toBe(1000000);
 expect(property.buildingRatio).toBeCloseTo(1100/property.price*100);
 expect(depreciationForYear(property,2026,2026).basis).toBeCloseTo(11000000);
 const manual={...property,buildingConsumptionTax:undefined,siteArea:undefined,buildingRatio:property.buildingRatio};
 expect(calculate(property,defaultProfile).landInterest).toBeCloseTo(calculate(manual,defaultProfile).landInterest);
 expect(validPropertyFacts({...restored.properties[0].facts,siteArea:-1})).toBe(false);
 expect(validPropertyFacts({...restored.properties[0].facts,landShareDenominator:0})).toBe(false);
});
