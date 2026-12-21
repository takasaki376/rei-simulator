export type AcquisitionDateFields={acquisitionYear?:number;acquisitionMonth?:number;acquisitionDay?:number;purchaseTerms?:{date:string}};
export function validCalendarDate(year:number,month:number,day:number){
 const leap=year%4===0&&(year%100!==0||year%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
 return Number.isInteger(year)&&year>=1000&&year<=9999&&Number.isInteger(month)&&month>=1&&month<=12&&Number.isInteger(day)&&day>=1&&day<=days[month-1];
}
export function acquisitionDate(p:AcquisitionDateFields,startYear=2026){if(p.purchaseTerms){const [year,month,day]=p.purchaseTerms.date.split('-').map(Number);return {year,month,day};}return {year:p.acquisitionYear??startYear,month:p.acquisitionMonth??1,day:p.acquisitionDay??1};}
export function acquisitionDateText(p:AcquisitionDateFields,startYear=2026){const d=acquisitionDate(p,startYear);return `${d.year}年${d.month}月${d.day}日`;}
export function acquisitionDateValue(p:AcquisitionDateFields){if(p.purchaseTerms)return p.purchaseTerms.date;if(p.acquisitionYear===undefined)return '';const d=acquisitionDate(p);return `${d.year}-${String(d.month).padStart(2,'0')}-${String(d.day).padStart(2,'0')}`;}
export function parseAcquisitionDate(value:string):AcquisitionDateFields|null{
 if(value==='')return {};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const [year,month,day]=value.split('-').map(Number);return validCalendarDate(year,month,day)?{acquisitionYear:year,acquisitionMonth:month,acquisitionDay:day}:null;
}
