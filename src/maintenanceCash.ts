export function maintenanceCash(fund:{contribution:number;shortfall:number;released:number}){
 return -fund.contribution-fund.shortfall+fund.released;
}
