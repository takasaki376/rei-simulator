import {classifiedPlAmounts} from './classifiedPl';
import {withMoneyKind,moneyKinds} from './moneyClassification';
import {displayedOperatingCosts} from './operatingCash';
import type {MultiInvestment} from './multiInvestment';

const costNames:Record<string,string>={management:'管理費（管理組合）',managementIncreaseRisk:'管理費の上昇リスク（未確定）',reserve:'修繕積立金（管理組合）',reserveIncreaseRisk:'修繕積立金の上昇リスク（未確定）',agency:'管理委託費',accountant:'税理士費用',tax:'固定資産税等',insurance:'火災・地震保険',repair:'メンテ費（実費）',warranty:'設備故障の保証料',other:'その他の運営費'};
export function multiInvestmentDetailsTsv(result:MultiInvestment){
 const lines:string[][]=[['年月','物件名','区分','項目','明細金額','小計','合計','最終損益・累計']];
 const clean=(s:string)=>s.replace(/[\t\r\n]+/g,' ');
 const round=(n:number)=>Math.round(n)||0;
 const cumulative=new Map<string,number>();
 for(const year of result.rows){
  const date=`${year.calendarYear}/12`;
  const add=(name:string,label:string,value:number,column:3|4|5|6)=>{const separator=label.indexOf('：');const category=separator<0?'':label.slice(0,separator),item=separator<0?label:label.slice(separator+1);const cells=[date,clean(name),clean(category),clean(item),'','','',''];cells[column+1]=String(round(value));lines.push(cells);return round(value);};
  const total=(name:string,label:string,value:number,children:number,childColumn:3|4|5)=>{
   const adjustment=round(value)-children;
   if(adjustment)add(name,`${label}：端数調整`,adjustment,childColumn);
   return add(name,label,value,(childColumn+1) as 4|5|6);
  };
  let annualCash=0;
  for(const p of year.parts){
   let assets=0;
   for(const [label,value] of [['物件価値',p.propertyValue],['預金（メンテ積立振替後）',p.deposits],['メンテ積立金',p.repairBalance]] as const)assets+=add(p.name,`BS：${label}`,value,3);
   const assetsTotal=total(p.name,'BS：資産合計',p.assets,assets,3);
   const debt=add(p.name,'BS：ローン残債（控除）',-p.balance,4);
   total(p.name,'BS：純資産',p.assets-p.balance,assetsTotal+debt,4);

   const parts=classifiedPlAmounts(p.property,year.calendarYear,p.plCosts,p.interest,p.moneyLines);
   let plCosts=0;for(const l of parts.operating)plCosts+=add(p.name,'PL：'+moneyKinds[l.kind]+'／'+l.label,l.value,3);
   const operating=Object.values(p.plCosts).reduce((n,v)=>n+v,0);let expense=total(p.name,'PL：運営費の必要経費（小計）',-operating,plCosts,3);
   for(const l of parts.interests)expense+=add(p.name,'PL：'+moneyKinds[l.kind]+'／'+l.label,l.value,4);
   expense+=add(p.name,'PL：減価償却費（非現金・参考）',-p.depreciation,4)+add(p.name,'PL：不動産取得税',-p.acquisitionTaxExpense,4);
   const expenseTotal=total(p.name,'PL：必要経費合計',-operating-p.interest-p.depreciation-p.acquisitionTaxExpense,expense,4);
   let income=0;for(const l of parts.incomes)income+=add(p.name,'PL：'+moneyKinds[l.kind]+'／'+l.label,l.value,5);
   total(p.name,'PL：不動産所得（青色申告特別控除前）',p.propertyIncome,income+expenseTotal,5);

   for(const key of Object.keys(moneyKinds) as (keyof typeof moneyKinds)[])add(p.name,`CF：${moneyKinds[key]}の小計`,p.money[key],6);
   let cash=0;for(const line of p.moneyLines)cash+=add(p.name,'CF：'+moneyKinds[line.kind]+'／'+line.label,line.value,3);
   annualCash+=total(p.name,'CF：年間収支（初期自己負担・売却・譲渡所得税を含む）',p.investmentCashFlow-p.initialPayment,cash,3);
   const running=(cumulative.get(p.id)??0)+p.investmentCashFlow-p.initialPayment;cumulative.set(p.id,running);
   add(p.name,'CF：物件別の累計収支',running,6);
   add(p.name,'資金振替・参考：メンテ実費（積立・不足分から支払）',-p.repairPaid,3);add(p.name,'資金振替・参考：積立からの支払い',-p.repairFundUsed,3);
   add(p.name,'資金振替・参考：オーナーの繰上返済資金（CFへ再加算しない）',p.ownerPrepayment,3);
   add(p.name,'資金振替・参考：他物件からの充当（収入に含めない）',p.transferIn,3);
   add(p.name,'資金振替・参考：他物件への充当（費用に含めない）',-p.transferOut,3);
  }
  total('全物件合計','CF：全物件の年間収支',year.cashFlow,annualCash,4);
  add('全物件合計','CF：全物件の累計収支',year.cumulative,6);
  const annual=add('全物件合計','本業の税効果：年間収支（不動産投資のみ）',year.cashFlow,3);
  const incomeTax=add('全物件合計','本業の税効果：所得税等の支払増減（増加−／軽減＋）',-year.incomeTax,3);
  const residentTax=add('全物件合計','本業の税効果：住民税の支払増減（増加−／軽減＋）',-year.residentTax,3);
  total('全物件合計','本業の税効果：税効果込み年間収支',year.cashFlowWithTax,annual+incomeTax+residentTax,3);
 }
 return withMoneyKind(lines.map(line=>line.join('\t')).join('\n'),4);
}
