import {emptyOwnerCosts,initialOwnerCosts,addOwnerCosts} from './ownerContributions';
import type {MultiInvestment} from './multiInvestment';

// Add each month's holding deficit, never annual-net it against profitable months
// or another property's income. Loan payments and running expenses are already
// included in that deficit; prepayments are separate to avoid counting twice.
export function investmentOutlay(rows:MultiInvestment['rows']){
 let owner=0,transfers=0;const breakdown=emptyOwnerCosts();
 return rows.map(row=>{
  owner+=row.parts.reduce((sum,p)=>sum+p.initialPayment+p.ownerOperatingContribution+p.ownerPrepayment,0);
  for(const part of row.parts){addOwnerCosts(breakdown,part.ownerCostBreakdown);addOwnerCosts(breakdown,initialOwnerCosts(part.property,part.initialPayment));breakdown.prepayment+=part.ownerPrepayment;}
  transfers+=row.transferIn;
  return {calendarYear:row.calendarYear,owner,withTransfers:owner+transfers,balance:row.balance,ownerBreakdown:{...breakdown}};
 });
}
