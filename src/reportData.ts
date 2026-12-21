import {calculate,projectCashFlow,recoverySummary,ratePeriodErrors,initialCash,normalizeProfile,type Profile,type ProjectionSettings} from './calculator';
import {propertyForecasts,selectedForecast,selectedManagementCompany,withSharedFinance,type Portfolio} from './portfolio';
import {forecastKeys,forecastLabels,type ForecastKey} from './forecasts';
import {annualCashFlows,annualStatements,annualPersonalTaxChanges} from './annualStatements';
import {holdingTotals,saleMetrics} from './holdingTotals';
import {monthlyBreakdown} from './monthlyBreakdown';
import {loanSaleTable} from './loanSaleTable';
import {nisaComparison} from './nisaComparison';
import {assessProperty} from './propertyAssessment';
import {rentAtYield,yieldPriceRows,type YieldPreview} from './grossYield';

export type ReportOptions={scope:'selected'|'all';annualDetails:boolean;monthlyDetails:boolean;summary?:boolean;conditions?:boolean;chartsAndAnnual?:boolean};
export type ReportInput={portfolio:Portfolio;profile:Profile;projection:ProjectionSettings;previews?:Record<string,YieldPreview>};
export function reportPropertyIds(input:ReportInput,options:ReportOptions){
 return options.scope==='all'?input.portfolio.properties.map(p=>p.id):[input.portfolio.selectedId];
}
export function validateReport(input:ReportInput,options:ReportOptions){
 for(const id of reportPropertyIds(input,options)){
  const entry=input.portfolio.properties.find(p=>p.id===id);
  if(!entry)throw new Error('出力する物件が見つかりません。');
  const forecasts=propertyForecasts(input.portfolio,entry,input.projection);
  for(const key of forecastKeys){const errors=ratePeriodErrors(forecasts[key]);
  if(errors.length)throw new Error(`${entry.facts.name||'名称未設定'}・${forecastLabels[key]}：${errors.join(' ')} ③で条件を修正してください。`);}
 }
}
// Always calculate from an immutable export snapshot, never from a rendered tab.
export function calculatePropertyReport(input:ReportInput,id:string,forecast?:ForecastKey){
 const entry=input.portfolio.properties.find(p=>p.id===id);
 if(!entry)throw new Error('出力する物件が見つかりません。');
 const forecastKey=forecast??selectedForecast(entry);
 const settings=propertyForecasts(input.portfolio,entry,input.projection)[forecastKey];
 const errors=ratePeriodErrors(settings);if(errors.length)throw new Error(errors.join(' '));
 const company=selectedManagementCompany(input.portfolio,id);
 const property=withSharedFinance(entry.facts,input.portfolio.finance,company,settings.startYear??2026,input.portfolio.repairTargets);
 const profile=normalizeProfile(input.profile);
 const current=calculate(property,profile,settings.startYear??2026);
 const holding=projectCashFlow(property,settings,profile);
 const rows=projectCashFlow(property,settings,profile,true);
 const recovery=recoverySummary(holding,settings),selected=recovery.selected;
 const {roi,ccr}=saleMetrics(property,selected,holdingTotals(holding,selected.elapsedMonths));
 const target=input.projection.targetGrossYield??(property.rent>0&&property.price>0?property.rent*1200/(property.price*10000):5);
 const saved=input.previews?.[id];
 const preview=saved&&saved.listedPrice===property.price*10000&&saved.listedRent===property.rent&&saved.target===target?saved:{price:property.price*10000,rent:rentAtYield(property.price*10000,target),target,listedPrice:property.price*10000,listedRent:property.rent};
 return {id,forecastKey,property,company,finance:company?.finance??input.portfolio.finance,settings,profile,current,holding,rows,recovery,roi,ccr,
  initialCash:initialCash(property),statements:rows.map(row=>annualStatements(property,row)),cash:annualCashFlows(property,rows),cashWithTax:annualCashFlows(property,rows,'ordinary',true),cashSalary:annualCashFlows(property,rows,'salary'),cashSalaryWithTax:annualCashFlows(property,rows,'salary',true),personalTaxes:annualPersonalTaxChanges(rows),
  monthly:monthlyBreakdown(property,rows),loans:loanSaleTable(property,settings,profile),nisa:nisaComparison(property,settings,holding),assessment:assessProperty(property.assessment),yieldPreview:preview,yieldRows:yieldPriceRows(property.price*10000,target)};
}
export type PropertyReport=ReturnType<typeof calculatePropertyReport>;

