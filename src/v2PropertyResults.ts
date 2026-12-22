import {monthlyMoneyEstimate,confirmedOperatingCosts} from './moneyClassification';
import type {SavedData} from './v2DataStore';
import {calculate,acquisitionTaxEstimates,initialCash,projectCashFlow,recoverySummary,ratePeriodErrors} from './calculator';
import {propertyForecasts,selectedForecast,selectedManagementCompany,withSharedFinance} from './portfolio';
import {holdingTotals,saleMetrics} from './holdingTotals';
import {repairPlan} from './repairPlan';
import {monthlyMoneyFlow} from './periodCosts';
import {standardProjection,standardProperty,type V2ResultForecast} from './v2ResultForecast';
const resultCache=new WeakMap<SavedData,Map<string,ReturnType<typeof computeV2PropertyResults>>>();
export function calculateV2PropertyResults(data:SavedData,invalid=false,forecast?:V2ResultForecast){const key=`${invalid}:${forecast??'saved'}`,cache:Map<string,ReturnType<typeof computeV2PropertyResults>>=resultCache.get(data)??new Map();if(cache.has(key))return cache.get(key)!;const value=computeV2PropertyResults(data,invalid,forecast);cache.set(key,value);resultCache.set(data,cache);return value;}
function computeV2PropertyResults(data:SavedData,invalid=false,forecast?:V2ResultForecast){
 try{
  if(invalid)throw Error('入力エラーがあります。条件を修正すると結果を再計算します。');
  const p=data.portfolio,entry=p.properties.find(e=>e.id===p.selectedId);
  if(!entry)throw Error('物件を選択してください。');
  if(!forecast&&(entry.selectedForecast as string)==='standard')throw Error('保存予測に標準は登録できません。V2の表示用シナリオを選択してください。');
  const key=forecast??selectedForecast(entry),base=propertyForecasts(p,key==='standard'?{...entry,forecasts:undefined}:entry,data.projection)[key==='standard'?'optimistic':key],settings=key==='standard'?standardProjection(base):base;
  const errors=ratePeriodErrors(settings);if(errors.length)throw Error(errors.join('／'));
  const shared=withSharedFinance(entry.facts,p.finance,selectedManagementCompany(p),settings.startYear??2026,p.repairTargets),property=key==='standard'?standardProperty(shared):shared;
  const current=calculate(property,data.profile,settings.startYear??2026);
  const holding=projectCashFlow(property,settings,data.profile),sold=projectCashFlow(property,settings,data.profile,true);
  const recovery=recoverySummary(holding,settings),sale=recovery.selected;
  if(!sale)throw Error('対象期間の計算結果がありません。');
  const totals=holdingTotals(holding,sale.elapsedMonths),metrics=saleMetrics(property,sale,totals);
  const repairs=repairPlan(property,settings.startYear??2026,settings.horizon,settings.saleAfterMonths);
  const flow=monthlyMoneyFlow(current.cf,current.costs.tax,current.costs.insurance,repairs.initialMonthly);
  const known=confirmedOperatingCosts(property,current.costs,settings.startYear??2026,1),estimated=Object.entries(current.costs).reduce((n,[k,v])=>n+(['tax','insurance','repair'].includes(k)?0:v-known[k as keyof typeof known]),0),money=monthlyMoneyEstimate(current.cf,current.vacancyLoss,current.costs.tax,current.costs.insurance,repairs.initialMonthly,estimated);
  const moneyRows:{label:string;confirmed:number|null;internal:number|null;simulation:number|null}[]=[
   {label:'家賃収入（満額）',confirmed:current.grossRent,internal:null,simulation:0},
   ...Object.entries(current.costs).filter(([k])=>k!=='repair').map(([k,v])=>({label:({management:'管理費（管理組合）',reserve:'修繕積立金（管理組合）',agency:'管理委託費',accountant:'税理士費用',tax:'固定資産税の資金確保',insurance:'保険の資金確保',warranty:'保証料',other:'その他費用'} as Record<string,string>)[k]??k,confirmed:['tax','insurance'].includes(k)?null:-known[k as keyof typeof known],internal:['tax','insurance'].includes(k)?-v:null,simulation:['tax','insurance'].includes(k)?null:-(v-known[k as keyof typeof known])})),
   {label:'ローン利息',confirmed:-(holding[0]?.months[0]?.loanInterest??0),internal:null,simulation:0},
   {label:'元金返済・その他の確定返済',confirmed:-(current.monthlyPayment-(holding[0]?.months[0]?.loanInterest??0)),internal:null,simulation:0},
   {label:'メンテ用の資金確保',confirmed:null,internal:-repairs.initialMonthly,simulation:null},
   {label:'空室リスク',confirmed:null,internal:null,simulation:-current.vacancyLoss}
  ];
  if(![current.effectiveRent,current.cf,sale.salePrice,sale.saleProfitAfterTransferTax,flow.available].every(Number.isFinite))throw Error('計算に必要な条件を確認してください。');
  return {result:{property,key,settings,current,holding,sold,sale,metrics,flow,money,moneyRows,initial:initialCash(property),taxes:acquisitionTaxEstimates(property,data.profile,settings.startYear??2026)},error:''};
 }catch(e){return {result:null,error:e instanceof Error?e.message:'計算できませんでした。'};}
}
