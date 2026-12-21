import {monthlyExpenseItems,type monthlyBreakdown} from './monthlyBreakdown';

// The ledger already charges reserve contributions and shortages once.
export const monthlyChartExpenseItems=monthlyExpenseItems.filter(item=>item.key!=='repair');
export function monthlyChartBudget(monthly:ReturnType<typeof monthlyBreakdown>){return monthly.map(m=>({...m,expenses:{...m.expenses}}));}
// Holding-only view excludes acquisition/sale and personal-tax reference rows.
export function monthlyHoldingBudget(b:ReturnType<typeof monthlyChartBudget>[number]){
 const debt=b.expenses.loanPrincipal+b.expenses.loanInterest+b.expenses.loanPrincipalSimulation+b.expenses.loanInterestSimulation,reserve=b.expenses.maintenanceSaving;
 const operating=monthlyChartExpenseItems.filter(item=>!['loanPrincipal','loanInterest','loanPrincipalSimulation','loanInterestSimulation','maintenanceSaving','incomeTax','residentTax','saleIncomeTax','saleResidentTax','vacancyLoss','repairShortfall','repairReleased'].includes(item.key)).reduce((sum,item)=>sum+b.expenses[item.key],0);
 return {debt,reserve,operating,vacancyLoss:b.expenses.vacancyLoss,cf:b.income-b.expenses.vacancyLoss-operating-debt-reserve-b.repairShortfall+b.repairReleased};
}
