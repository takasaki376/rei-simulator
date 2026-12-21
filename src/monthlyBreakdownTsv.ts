import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {classifiedCashTsv} from './classifiedCashFlows';
// Every month, independent of the current view, from the common classified ledger.
export function monthlyBreakdownTsv(property:Property,rows:AnnualProjectionRow[],includeTaxes=false){return classifiedCashTsv(property,rows,includeTaxes);}
