import {test,expect} from 'bun:test';
import {normalizePortfolio} from './portfolio';
import {normalizedPurchasePlans,purchasePlansFor,selectedPurchasePlan,storePurchasePlans,type PurchasePlan} from './purchasePlan';
const original:PurchasePlan={forecast:'optimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null,rateAdjustment:-.2,saleDate:{year:2035,month:6}}]};
test('legacy plan migrates with its values and selected name intact',()=>{
 const state=normalizedPurchasePlans({purchasePlan:original});
 expect(state.purchasePlans![0].name).toBe('購入プラン1');
 expect(state.purchasePlans![0].plan).toEqual(original);expect(state.purchasePlan).toEqual(original);
});
test('switching named plans restores their independent forecasts and sale dates',()=>{
 const second:PurchasePlan={forecast:'pessimistic',items:[{propertyId:'initial-property',year:2026,month:1,initialCash:100000,saleDate:{year:2030,month:12}}]};
 const plans=[{id:'a',name:'長く保有',plan:original},{id:'b',name:'早期売却',plan:second}];
 const state=storePurchasePlans({},plans,'b');expect(selectedPurchasePlan(state,original).name).toBe('早期売却');expect(state.purchasePlan).toEqual(second);
 expect(storePurchasePlans(state,plans,'a').purchasePlan).toEqual(original);
 state.purchasePlan!.items[0].saleDate!.year=2040;expect(plans[1].plan.items[0].saleDate!.year).toBe(2030);
});
test('portfolio persistence retains all plans and the selected identifier',()=>{
 const portfolio=storePurchasePlans(normalizePortfolio(null),[{id:'a',name:'計画A',plan:original},{id:'b',name:'計画B',plan:{...original,forecast:'pessimistic'}}],'b');
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(restored.purchasePlans!.length).toBe(2);expect(restored.selectedPurchasePlanId).toBe('b');expect(restored.purchasePlan!.forecast).toBe('pessimistic');
});
test('bad entries are filtered and a missing selection falls back without losing good plans',()=>{
 const state=normalizedPurchasePlans({selectedPurchasePlanId:'missing',purchasePlans:[{id:'a',name:'A',plan:original},{id:'a',name:'duplicate',plan:original},{id:'b',name:'bad',plan:{...original,forecast:'invalid' as any}}]});
 expect(state.purchasePlans!.length).toBe(1);expect(state.selectedPurchasePlanId).toBe('a');
 const fallback=purchasePlansFor({},original);fallback[0].plan.items[0].year=2030;expect(original.items[0].year).toBe(2026);
});
