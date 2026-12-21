import type {ProjectionSettings} from './calculator';
export function forecastSaleMonth(s:Pick<ProjectionSettings,'startYear'|'saleAfterMonths'>){if(s.saleAfterMonths===undefined)return '';const absolute=(s.startYear??2026)*12+s.saleAfterMonths-1;return `${Math.floor(absolute/12)}-${String(absolute%12+1).padStart(2,'0')}`;}
export function forecastSaleMonths(value:string,startYear=2026){if(!/^\d{4}-\d{2}$/.test(value))return undefined;const [year,month]=value.split('-').map(Number);if(month<1||month>12)return undefined;return (year-startYear)*12+month;}
