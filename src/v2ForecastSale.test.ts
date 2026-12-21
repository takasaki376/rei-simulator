import {test,expect} from 'bun:test';
import {forecastSaleMonth,forecastSaleMonths} from './v2ForecastSale';
test('forecast sale uses inclusive months from the simulation start and preserves unregistered',()=>{
 expect(forecastSaleMonth({startYear:2026,saleAfterMonths:81})).toBe('2032-09');
 expect(forecastSaleMonths('2032-09',2026)).toBe(81);
 expect(forecastSaleMonth({startYear:2026})).toBe('');
 expect(forecastSaleMonths('',2026)).toBe(undefined);
 expect(forecastSaleMonths('2032-13',2026)).toBe(undefined);
 expect(forecastSaleMonths('2025-12',2026)).toBe(0);
 expect(forecastSaleMonth({startYear:2026,saleAfterMonths:600})).toBe('2075-12');
});
