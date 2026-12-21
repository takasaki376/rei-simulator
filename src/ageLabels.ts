import {buildingAgeAt} from './building';
import type {Property} from './calculator';

export const latestBirthYear=Number(new Intl.DateTimeFormat('en-US',{year:'numeric',timeZone:'Asia/Tokyo'}).format(new Date()));
export function normalizeBirthYear(value:unknown):number|undefined{
 return typeof value==='number'&&Number.isInteger(value)&&value>=1900&&value<=latestBirthYear?value:undefined;
}
export function ageAtYear(birthYear:unknown,calendarYear:number){
 const birth=normalizeBirthYear(birthYear);
 return birth===undefined||calendarYear<birth?undefined:calendarYear-birth;
}
export function yearAgeDetails(property:Pick<Property,'constructionYear'|'constructionMonth'>,calendarYear:number,birthYear?:number,month=12){
 const age=buildingAgeAt(property.constructionYear,calendarYear,property.constructionMonth,month);
 const building=age===undefined?'築年数未判定':`築${Math.floor(age)}年`;
 const personal=ageAtYear(birthYear,calendarYear);
 return `${building}${personal===undefined?'':`・${personal}歳`}`;
}
