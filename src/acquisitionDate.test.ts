import {test,expect} from 'bun:test';
import {acquisitionDate,acquisitionDateValue,acquisitionDateText,parseAcquisitionDate,validCalendarDate} from './acquisitionDate';
import {defaultProperty} from './calculator';
import {normalizePortfolio,validPropertyFacts} from './portfolio';
import {depreciationForYear} from './building';
import {defaultProfile,defaultProjection} from './calculator';
import {calculatePropertyReport} from './reportData';
import {renderPropertyReport} from './reportHtml';
test('year-only acquisition data means January 1 and old month-only precision means day 1',()=>{
 expect(acquisitionDate({acquisitionYear:2027},2030)).toEqual({year:2027,month:1,day:1});expect(acquisitionDateValue({acquisitionYear:2027})).toBe('2027-01-01');expect(acquisitionDateText({},2029)).toBe('2029年1月1日');expect(acquisitionDate({acquisitionYear:2027,acquisitionMonth:6})).toEqual({year:2027,month:6,day:1});
});
test('acquisition dates validate leap years, century years and bounds',()=>{
 expect(parseAcquisitionDate('2028-02-29')).toEqual({acquisitionYear:2028,acquisitionMonth:2,acquisitionDay:29});expect(parseAcquisitionDate('2027-02-29')).toBe(null);expect(validCalendarDate(2100,2,29)).toBe(false);expect(validCalendarDate(2000,2,29)).toBe(true);expect(parseAcquisitionDate('0999-01-01')).toBe(null);expect(parseAcquisitionDate('9999-12-31')!==null).toBe(true);expect(parseAcquisitionDate('')).toEqual({});
});
test('full acquisition dates roundtrip and legacy year-only calculations are unchanged',()=>{
 const p=normalizePortfolio(null);p.properties[0].facts={...p.properties[0].facts,acquisitionYear:2028,acquisitionMonth:2,acquisitionDay:29};
 expect(normalizePortfolio(JSON.parse(JSON.stringify(p))).properties[0].facts.acquisitionDay).toBe(29);expect(validPropertyFacts({...p.properties[0].facts,acquisitionDay:30})).toBe(false);
 const old={...defaultProperty,structure:'wood' as const,constructionYear:2020,constructionMonth:5,acquisitionYear:2027};expect(depreciationForYear(old,2027,2027)).toEqual(depreciationForYear({...old,acquisitionMonth:1,acquisitionDay:1},2027,2027));expect(depreciationForYear({...old,acquisitionMonth:6,acquisitionDay:15},2027,2027).age).toBeCloseTo(7+1/12);
});
test('PDF input conditions use the same full acquisition date',()=>{
 const p=normalizePortfolio(null);p.properties[0].facts={...p.properties[0].facts,acquisitionYear:2028,acquisitionMonth:2,acquisitionDay:29};
 const report=calculatePropertyReport({portfolio:p,profile:defaultProfile,projection:defaultProjection},p.selectedId),html=renderPropertyReport(report,{scope:'selected',annualDetails:false,monthlyDetails:false},'2026/12/02');expect(html.includes('取得・賃貸開始日')).toBe(true);expect(html.includes('2028年2月29日')).toBe(true);
});
