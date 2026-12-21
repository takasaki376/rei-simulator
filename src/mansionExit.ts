import {defaultMansionExit,type MansionExitSettings,type MansionScenario} from './mansionExitSettings';

export type MansionProfile={model:string;referenceArea:number;areaAgeCoefficient:number;trainN:number;validationN:number;minAge:number;maxAge:number;errorFactors:number[];quality:string;index:number[];nearby:number[]};
export type MansionModel={schemaVersion:number;modelVersion:string;sourceCoverage:string;dataSha256:Record<string,string>;regions:readonly string[];pooledRegions:Record<string,string[]>;groups:readonly string[];walkGroups:readonly string[];minNearby:number;profiles:Record<string,MansionProfile>;marketDemandSupplyRatio:Record<string,Record<string,number>>};
export type MansionInput={region:string;purchasePrice:number;age:number;area:number;walkMinutes?:number|null;years:number;baseYear?:number;scenario?:MansionScenario;cohort?:MansionExitSettings['cohort'];marketMode?:MansionExitSettings['marketMode'];marketGrowth?:number;demandElasticity?:number;scenarioShifts?:Record<MansionScenario,number>};
export function mansionAreaBand(area:number){return area<20?'20㎡未満':area<25?'20–24㎡':area<30?'25–29㎡':area<40?'30–39㎡':'40㎡以上';}
export function mansionWalkGroup(model:MansionModel,minutes?:number|null){return model.walkGroups[minutes==null||minutes>20?2:minutes<=10?0:1];}
export function mansionRatioAt(series:Record<string,number>|undefined,year:number){
 if(!series)return null;
 const years=Object.keys(series).map(Number).sort((a,b)=>a-b);
 if(!years.length||year<years[0]||year>years[years.length-1])return null;
 if(series[year]>0)return series[year];
 const after=years.findIndex(y=>y>year);if(after<=0)return null;
 const left=years[after-1],right=years[after],weight=(year-left)/(right-left);
 return series[left]>0&&series[right]>0?Math.exp(Math.log(series[left])*(1-weight)+Math.log(series[right])*weight):null;
}
// Integer ages match simulate.mjs exactly. Fractional holding periods interpolate
// the exported positive age indices in log space; never truncate sale months.
function ageIndex(values:number[],age:number){
 if(age<0||age>values.length-1)return null;
 const lo=Math.floor(age),hi=Math.ceil(age),a=values[lo],b=values[hi];
 if(!(a>0&&b>0))return null;
 return lo===hi?a:Math.exp(Math.log(a)*(hi-age)+Math.log(b)*(age-lo));
}
function nearbyAt(values:number[],age:number){return Math.min(values[Math.floor(age)]??0,values[Math.ceil(age)]??0);}
export function mansionSupport(profile:MansionProfile,age:number,saleAge:number,minNearby:number){
 const nearbyStart=nearbyAt(profile.nearby,age),nearbyEnd=nearbyAt(profile.nearby,saleAge);
 const support=age<profile.minAge||saleAge>profile.maxAge?'extrapolation':Math.min(nearbyStart,nearbyEnd)<minNearby?'low_density':'supported';
 return {nearbyStart,nearbyEnd,support};
}
export function simulateMansion(model:MansionModel,input:MansionInput){
 if(model.schemaVersion!==1)throw new Error('Unsupported model schema');
 const {region,purchasePrice,age,area,walkMinutes,years,baseYear=2026,scenario='標準',cohort='1R・1K',marketMode='手入力',marketGrowth=0,demandElasticity,scenarioShifts=defaultMansionExit.scenarioShifts}=input;
 if(!model.regions.includes(region)||!Number.isFinite(purchasePrice)||purchasePrice<=0||!Number.isInteger(age)||age<0||!Number.isFinite(area)||area<=0||!Number.isFinite(years)||years<0||!Number.isInteger(baseYear)||(walkMinutes!=null&&(!Number.isFinite(walkMinutes)||walkMinutes<0))||!['楽観','標準','悲観'].includes(scenario)||!['1R・1K','面積帯','全体'].includes(cohort)||!['手入力','需給感度'].includes(marketMode))return {status:'invalid_input' as const};
 const walk=mansionWalkGroup(model,walkMinutes),group=cohort==='面積帯'?mansionAreaBand(area):cohort;
 const profile=model.profiles[[region,group,walk].join('|')],saleAge=age+years,saleYear=baseYear+years;
 if(!profile)return {status:'insufficient_data' as const,saleAge,saleYear,group,walk};
 if(saleAge>profile.index.length-1)return {status:'age_out_of_range' as const,saleAge,saleYear};
 const beforeAge=ageIndex(profile.index,age),afterAge=ageIndex(profile.index,saleAge);
 if(beforeAge===null||afterAge===null)return {status:'invalid_curve_value' as const,saleAge,saleYear};
 const ageFactor=years===0?1:afterAge/beforeAge*Math.exp(profile.areaAgeCoefficient*Math.log(area/profile.referenceArea)*years/10);
 let marketFactor=1;
 if(years&&marketMode==='手入力'){
  const growth=marketGrowth+scenarioShifts[scenario];
  if(!Number.isFinite(growth)||growth<=-1)return {status:'invalid_market_growth' as const,ageFactor};
  marketFactor=(1+growth)**years;
 }else if(years&&marketMode==='需給感度'){
  const series=model.marketDemandSupplyRatio[[region,scenario].join('|')],before=mansionRatioAt(series,baseYear),after=mansionRatioAt(series,saleYear);
  if(!Number.isFinite(demandElasticity)||before===null||after===null)return {status:'market_assumptions_missing' as const,saleAge,saleYear,ageFactor};
  marketFactor=(after/before)**demandElasticity!;
 }
 const price=years===0?purchasePrice:purchasePrice*ageFactor*marketFactor;
 if(!Number.isFinite(price)||price<=0)return {status:'invalid_result' as const};
 const retention=price/purchasePrice,[low,high]=profile.errorFactors;
 const {nearbyStart,nearbyEnd,support}=mansionSupport(profile,age,saleAge,model.minNearby);
 return {status:'ok' as const,modelVersion:model.modelVersion,model:profile.model,support,group,walk,saleAge,saleYear,ageFactor,marketFactor,price,retention,declineAmount:purchasePrice-price,averageAnnualDecline:years?1-retention**(1/years):null,referenceLow:years?price*low:price,referenceHigh:years?price*high:price,trainN:profile.trainN,validationN:profile.validationN,nearbyStart,nearbyEnd};
}
