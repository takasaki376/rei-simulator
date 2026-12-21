import {test,expect} from 'bun:test';
import {buildingScale} from './buildingScale';
import {defaultProperty,estimateCosts,operatingCosts} from './calculator';
import {normalizePortfolio,updatePortfolio,addProperty,validPropertyFacts} from './portfolio';
test('building scale follows floor and whole-building area thresholds',()=>{
 for(const [area,index] of [[4999.99,0],[5000,1],[9999.99,1],[10000,2],[19999.99,2],[20000,3]])expect(buildingScale({...defaultProperty,groundFloors:19,grossFloorArea:area}).index).toBe(index);
 expect(buildingScale({...defaultProperty,groundFloors:20,grossFloorArea:1000}).index).toBe(4);
 expect(buildingScale({...defaultProperty,scale:3,groundFloors:10})).toEqual({index:3,automatic:false});
});
test('automatic scale adjusts estimates but preserves explicit reserve fees and apartment defaults',()=>{
 const p={...defaultProperty,groundFloors:10,grossFloorArea:8000,area:50};
 expect(estimateCosts(p).reserve).toBe(50*252);
 expect(operatingCosts({...p,costs:{reserve:12345}}).reserve).toBe(12345);
 expect(estimateCosts({...p,propertyType:'apartmentBuilding'}).reserve).toBe(0);
});
test('building size persists and duplicates independently with optional legacy fields',()=>{
 let p=normalizePortfolio(null);p=updatePortfolio(p,'groundFloors',12);p=updatePortfolio(p,'grossFloorArea',7123.45);
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(p)));
 expect(saved.properties[0].facts.groundFloors).toBe(12);expect(saved.properties[0].facts.grossFloorArea).toBe(7123.45);
 expect(addProperty(saved,'copy-size',true).properties[1].facts.grossFloorArea).toBe(7123.45);
 expect(validPropertyFacts({...saved.properties[0].facts,groundFloors:1.5})).toBe(false);
 expect(validPropertyFacts({...saved.properties[0].facts,grossFloorArea:0})).toBe(false);
 expect(normalizePortfolio(null).properties[0].facts.groundFloors).toBe(undefined);
});
