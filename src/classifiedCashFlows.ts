import type {Property} from './calculator';
import type {AnnualProjectionRow} from './annualStatements';
import {cashFlowLedger} from './cashFlowLedger';
import {monthlyBreakdown} from './monthlyBreakdown';
import {moneyKinds,emptyMoney,addMoney,type MoneyKind,type MoneyTotals} from './moneyClassification';
export type ClassifiedCashLine={year:number;month:number;kind:MoneyKind;label:string;value:number};
export type ClassifiedAmount=Pick<ClassifiedCashLine,'kind'|'label'|'value'>;
export function mergeClassifiedLines(target:ClassifiedAmount[],lines:ClassifiedAmount[]){for(const line of lines){const found=target.find(v=>v.kind===line.kind&&v.label===line.label);if(found)found.value+=line.value;else target.push({...line});}return target;}
export const classifiedCostLabels:Record<string,string>={management:'管理費（管理組合）',reserve:'修繕積立金（管理組合）',agency:'管理委託費',accountant:'税理士費用',tax:'固定資産税等',insurance:'火災・地震保険',other:'その他の費用',warranty:'設備保証料'};
export function classifiedCashFlows(property:Property,rows:AnnualProjectionRow[]){const ledger=cashFlowLedger(property,rows);let i=0;return rows.flatMap(row=>row.months.map(m=>{
 const cash=ledger[i++],lines:ClassifiedCashLine[]=[];
 const add=(kind:MoneyKind,label:string,value:number)=>{lines.push({year:row.calendarYear,month:m.month,kind,label,value});};
 const v=m.money;
 add('confirmed','家賃収入（登録家賃）',v.rentBase);add('simulation','家賃の予測増減',v.rentChange);
 add('confirmed','更新料収入（登録家賃基準）',v.renewalBase);add('simulation','更新料の予測増減',v.renewalChange);add('simulation','空室リスク（予測上の控除）',-m.vacancyLoss);
 for(const [key,label] of Object.entries(classifiedCostLabels)){add('confirmed',label,-v.costsBase[key as keyof typeof v.costsBase]);add('simulation',`${label}のシミュレーション分（概算・増減）`,-v.costsChange[key as keyof typeof v.costsChange]);}
 add('confirmed','ローン元金（登録金利基準）',-v.principalBase);add('confirmed','ローン利息（登録金利基準）',-v.interestBase);
 add('simulation','金利予測による元金返済の増減',-v.principalChange);add('simulation','金利予測による利息の増減',-v.interestChange);
 add('internal','内部メンテ積立（BSへ振替）',-m.repairFund.contribution);add('internal','売却時の積立残高戻し',m.repairFund.released);add('simulation','メンテ不足分（予測による追加支払）',-m.repairFund.shortfall);
 add('confirmed','購入時の初期自己負担',-cash.acquisition);add('simulation','売却代金（想定）',cash.saleIncome);add('simulation','売却諸費用（想定）',-cash.saleExpenses);add('simulation','売却時の残債返済（想定）',-cash.saleRepayment);add('simulation','譲渡所得税の支払い（想定）',-cash.saleIncomeTax-cash.saleResidentTax);
 const totals=lines.reduce((n,l)=>{n[l.kind]+=l.value;return n;},emptyMoney());
 return {year:row.calendarYear,month:m.month,lines,totals,total:cash.total};
 }));}
export function classifiedYearTotals(property:Property,rows:AnnualProjectionRow[]){const result=new Map<number,MoneyTotals>();for(const m of classifiedCashFlows(property,rows)){const value=result.get(m.year)??emptyMoney();addMoney(value,m.totals);result.set(m.year,value);}return result;}
export function classifiedCashTsv(property:Property,rows:AnnualProjectionRow[],includeTaxes=false){const lines=[['年月','項目名','金額区分','明細金額','合計金額','収支']],reference=monthlyBreakdown(property,rows);let index=0;for(const original of classifiedCashFlows(property,rows)){
 const b=reference[index++],m={...original,lines:original.lines.map(l=>({...l})),totals:{...original.totals}};
 if(includeTaxes){for(const [label,value] of [['本業の所得税等の納付・還付増減',-b.expenses.incomeTax],['本業の住民税の支払増減',-b.expenses.residentTax]] as const){m.lines.push({year:m.year,month:m.month,kind:'simulation',label:label+'（参考）',value});m.totals.simulation+=value;m.total+=value;}}
 const date=`${m.year}/${String(m.month).padStart(2,'0')}`,rounded=emptyMoney();
 for(const l of m.lines){const amount=Math.round(l.value)||0;rounded[l.kind]+=amount;lines.push([date,l.label,moneyKinds[l.kind],String(amount),'','']);}
 for(const key of Object.keys(moneyKinds) as MoneyKind[]){const delta=Math.round(m.totals[key])-rounded[key];if(delta)lines.push([date,'端数調整（明細の円単位丸め差）',moneyKinds[key],String(delta),'','']);lines.push([date,`${moneyKinds[key]}の小計`,'集計・参考','',String(Math.round(m.totals[key])||0),'']);}
 const delta=Math.round(m.total)-Object.values(m.totals).reduce((n,v)=>n+Math.round(v),0);if(delta)lines.push([date,'端数調整（区分小計の円単位丸め差）','集計・参考','',String(delta),'']);
 lines.push([date,'この月の収支（メンテ積立後）（不動産投資のみ）','集計・参考','','',String(Math.round(m.total)||0)]);
 if(property.repairEvents?.length||Object.values(property.repairUnits??{}).some(n=>n>0)){lines.push([date,'メンテ積立金からの実際の支払い（参考・合計には含めない）','参考','', '',String(-Math.round(b.repairPayment)||0)],[date,'メンテ積立金残高（参考・合計には含めない）','参考','','',String(Math.round(b.repairFundBalance)||0)]);}
 }return lines.map(l=>l.join('\t')).join('\n');}
