export function loanRateWithAdjustment(baseRate:number,adjustment=0){
 return adjustment===0?baseRate:Math.round(Math.max(0,Math.min(20,baseRate+adjustment))*1e10)/1e10;
}
