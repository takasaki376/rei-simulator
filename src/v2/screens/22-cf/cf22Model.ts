import {annualCashFlows,type AnnualProjectionRow,type ResidentCollection} from '../../../annualStatements';
import type {Property} from '../../../calculator';
import {classifiedCashFlows,mergeClassifiedLines} from '../../../classifiedCashFlows';
import {moneyKinds} from '../../../moneyClassification';
import type {StatementCopyDetail} from '../../../propertyStatementTsv';
export type Cf22Line=StatementCopyDetail&{note:string;when:string;level?:'subtotal'|'total'};
// All amounts come from the shared annualCashFlows result; groups only
// rearrange them. Reference groups repeat values and must not be re-added.
export function cf22Model(property:Property,rows:AnnualProjectionRow[],row:AnnualProjectionRow,collection:ResidentCollection,includePersonalTax:boolean){
 const cash=annualCashFlows(property,rows,collection,includePersonalTax).find(v=>v.calendarYear===row.calendarYear)!;
 const y=row.calendarYear,when=`${y}年の入出金`;
 const line=(label:string,value:number,column:number,note:string,level?:Cf22Line['level'],lineWhen=when):Cf22Line=>({label,value,column,note,when:lineWhen,level});
 const operatingPayments=cash.operatingPayments-cash.managementIncreaseRisk-cash.reserveIncreaseRisk-cash.repairPaid-cash.insurancePayment-cash.propertyTaxPayment;
 const operating:Cf22Line[]=[
  line('家賃収入（満額）',cash.grossRent,2,'確定収入・支出'),
  line('更新料収入（オーナー受取分）',cash.renewalIncome,2,'確定収入・支出'),
  line('空室リスク（予測上の控除）',-cash.vacancyLoss,2,'シミュレーション増減（家賃満額とは分離）'),
  line('運営費支払（保険・固定資産税除く）',-operatingPayments,2,'確定収入・支出（実支払）'),
  line('管理費の上昇リスク（未確定）',-cash.managementIncreaseRisk,2,'シミュレーション増減'),
  line('修繕積立金の上昇リスク（未確定）',-cash.reserveIncreaseRisk,2,'シミュレーション増減'),
  line('火災・地震保険の支払',-cash.insurancePayment,2,'確定収入・支出（実支払年）'),
  line('固定資産税等の支払',-cash.propertyTaxPayment,2,'確定収入・支出（実支払年）'),
  line('内部メンテ積立（BSへ振替）',-cash.repairContribution,2,'内部積立（外部支払ではない）'),
  line('メンテ不足分（追加支払）',-cash.repairShortfall,2,'確定収入・支出（積立で不足した分のみ）'),
  line('売却時の積立残高戻し',cash.repairReleased,2,'内部積立の戻し'),
  line('ローン利息',-cash.interestPayment,2,'確定収入・支出'),
  line('所得税等の支払増減（＋軽減／−負担増）',-cash.incomeTaxPayment,2,includePersonalTax?'本業税効果を含む差額（前年所得分）':'譲渡所得税の支払（前年分）',undefined,`${y}年の支払（対象所得年 ${y-1}年）`),
  line('住民税の支払増減・前年分（＋軽減／−負担増）',-cash.previousResidentPayment,2,includePersonalTax?'本業税効果を含む差額':'譲渡所得税の住民税分',undefined,`${y}年の支払（対象所得年 ${y-1}年）`),
  line('住民税の支払増減・前々年分（＋軽減／−負担増）',-cash.olderResidentPayment,2,includePersonalTax?'本業税効果を含む差額':'譲渡所得税の住民税分',undefined,`${y}年の支払（対象所得年 ${y-2}年）`),
  line('住民税の支払増減・小計（＋軽減／−負担増）',-cash.residentTaxPayment,3,'前年分＋前々年分（再掲）','subtotal',`${y}年の支払`),
  line('営業キャッシュフロー',cash.operatingCash,3,'上記合計（小計の再掲を含めない）','total'),
 ];
 const financing:Cf22Line[]=[
  line('営業キャッシュフロー（再掲）',cash.operatingCash,3,'営業CFの再掲','subtotal'),
  line('ローン元金返済',-cash.principalPayment,3,'財務CF（利息は営業CFに含む）'),
  line('保有中キャッシュフロー',cash.holdingCashFlow,4,'営業CF − 元金返済','total'),
 ];
 const purchaseSale:Cf22Line[]=[
  line('保有中キャッシュフロー（再掲）',cash.holdingCashFlow,4,'保有中収支の再掲','subtotal'),
  line('購入時自己負担',-cash.acquisitionPayment,4,'購入初年の一時支出'),
  line('売却手取り（譲渡税支払前）',cash.saleNet,4,'売却代金 − 諸費用 − 残債返済'),
  line('年間純キャッシュフロー',cash.netCashFlow,5,'保有中CF − 購入時自己負担 ＋ 売却手取り','total'),
  line('累計キャッシュフロー（参考・重複加算しない）',cash.cumulative,5,'開始年からの累計','total'),
 ];
 const unpaid:Cf22Line[]=[
  line('翌年の所得税等の支払見込み',-cash.nextIncomeTaxPayment,2,'参考：今年のCFには含めない',undefined,`${y+1}年の支払見込み（対象所得年 ${y}年）`),
  line('翌年の住民税の支払見込み',-cash.nextResidentTaxPayment,2,'参考：今年のCFには含めない',undefined,`${y+1}年の支払見込み`),
  line('翌々年の住民税の支払見込み',-cash.laterResidentTaxPayment,2,'参考：今年のCFには含めない',undefined,`${y+2}年の支払見込み（対象所得年 ${y}年）`),
  line('未払固定資産税',-cash.nextPropertyTaxPayment,2,'参考：年末時点の未払分',undefined,`${y}年末時点`),
 ];
 const reserve:Cf22Line[]=[
  line('内部メンテ積立（年額）',cash.repairContribution,2,'内部振替（参考・再掲）'),
  line('メンテ実費',-cash.repairPaid,2,'参考：実費全額'),
  line('うち積立からの支払い',cash.repairFundUsed,2,'参考：CFへ再控除しない'),
  line('メンテ不足分（追加支払）',-cash.repairShortfall,2,'営業CFに含む追加支払（再掲）'),
  line('売却時の積立残高戻し',cash.repairReleased,2,'営業CFに含む戻し（再掲）'),
  line('内部積立残高（年末）',row.repairFund.balance,2,'参考残高（預金とは別）',undefined,`${y}年末`),
 ];
 // Preserve the pre-alignment connected CF's Excel copy contract.
 const lines=mergeClassifiedLines([],classifiedCashFlows(property,rows).filter(m=>m.year===y).flatMap(m=>m.lines));
 const copyDetails:StatementCopyDetail[]=lines.map(l=>({label:moneyKinds[l.kind]+'／'+l.label,value:l.value,column:2}));
 const base=annualCashFlows(property,rows).find(v=>v.calendarYear===y)!;
 if(cash.netCashFlow!==base.netCashFlow)copyDetails.push({label:'シミュレーション増減／税額・徴収方式の参考差',value:cash.netCashFlow-base.netCashFlow,column:2});
 copyDetails.push({label:'年間純CF（３区分の合計）',value:cash.netCashFlow,column:4},{label:'累計CF',value:cash.cumulative,column:5});
 return {cash,operating,financing,purchaseSale,unpaid,reserve,copyDetails};
}
