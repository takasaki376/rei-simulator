import {test,expect} from 'bun:test';
import {defaultProjection} from './calculator';
import {registeredPurchaseSaleDate} from './purchasePlan';
test('購入月を含む売却月を画面と購入計画計算で共用する',()=>{const choice={propertyId:'p',year:2027,month:6,initialCash:null};expect(registeredPurchaseSaleDate({...defaultProjection,horizon:10},choice)).toEqual({year:2037,month:5});expect(registeredPurchaseSaleDate({...defaultProjection,horizon:10,saleAfterMonths:1},choice)).toEqual({year:2027,month:6});expect(registeredPurchaseSaleDate({...defaultProjection,horizon:10,saleAfterMonths:7},choice)).toEqual({year:2027,month:12});});
