import {test,expect} from 'bun:test';
import {normalizePortfolio} from './portfolio';
import {defaultProperty,defaultProjection,defaultProfile} from './calculator';
import {calculateV2PurchaseResults} from './v2PurchaseResults';
import {investmentOutlay} from './investmentOutlay';
import {multiInvestment} from './multiInvestment';
import type {PurchasePlan} from './purchasePlan';
const setup=()=>{
 const projection={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48};
 const portfolio=normalizePortfolio(null,{...defaultProperty,acquisitionYear:2027,rent:100000,vacancy:0},2026,projection);
 portfolio.finance={...portfolio.finance,vacancy:0};
 const plan:PurchasePlan={forecast:'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2027,month:6,initialCash:234500,saleDate:{year:2030,month:9}}]};
 return {data:{portfolio,profile:defaultProfile,projection},plan};
};
test('v2 first purchase uses its actual month, while legacy mode remains unchanged',()=>{
 const {data,plan}=setup(),before=JSON.stringify(data),v2=calculateV2PurchaseResults(data,plan).result!;
 expect(v2.components[0].choice.year).toBe(2027);expect(v2.components[0].choice.month).toBe(6);
 expect(v2.rows.find(r=>r.calendarYear===2026)!.parts[0].income).toBe(0);
 expect(v2.rows.find(r=>r.calendarYear===2027)!.initialPayment).toBe(234500);
 expect(v2.rows.find(r=>r.calendarYear===2027)!.parts[0].ownedMonths).toBe(7);
 expect(v2.components[0].saleYear).toBe(2030);expect(v2.components[0].saleMonth).toBe(9);
 const legacy=multiInvestment(data.portfolio,data.profile,data.projection,plan);
 expect(legacy.components[0].choice.year).toBe(2026);expect(legacy.components[0].choice.month).toBe(1);
 expect(JSON.stringify(data)).toBe(before);
});
test('v2 does not replace standard, invalid input, or empty plans with a sample result',()=>{
 const {data,plan}=setup();
 expect(calculateV2PurchaseResults(data,{...plan,forecast:'standard' as any}).result).toBe(null);
 expect(calculateV2PurchaseResults(data,plan,true).result).toBe(null);
 expect(calculateV2PurchaseResults(data,{...plan,items:[]}).result).toBe(null);
});
test('v2 graph outlay and expense categories share the same calculated annual snapshot',()=>{
 const {data,plan}=setup(),value=calculateV2PurchaseResults(data,plan),last=value.outlay!.at(-1)!;
 expect(value.outlay).toEqual(investmentOutlay(value.result!.rows));
 expect(Object.values(last.ownerBreakdown).reduce((n,v)=>n+v,0)).toBeCloseTo(last.owner,5);
 value.result!.rows.forEach((r,i)=>expect(r.cashFlow).toBe(value.result!.withoutPrepayment[i].cashFlow));
});
