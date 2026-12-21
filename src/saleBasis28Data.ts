import {calculateV2PropertyResults} from './v2PropertyResults';
import {holdingTotals} from './holdingTotals';
import {originalYieldReference} from './grossYield';
export function saleBasis28Data(r:NonNullable<ReturnType<typeof calculateV2PropertyResults>['result']>){
 const {sale:s,property:p,metrics:{roi,ccr}}=r,months=r.holding.flatMap(y=>y.months).filter(m=>m.elapsedMonths<=s.elapsedMonths),sum=(key:'loanPrincipal')=>months.reduce((v,m)=>v+m[key],0),cost=(key:keyof typeof s.operatingCosts)=>months.reduce((v,m)=>v+m.operatingCosts[key],0),holding=s.cumulative+s.repairFund.balance+r.initial-s.propertyTaxOutstanding;
 const values:Record<string,number|null>={
 '売却代金（想定売却価格）':s.salePrice,'売却諸費用':s.saleCosts,'残債返済（売却時の一括精算）':s.balance,'譲渡所得税の合計':s.transferTax.total,'所得税':s.transferTax.incomeTax,'復興特別所得税':s.transferTax.reconstructionTax,'住民税':s.transferTax.residentTax,'譲渡所得税控除後の売却手取り':s.saleNetAfterTransferTax,
 '累計家賃・更新料収入（満額）':holdingTotals(r.holding,s.elapsedMonths).grossRent+holdingTotals(r.holding,s.elapsedMonths).renewalIncome,'累計空室リスク（予測上の控除）':-holdingTotals(r.holding,s.elapsedMonths).vacancyLoss,'累計運営費（実支払）':roi.costs.operating-s.propertyTaxOutstanding,'累計ローン利息':roi.costs.interest,'累計ローン元金返済':sum('loanPrincipal'),'売却時点で未払の固定資産税':s.propertyTaxOutstanding,'保有中の累計収支（未払税控除後）':holding,
 '管理費（管理組合）':cost('management'),'修繕積立金（管理組合）':cost('reserve'),'管理委託費':cost('agency'),'税理士費用':cost('accountant'),'固定資産税等（支払済み）':cost('tax'),'火災・地震保険（実支払累計）':cost('insurance'),'メンテ費（実費）':cost('repair'),'設備故障の保証料':cost('warranty'),'その他の運営費':cost('other'),'運営費の実支払累計':roi.costs.operating-s.propertyTaxOutstanding,
 '頭金':p.down*10000,'購入諸費用（自己負担分）':p.financeClosing?0:p.closing*10000,'不動産取得税':roi.costs.acquisitionTax,'初期自己負担の合計':r.initial,'初期自己負担':r.initial,'保有中の累計収支':holding,'総損益（本業の税効果を除く）':roi.profit,'分子：総損益':roi.profit,'分母：投資総額':roi.investment,'物件購入価格（土地・建物）':roi.costs.purchase,'購入諸費用':roi.costs.closing,'運営費（未払固定資産税を含む）':roi.costs.operating,'売却月までのローン利息':roi.costs.interest,'譲渡所得税（後年納付を含む）':roi.costs.transferTax,
 '分子：選択した売却月の月次収支':ccr.monthlyCashFlow,'分母：自己投資額の合計':ccr.investment,'家賃収入':s.grossRent+s.renewalIncome,'空室リスク（予測上の控除）':-s.vacancyLoss,'運営費':s.operatingPayment,'通常のローン返済（元金・利息）':s.loanPrincipal+s.loanInterest,'月次収支':ccr.monthlyCashFlow,'当初の自己負担':ccr.initial,'保有中の追加持ち出し':ccr.holdingContribution,'売却精算・未払固定資産税の追加持ち出し':ccr.saleContribution,'自己投資額の合計':ccr.investment,
 breakEven:s.breakEvenSalePriceAfterTransferTax,yieldReference:originalYieldReference(p.price*10000,p.rent,r.holding.find(y=>y.calendarYear===s.calendarYear)?.rent??0).price,
 };
 return {values,holding,roi,ccr};
}
