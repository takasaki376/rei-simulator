import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {indexCalendarYears} from './yearIndex';

export const monthlyExpenseItems=[
 {key:'vacancyLoss',label:'空室リスク（予測上の控除）',color:'#c7a46b'},
 {key:'loanPrincipal',label:'ローン元金返済',color:'#697eb2'},
 {key:'loanPrincipalSimulation',label:'ローン元金のシミュレーション増減・概算',color:'#b88657'},
 {key:'loanInterest',label:'ローン利息',color:'#ad96ce'},
 {key:'loanInterestSimulation',label:'ローン利息のシミュレーション増減・概算',color:'#b88657'},
 {key:'management',label:'管理費（管理組合）',color:'#8eab74'},
 {key:'managementIncreaseRisk',label:'管理費の上昇リスク（未確定）',color:'#b4c996'},
 {key:'managementEstimate',label:'管理費の未登録概算分',color:'#b88657'},
 {key:'reserve',label:'修繕積立金（管理組合）',color:'#d4a34c'},
 {key:'reserveIncreaseRisk',label:'修繕積立金の上昇リスク（未確定）',color:'#e3c27e'},
 {key:'reserveEstimate',label:'修繕積立金の未登録概算分',color:'#b88657'},
 {key:'agency',label:'管理委託費',color:'#90b9b8'},
 {key:'agencySimulation',label:'管理委託費のシミュレーション増減・概算',color:'#b88657'},
 {key:'accountant',label:'税理士費用',color:'#a792ba'},
 {key:'accountantSimulation',label:'税理士費用のシミュレーション増減・概算',color:'#b88657'},
 {key:'tax',label:'固定資産税等（年４回）',color:'#ba8d72'},
 {key:'taxSimulation',label:'固定資産税等のシミュレーション増減・概算',color:'#b88657'},
 {key:'insurance',label:'火災・地震保険',color:'#c5bd8b'},
 {key:'insuranceSimulation',label:'火災・地震保険のシミュレーション増減・概算',color:'#b88657'},
 {key:'maintenanceSaving',label:'内部メンテ積立（BSへ振替）',color:'#be8e54'},
 {key:'repairShortfall',label:'メンテ不足分（追加支払）',color:'#bd7560'},
 {key:'repairReleased',label:'売却時の積立残高戻し',color:'#7aab9e'},
 {key:'repair',label:'メンテ実費（PL・参考、CFへ再控除しない）',color:'#be8e54'},
 {key:'warranty',label:'設備故障の保証料',color:'#5c93ad'},
 {key:'warrantySimulation',label:'設備保証料のシミュレーション増減・概算',color:'#b88657'},
 {key:'other',label:'その他',color:'#a1a9b0'},
 {key:'otherSimulation',label:'その他費用のシミュレーション増減・概算',color:'#b88657'},
 {key:'saleIncomeTax',label:'譲渡所得税（所得税等）',color:'#bd665b'},
 {key:'saleResidentTax',label:'譲渡所得税（住民税）',color:'#955b7c'},
 {key:'incomeTax',label:'本業の所得税等の納付・還付増減',color:'#cc7a73'},
 {key:'residentTax',label:'本業の住民税の支払増減',color:'#ba7395'},
] as const;
export type MonthlyExpenseKey=typeof monthlyExpenseItems[number]['key'];
export function monthlyBreakdown(property:Property,rows:AnnualProjectionRow[]){
 const byYear=indexCalendarYears(rows);
 return rows.flatMap((row,index)=>{

  const previous=byYear.get(row.calendarYear-1);
  const older=byYear.get(row.calendarYear-2);
  return row.months.map(m=>{
   const owned=m.owned;
   const income=m.grossRent+m.renewalIncome;
   const costs=m.operatingCosts;
   const insurance=costs.insurance;
   const expenses:Record<MonthlyExpenseKey,number>={
    vacancyLoss:m.vacancyLoss,maintenanceSaving:m.repairFund.contribution,repairShortfall:m.repairFund.shortfall,repairReleased:-m.repairFund.released,
    loanPrincipal:m.money.principalBase,loanInterest:m.money.interestBase,loanPrincipalSimulation:m.money.principalChange,loanInterestSimulation:m.money.interestChange,
    management:m.money.costsBase.management,reserve:m.money.costsBase.reserve,managementIncreaseRisk:m.managementIncreaseRisk,reserveIncreaseRisk:m.reserveIncreaseRisk,managementEstimate:m.money.costsChange.management-m.managementIncreaseRisk,reserveEstimate:m.money.costsChange.reserve-m.reserveIncreaseRisk,
    agency:m.money.costsBase.agency,accountant:m.money.costsBase.accountant,tax:m.money.costsBase.tax,insurance:m.money.costsBase.insurance,other:m.money.costsBase.other,warranty:m.money.costsBase.warranty,repair:costs.repair,
    agencySimulation:m.money.costsChange.agency,accountantSimulation:m.money.costsChange.accountant,taxSimulation:m.money.costsChange.tax,insuranceSimulation:m.money.costsChange.insurance,otherSimulation:m.money.costsChange.other,warrantySimulation:m.money.costsChange.warranty,
    saleIncomeTax:m.month===3&&row.soldScenario?(previous?.saleIncomeTax??0):0,
    saleResidentTax:!row.soldScenario?0:m.month===1?(older?.saleResidentTax??0)/4:[6,8,10].includes(m.month)?(previous?.saleResidentTax??0)/4:0,
    incomeTax:m.month===3?(previous?.incomeTaxIncrease??0):0,
    residentTax:m.month===1?(older?.residentTaxIncrease??0)/4:[6,8,10].includes(m.month)?(previous?.residentTaxIncrease??0)/4:0,
   };
   const totalExpenses=Object.values(expenses).reduce((sum,v)=>sum+v,0)-expenses.repair;
   return {money:m.money.totals,registeredRent:m.money.rentBase,rentSimulation:m.money.rentChange,renewalRegistered:m.money.renewalBase,renewalSimulation:m.money.renewalChange,year:row.calendarYear,month:m.month,elapsedMonths:m.elapsedMonths,owned,income,grossRent:m.grossRent,vacancyLoss:m.vacancyLoss,renewalIncome:m.renewalIncome,expenses,totalExpenses,cashFlow:income-totalExpenses,
    repairShortfall:m.repairFund.shortfall,repairReleased:m.repairFund.released,repairFundUsed:m.repairFund.fundUsed,repairContribution:m.repairFund.contribution,repairPayment:m.repairFund.paid,repairFundBalance:m.repairFund.balance};
  });
 });
}
