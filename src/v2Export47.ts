import type {SavedData} from './v2DataStore';
import type {V2ResultForecast} from './v2ResultForecast';
import {calculateV2PropertyResults} from './v2PropertyResults';
import {forecastKeys} from './forecasts';
import {calculatePropertyReport,validateReport,reportPropertyIds,type ReportOptions} from './reportData';
import {annualProjectionTsv} from './annualProjectionTsv';
import {monthlyBreakdownTsv} from './monthlyBreakdownTsv';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';
import {calculateV2PurchaseResults} from './v2PurchaseResults';
export function export47Input(data:SavedData,target:string){
 const snapshot=structuredClone(data);
 if(target!=='all'&&target!=='plan'){if(!snapshot.portfolio.properties.some(e=>e.id===target))throw Error('出力する物件が見つかりません。');snapshot.portfolio.selectedId=target;}
 return snapshot;
}
export function export47Copy(data:SavedData,target:string,forecast:V2ResultForecast,details:boolean){
 const input=export47Input(data,target);
 if(target==='plan'){if(forecast==='standard')throw Error('購入計画の標準シナリオは対象外です。');const plan=input.portfolio.purchasePlans?.find(p=>p.id===input.portfolio.selectedPurchasePlanId)?.plan??input.portfolio.purchasePlan;const {result,error}=calculateV2PurchaseResults(input,plan?{...plan,forecast}:undefined);if(!result)throw Error(error);return multiInvestmentDetailsTsv(result);}
 const ids=target==='all'?input.portfolio.properties.map(p=>p.id):[input.portfolio.selectedId];
 if(forecast==='standard')return ids.map(id=>{const {result:r,error}=calculateV2PropertyResults({...input,portfolio:{...input.portfolio,selectedId:id}},false,'standard');if(!r)throw Error(error);return r.property.name.replace(/[\t\r\n]+/g,' ')+'\t標準\n年次一覧\n'+annualProjectionTsv(r.sold,r.property)+(details?'\n\n月ごとの家賃収入・支出\n'+monthlyBreakdownTsv(r.property,r.sold,false):'');}).join('\n\n');
 return ids.map(id=>{const r=calculatePropertyReport(input,id,forecast);return `${r.property.name.replace(/[\t\r\n]+/g,' ')}\t${forecast==='optimistic'?'楽観':'悲観'}\n年次一覧\n${annualProjectionTsv(r.rows,r.property)}${details?'\n\n月ごとの家賃収入・支出\n'+monthlyBreakdownTsv(r.property,r.rows,false):''}`;}).join('\n\n');
}
export async function export47Report(data:SavedData,target:string,options:ReportOptions,onProgress:(message:string)=>void=()=>{}){
 if(target==='plan')throw Error('購入計画だけのPDF出力は後工程です。物件PDFには旧仕様どおり保存済み購入計画も収録します。');
 const input=export47Input(data,target),scope=target==='all'?'all':options.scope,settings={...options,scope} as ReportOptions;
 validateReport(input,settings);
 const {renderForecastReports,renderPurchasePlanReports,reportDocument}=await import('./reportHtml');
 const created=new Intl.DateTimeFormat('ja-JP',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Tokyo'}).format(new Date()),ids=reportPropertyIds(input,settings),parts:string[]=[];
 for(const [i,id]of ids.entries()){onProgress(`最新データで再計算中… ${i+1} / ${ids.length}件`);await new Promise<void>(resolve=>setTimeout(resolve,0));parts.push(renderForecastReports(forecastKeys.map(key=>calculatePropertyReport(input,id,key)),settings,created));}
 if(input.portfolio.purchasePlan?.items.length){const {multiInvestment}=await import('./multiInvestment');const plans=forecastKeys.map(forecast=>multiInvestment(input.portfolio,input.profile,input.projection,{...input.portfolio.purchasePlan!,forecast},{respectFirstPurchaseDate:true}));const name=input.portfolio.purchasePlans?.find(p=>p.id===input.portfolio.selectedPurchasePlanId)?.name;parts.push(renderPurchasePlanReports(plans,settings,name));}
 const title=`${ids.length===1?input.portfolio.properties.find(p=>p.id===ids[0])?.facts.name:'登録物件'}_投資シミュレーション`;
 return {html:reportDocument(parts,title),title};
}
