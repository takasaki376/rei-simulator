import type {Property} from './calculator';
import type {CompanyFinance} from './management';
import {depreciationForYear} from './building';

export function loanPeriod(property:Property,finance:CompanyFinance,referenceYear:number) {
 const auto=finance.yearsMode==='depreciation'||(finance.yearsMode===undefined&&finance.years>=35);
 const info=depreciationForYear(property,referenceYear,referenceYear);
 const remaining=info.available?info.yearsLeft:null;
 const years=auto?Math.max(1,Math.min(40,remaining??35)):Math.max(1,Math.min(40,finance.years));
 return {auto,years,remaining};
}
