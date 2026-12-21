import type {Property} from './calculator';
import {annualStatements,type AnnualProjectionRow} from './annualStatements';
import type {OperatingCosts} from './operatingCash';
import {confirmedOperatingCosts,type MoneyKind} from './moneyClassification';
import {classifiedCostLabels,type ClassifiedAmount} from './classifiedCashFlows';
export function classifiedPlAmounts(p:Property,year:number,costs:OperatingCosts,interest:number,cashLines:ClassifiedAmount[]){
 const fixed=(label:string)=>cashLines.filter(l=>l.kind==='confirmed'&&l.label===label).reduce((n,l)=>n+l.value,0),known=confirmedOperatingCosts(p,costs,year,1);
 const incomes=cashLines.filter(l=>/^(家賃収入|家賃の予測|更新料収入|更新料の予測|空室リスク)/.test(l.label));
 const operating:ClassifiedAmount[]=[];
 for(const key of Object.keys(costs) as (keyof OperatingCosts)[]){const label=classifiedCostLabels[key]??'メンテ実費（予定）';let base=key==='insurance'||key==='warranty'?known[key]:key==='repair'?0:-fixed(label);if(key==='reserve'&&!p.reserveDeductible)base=0;operating.push({kind:'confirmed',label,value:-base},{kind:'simulation',label:label+'のシミュレーション分（概算・増減）',value:-(costs[key]-base)});}
 const base=-fixed('ローン利息（登録金利基準）');return {incomes,operating,interests:[{kind:'confirmed' as const,label:'ローン利息（登録金利基準）',value:-base},{kind:'simulation' as const,label:'金利予測による利息の増減',value:-(interest-base)}]};
}
// PL uses its own period allocation, not cash-premium timing. Only the split is
// derived here; the existing PL total/depreciation/tax rules remain authoritative.
export function classifiedPlLines(p:Property,row:AnnualProjectionRow):ClassifiedAmount[]{const s=annualStatements(p,row),lines:ClassifiedAmount[]=[];
 const add=(kind:MoneyKind,label:string,value:number)=>lines.push({kind,label,value});
 const sum=(fn:(m:typeof row.months[number])=>number)=>row.months.reduce((n,m)=>n+fn(m),0);
 add('confirmed','家賃収入（登録家賃）',sum(m=>m.money.rentBase));add('simulation','家賃の予測増減',sum(m=>m.money.rentChange));add('confirmed','更新料収入（登録家賃基準）',sum(m=>m.money.renewalBase));add('simulation','更新料の予測増減',sum(m=>m.money.renewalChange));add('simulation','空室リスク（予測上の控除）',-s.vacancyLoss);
 const known=confirmedOperatingCosts(p,s.plCosts,row.calendarYear,1);
 for(const key of Object.keys(s.plCosts) as (keyof OperatingCosts)[]){if(key==='repair'){add('simulation','メンテ実費（予定）',-s.plCosts.repair);continue;}let base=key==='insurance'||key==='warranty'?known[key]:sum(m=>m.money.costsBase[key]);if(key==='reserve'&&!p.reserveDeductible)base=0;
 add('confirmed',classifiedCostLabels[key]??key,-base);add('simulation',(classifiedCostLabels[key]??key)+'のシミュレーション分（概算・増減）',-(s.plCosts[key]-base));}
 add('confirmed','ローン利息（登録金利基準）',-sum(m=>m.money.interestBase));add('simulation','金利予測による利息の増減',-sum(m=>m.money.interestChange));
 add('confirmed','不動産取得税',-s.acquisitionTaxExpense);
 return lines;
}
