import {test,expect} from 'bun:test';
import {calculate,defaultProperty,defaultProfile} from './calculator';
const property={...defaultProperty,price:2000,closing:80,acquisitionTax:20,rent:107500,vacancy:1.5,costs:{management:2000,reserve:3000,agency:4000,accountant:0,tax:1000,insurance:1000,other:1000},repairWarranty:undefined,managementCompany:undefined};
test('full occupancy NET yield uses only management, reserve and other costs over sale price',()=>{
 const expected=(107500-2000-3000-1000)*12/20000000*100;
 expect(calculate(property,defaultProfile).fullOccupancyNetYield).toBeCloseTo(expected,10);
 expect(calculate({...property,vacancy:90,closing:900,acquisitionTax:500,costs:{...property.costs,agency:90000,tax:50000,insurance:20000}},defaultProfile).fullOccupancyNetYield).toBeCloseTo(expected,10);
 expect(calculate({...property,rent:0},defaultProfile).fullOccupancyNetYield).toBeLessThan(0);
 expect(calculate({...property,price:0},defaultProfile).fullOccupancyNetYield).toBe(0);
});
test('net yield uses rounded vacancy loss and all recurring costs over full acquisition cost',()=>{
 const result=calculate(property,defaultProfile);
 expect(result.netYield).toBeCloseTo((105887-result.totalCosts)*12/21000000*100,10);
 expect(result.yield).toBeCloseTo(107500*12/20000000*100,10);
 expect(calculate({...property,financeClosing:true,rate:10,down:500},defaultProfile).netYield).toBe(result.netYield);
});
test('net yield preserves operating losses and handles zero acquisition cost',()=>{
 expect(calculate({...property,rent:0},defaultProfile).netYield).toBeLessThan(0);
 expect(calculate({...property,price:0,closing:0,acquisitionTax:0},defaultProfile).netYield).toBe(0);
});
