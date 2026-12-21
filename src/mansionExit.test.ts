import {test,expect} from 'bun:test';
import {simulateMansion,mansionAreaBand,mansionRatioAt,mansionWalkGroup} from './mansionExit';
import {mansionModel} from './mansionModelData';
import {defaultMansionExit,validMansionExitSettings} from './mansionExitSettings';
import {defaultProperty,defaultProjection,normalizeProjection,defaultProfile,projectCashFlow} from './calculator';
import {normalizePortfolio,validPropertyFacts} from './portfolio';

const base={region:'東京23区内',purchasePrice:30000000,age:20,area:25,walkMinutes:7,years:20};
test('mansion baseline matches Excel in yen; zero holding is exact with no annual rate',()=>{
 const r=simulateMansion(mansionModel,base);expect(r.status).toBe('ok');if(r.status!=='ok')return;
 expect(Math.round(r.price)).toBe(20790867);expect(Math.round(r.referenceLow)).toBe(16804970);expect(Math.round(r.referenceHigh)).toBe(26832446);expect(r.nearbyStart).toBe(9801);expect(r.nearbyEnd).toBe(2081);
 const zero=simulateMansion(mansionModel,{...base,years:0});expect(zero.status).toBe('ok');if(zero.status!=='ok')return;
 expect(zero.price).toBe(base.purchasePrice);expect(zero.retention).toBe(1);expect(zero.referenceLow).toBe(base.purchasePrice);expect(zero.referenceHigh).toBe(base.purchasePrice);expect(zero.averageAnnualDecline).toBe(null);
});
test('unsupported region/cohort never falls back; out of range and extrapolation stay distinct',()=>{
 expect(simulateMansion(mansionModel,{...base,region:'和光市'}).status).toBe('insufficient_data');
 expect(simulateMansion(mansionModel,{...base,region:'未登録地域'}).status).toBe('invalid_input');
 const far=simulateMansion(mansionModel,{...base,years:50});expect(far.status).toBe('ok');if(far.status==='ok')expect(far.support).toBe('extrapolation');
 expect(simulateMansion(mansionModel,{...base,years:101}).status).toBe('age_out_of_range');
 expect(mansionModel.regions.length).toBe(20);expect(Object.keys(mansionModel.profiles).length).toBe(288);
});
test('area and walk band boundaries match model keys',()=>{
 for(const [area,expected] of [[19.999,'20㎡未満'],[20,'20–24㎡'],[24.999,'20–24㎡'],[25,'25–29㎡'],[29.999,'25–29㎡'],[30,'30–39㎡'],[39.999,'30–39㎡'],[40,'40㎡以上']] as const)expect(mansionAreaBand(area)).toBe(expected);
 for(const [walk,index] of [[10,0],[11,1],[20,1],[21,2],[null,2]] as const)expect(mansionWalkGroup(mansionModel,walk)).toBe(mansionModel.walkGroups[index]);
});
test('negative markets, editable case shifts and zero growth are sensitivity assumptions',()=>{
 expect(simulateMansion(mansionModel,{...base,marketGrowth:-1}).status).toBe('invalid_market_growth');
 expect(simulateMansion(mansionModel,{...base,scenario:'悲観',marketGrowth:-.99}).status).toBe('invalid_market_growth');
 const negative=simulateMansion(mansionModel,{...base,marketGrowth:-.1});expect(negative.status).toBe('ok');if(negative.status==='ok')expect(negative.marketFactor).toBeCloseTo(.9**20,12);
 const changed=simulateMansion(mansionModel,{...base,scenario:'楽観',scenarioShifts:{楽観:.02,標準:0,悲観:-.01}});if(changed.status==='ok')expect(changed.marketFactor).toBeCloseTo(1.02**20,12);
});
test('demand mode requires same-region data and elasticity, uses log interpolation, ignores manual market shifts',()=>{
 expect(simulateMansion(mansionModel,{...base,region:'横浜市',marketMode:'需給感度',demandElasticity:1}).status).toBe('market_assumptions_missing');
 expect(simulateMansion(mansionModel,{...base,marketMode:'需給感度'}).status).toBe('market_assumptions_missing');
 expect(simulateMansion(mansionModel,{...base,years:50,marketMode:'需給感度',demandElasticity:1}).status).toBe('market_assumptions_missing');
 expect(mansionRatioAt({'2020':1,'2030':4},2025)).toBe(2);expect(mansionRatioAt({'2020':1,'2030':4},2031)).toBe(null);
 const a=simulateMansion(mansionModel,{...base,marketMode:'需給感度',demandElasticity:1}),b=simulateMansion(mansionModel,{...base,marketMode:'需給感度',demandElasticity:1,marketGrowth:50,scenarioShifts:{楽観:10,標準:20,悲観:-10}});
 expect(a.status).toBe('ok');expect(b.status).toBe('ok');if(a.status==='ok'&&b.status==='ok')expect(a.price).toBe(b.price);
});
test('fractional sale dates interpolate positive age indices without truncating months',()=>{
 const whole=simulateMansion(mansionModel,base),fraction=simulateMansion(mansionModel,{...base,years:20.5});expect(fraction.status).toBe('ok');
 if(whole.status==='ok'&&fraction.status==='ok'){expect(fraction.saleAge).toBe(40.5);expect(fraction.saleYear).toBe(2046.5);expect(fraction.price===whole.price).toBe(false);}
});
test('region, age override and forecast-specific assumptions survive save and normalization',()=>{
 const property={...defaultProperty,mansionRegion:'東京23区内',mansionPurchaseAge:20};
 const settings={...defaultProjection,mansionExit:{...defaultMansionExit,demandElasticity:1,baseYear:2026}};
 const saved=normalizePortfolio(JSON.parse(JSON.stringify(normalizePortfolio(null,property,2026,settings))),defaultProperty,2026,settings);
 expect(saved.properties[0].facts.mansionRegion).toBe('東京23区内');expect(saved.properties[0].facts.mansionPurchaseAge).toBe(20);
 expect(normalizeProjection(settings).mansionExit).toEqual(settings.mansionExit);
 expect(normalizeProjection({...settings,salePriceRatio:350.1234}).salePriceRatio).toBe(350.1234);
 expect(validPropertyFacts({...saved.properties[0].facts,mansionRegion:'架空地域'})).toBe(false);
 expect(validMansionExitSettings({...defaultMansionExit,demandElasticity:Infinity})).toBe(false);
});
test('explicit application passes displayed gross price through existing sale-cost and loan pipeline',()=>{
 const result=simulateMansion(mansionModel,base);if(result.status!=='ok')throw Error('Missing fixture');
 const property={...defaultProperty,price:3000,years:35},price=Math.round(result.price),ratio=price/30000000*100;
 const settings={...defaultProjection,horizon:20,saleAfterMonths:240,saleCosts:50};
 const before=projectCashFlow(property,settings,defaultProfile,true).at(-1)!;
 const after=projectCashFlow(property,{...settings,salePriceRatio:ratio},defaultProfile,true).at(-1)!;
 expect(Math.round(after.saleIncome)).toBe(price);expect(after.saleExpenses).toBe(500000);expect(after.saleRepayment).toBe(before.saleRepayment);expect(after.saleTaxExpense>=0).toBe(true);
});
