import {test,expect} from 'bun:test';
import {monthlyOwnerCosts,initialOwnerCosts} from './ownerContributions';
import {defaultProperty} from './calculator';

test('rent covers loan principal first and interest second before other monthly expenses',()=>{
 const a=monthlyOwnerCosts(60000,50000,30000,{management:10000,reserve:20000});
 expect(a.loanPrincipal).toBe(0);expect(a.loanInterest).toBe(20000);
 expect(a.management).toBe(10000);expect(a.reserve).toBe(20000);
 const b=monthlyOwnerCosts(30000,50000,30000,{management:10000});
 expect(b.loanPrincipal).toBe(20000);expect(b.loanInterest).toBe(30000);expect(b.management).toBe(10000);
});
test('remaining rent is allocated proportionally across operating costs and never creates negative owner costs',()=>{
 const a=monthlyOwnerCosts(95000,50000,30000,{management:10000,reserve:20000});
 expect(a.loanPrincipal).toBe(0);expect(a.loanInterest).toBe(0);
 expect(a.management).toBe(5000);expect(a.reserve).toBe(10000);
 expect(Object.values(monthlyOwnerCosts(1000000,50000,30000,{management:10000,reserve:20000})).reduce((sum,n)=>sum+n,0)).toBe(0);
});
test('custom initial owner payment is allocated without counting financed closing costs',()=>{
 const p={...defaultProperty,down:100,closing:50,acquisitionTax:25,financeClosing:true};
 const initial=initialOwnerCosts(p,2500000);
 expect(initial.initialDown).toBe(2000000);expect(initial.initialClosing).toBe(0);expect(initial.initialTax).toBe(500000);
 expect(initialOwnerCosts({...p,down:0,closing:0,acquisitionTax:0},123456).initialOther).toBe(123456);
});
