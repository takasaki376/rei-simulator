import {test,expect} from 'bun:test';
import {purchasePropertyFacts,normalizePurchasePlan} from './purchasePlan';
import {multiInvestment} from './multiInvestment';
import {normalizePortfolio,addProperty} from './portfolio';
import {defaultProperty,defaultProfile,defaultProjection} from './calculator';
import {depreciationForYear,buildingAgeAt} from './building';
import {scheduledFailures} from './repairWarranty';
import {renderPurchasePlanReports} from './reportHtml';

const settings={...defaultProjection,startYear:2026,horizon:20,saleAfterMonths:240};
const property={...defaultProperty,constructionYear:2026,constructionMonth:1,structure:'wood' as const,depreciationMode:'auto' as const,repairUnits:{fixture:1}};
const choice={propertyId:'future',year:2036,month:7,initialCash:null,buildingAtPurchase:'new' as const};
const plan={forecast:'optimistic' as const,items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},choice]};
function fixture(){const p=addProperty(normalizePortfolio(null,property,2026,settings),'future',true);p.finance={...p.finance,yearsMode:'depreciation'};p.repairTargets=[{id:'fixture',name:'外装',scope:'all',firstAge:15,interval:15,unitCost:250000}];return p;}
test('future-new property uses exact purchase month and leaves source facts unchanged',()=>{
 const original=JSON.stringify(property),p=purchasePropertyFacts(property,choice);
 expect(p.constructionYear).toBe(2036);expect(p.constructionMonth).toBe(7);
 expect(p.acquisitionYear).toBe(2036);expect(p.acquisitionMonth).toBe(7);
 expect(buildingAgeAt(p.constructionYear,2036,p.constructionMonth,7)).toBe(0);
 expect(depreciationForYear({...p,...{down:0,rate:1,years:35,vacancy:0}},2036,2036).life).toBe(22);
 expect(purchasePropertyFacts(property,{...choice,buildingAtPurchase:'registered'}).constructionYear).toBe(2026);
 expect(JSON.stringify(property)).toBe(original);
});
test('future-new option updates depreciation, automatic loan period, maintenance and sale age only inside the selected plan',()=>{
 const portfolio=fixture(),before=JSON.stringify(portfolio);
 const result=multiInvestment(portfolio,defaultProfile,settings,plan);
 const old=multiInvestment(portfolio,defaultProfile,settings,{...plan,items:[plan.items[0],{...choice,buildingAtPurchase:'registered'}]});
 const future=result.components[1],registered=old.components[1];
 expect(future.property.years).toBe(22);
 expect(registered.property.years).toBeLessThan(future.property.years);
 expect(depreciationForYear(future.property,2036,2036).life).toBe(22);
 const failures=scheduledFailures(future.property,2036,20,7),oldFailures=scheduledFailures(registered.property,2036,20,7);
 expect(failures[0].year).toBe(2051);expect(failures[0].month).toBe(7);
 expect(oldFailures[0].year).toBe(2041);
 expect(future.years.get(2041)!.costs.repair).toBe(0);
 expect(registered.years.get(2041)!.costs.repair).toBe(250000);
 expect(future.years.get(2051)!.costs.repair).toBe(250000);
 expect(JSON.stringify(portfolio)).toBe(before);
 expect(renderPurchasePlanReports([result],{scope:'selected',annualDetails:false,monthlyDetails:false}).includes('登録時点と同じ築年数で購入（シミュレーション）')).toBe(true);
});
test('future-new selection survives persistence and invalid assumptions are rejected',()=>{
 expect(normalizePurchasePlan(JSON.parse(JSON.stringify(plan)))!.items[1].buildingAtPurchase).toBe('sameAge');
 expect(normalizePurchasePlan({...plan,items:[{...choice,buildingAtPurchase:'invalid'}]})).toBe(undefined);
 const legacy={...plan,items:[{propertyId:'future',year:2036,month:7,initialCash:null}]};
 expect(normalizePurchasePlan(legacy)!.items[0].buildingAtPurchase).toBe(undefined);
});

test('registered ten-year-old building remains ten years old when purchased ten years later',()=>{
 const facts={...property,constructionYear:2016,constructionMonth:1};
 const p=purchasePropertyFacts(facts,{...choice,buildingAtPurchase:'sameAge'},2026);
 expect(p.constructionYear).toBe(2026);expect(p.constructionMonth).toBe(7);
 expect(buildingAgeAt(p.constructionYear,2036,p.constructionMonth,7)).toBe(10);
 expect(depreciationForYear({...p,down:0,rate:1,years:35,vacancy:0},2036,2036).life).toBe(14);
 expect(facts.constructionYear).toBe(2016);
});

test('same-age assumption preserves months and follows simulation start rather than a fixed current year',()=>{
 const facts={...property,constructionYear:2016,constructionMonth:9};
 const p=purchasePropertyFacts(facts,{...choice,year:2040,month:4,buildingAtPurchase:'sameAge'},2030);
 expect(buildingAgeAt(p.constructionYear,2040,p.constructionMonth,4)).toBe(buildingAgeAt(2016,2030,9,1));
 expect(purchasePropertyFacts({...facts,constructionYear:undefined},{...choice,buildingAtPurchase:'sameAge'},2030).constructionYear).toBe(undefined);
});

test('used-property plan derives loan and depreciation from preserved acquisition age',()=>{
 const portfolio=fixture();portfolio.properties[1].facts.constructionYear=2016;
 const before=JSON.stringify(portfolio);
 const same=multiInvestment(portfolio,defaultProfile,settings,{...plan,items:[plan.items[0],{...choice,buildingAtPurchase:'sameAge'}]});
 const actual=multiInvestment(portfolio,defaultProfile,settings,{...plan,items:[plan.items[0],{...choice,buildingAtPurchase:'registered'}]});
 expect(same.components[1].property.years).toBe(14);
 expect(actual.components[1].property.years).toBeLessThan(14);
 expect(buildingAgeAt(same.components[1].property.constructionYear,2036,same.components[1].property.constructionMonth,7)).toBe(10);
 expect(JSON.stringify(portfolio)).toBe(before);
});
