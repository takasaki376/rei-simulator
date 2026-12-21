import {describe,test,expect} from 'bun:test';
import {payment,repayLoanMonth} from './loan';
import {reviewBaseRate} from './rateSchedule';
import {indexCalendarYears} from './yearIndex';

describe('shared projection boundaries',()=>{
 test('zero interest and final settlement preserve the repayment boundary',()=>{
  expect(payment(1200,0,1)).toBe(100);
  expect(repayLoanMonth(100,99,0,12,11,false)).toEqual({balance:0,repayment:99,paid:100,interest:0});
 });
 test('the caller controls repayment recalculation',()=>{
  expect(repayLoanMonth(1200,50,0,12,0,false).paid).toBe(50);
  expect(repayLoanMonth(1200,50,0,12,0,true).paid).toBe(100);
 });
 test('first month is not a review and the sixth month offset is',()=>{
  const periods=[{startYear:2026,endYear:null,intervalMonths:6,step:.25}];
  expect(reviewBaseRate(1,periods,2026,0,0)).toEqual({review:false,baseRate:1});
  expect(reviewBaseRate(1,periods,2026,6,6)).toEqual({review:true,baseRate:1.25});
 });
 test('outside the schedule the last rate persists, and reviews clamp at zero',()=>{
  const periods=[{startYear:2026,endYear:2026,intervalMonths:6,step:-2}];
  expect(reviewBaseRate(1,periods,2026,6,6).baseRate).toBe(0);
  expect(reviewBaseRate(1,periods,2027,0,12)).toEqual({review:false,baseRate:1});
 });
 test('year lookup keeps the first occurrence like Array.find',()=>{
  const first={calendarYear:2026,value:1};
  const rows=[first,{calendarYear:2026,value:2}];
  expect(indexCalendarYears(rows).get(2026)).toBe(first);
  expect(indexCalendarYears(rows).get(2025)).toBe(undefined);
 });
});
