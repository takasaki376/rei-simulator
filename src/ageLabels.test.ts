import {test,expect} from 'bun:test';
import {normalizeBirthYear,latestBirthYear,ageAtYear,yearAgeDetails} from './ageLabels';
import {normalizeProfile,defaultProfile,defaultProperty,calculate} from './calculator';
test('optional birth year persists through profile normalization without changing taxes',()=>{
 const profile=normalizeProfile({...defaultProfile,birthYear:1980});
 const saved=normalizeProfile(JSON.parse(JSON.stringify(profile)));
 expect(saved.birthYear).toBe(1980);
 expect(calculate(defaultProperty,profile)).toEqual(calculate(defaultProperty,normalizeProfile(defaultProfile)));
 expect(normalizeProfile({...defaultProfile,birthYear:latestBirthYear+1}).birthYear).toBe(undefined);
 expect(normalizeProfile(defaultProfile).birthYear).toBe(undefined);
});
test('birth year input rejects fractional, invalid and future years without resetting income fields',()=>{
 for(const value of [1899,1980.5,NaN,Infinity,latestBirthYear+1])expect(normalizeBirthYear(value)).toBe(undefined);
 const p=normalizeProfile({...defaultProfile,salary:1234,birthYear:9999});
 expect(p.salary).toBe(1234);expect(p.birthYear).toBe(undefined);
 expect(ageAtYear(1980,2051)).toBe(71);expect(ageAtYear(2000,1999)).toBe(undefined);
});
test('year labels combine completed building years with optional year-end personal age',()=>{
 const building={constructionYear:2000,constructionMonth:6};
 expect(yearAgeDetails(building,2026,1980)).toBe('築26年・46歳');
 expect(yearAgeDetails(building,2026,undefined)).toBe('築26年');
 expect(yearAgeDetails(building,2026,1980,1)).toBe('築25年・46歳');
 expect(yearAgeDetails({},2026,1980)).toBe('築年数未判定・46歳');
 expect(yearAgeDetails({constructionYear:2030},2026,1980)).toBe('築0年・46歳');
});
