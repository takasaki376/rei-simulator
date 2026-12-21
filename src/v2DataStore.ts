import {mergeStoredChanges} from './storageMerge';
import {defaultProfile,defaultProjection,normalizeProfile,normalizeProjection,ratePeriodErrors,type Profile,type ProjectionSettings} from './calculator';
import {normalizePortfolio,validPropertyFacts,type Portfolio} from './portfolio';
import {isManagementCompany,validCompanyFinance} from './management';
import {normalizePurchasePlan} from './purchasePlan';
import {validRepairTargets} from './repairWarranty';
import {normalizeAssessment} from './propertyAssessment';
import {inflationPeriodErrors} from './costInflation';
import {validMansionExitSettings} from './mansionExitSettings';

export const dataKeys={portfolio:'rei-portfolio-v2',profile:'rei-profile-v1',projection:'rei-projection-v1'} as const;
export type SavedData={portfolio:Portfolio;profile:Profile;projection:ProjectionSettings};
export type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export type Baseline=Record<keyof typeof dataKeys,string|null>;
export function readBaseline(storage:Store):Baseline{return Object.fromEntries(Object.entries(dataKeys).map(([name,key])=>[name,storage.getItem(key)])) as Baseline;}
function parse(raw:string|null,key:string){try{return raw===null?undefined:JSON.parse(raw);}catch{throw new Error(`${key}の保存データを読み込めません。元データは変更していません。`);}}
function retainUnknown(original:any,normalized:any,path=''):any{
 if(Array.isArray(normalized))return normalized.map((value,i)=>retainUnknown(Array.isArray(original)?(value?.id?original.find((x:any)=>x?.id===value.id):original[i]):undefined,value,path+'[]'));
 if(normalized&&typeof normalized==='object'){
  const result={...(original&&typeof original==='object'&&!Array.isArray(original)?original:{}),...normalized};
  for(const key of Object.keys(normalized))result[key]=retainUnknown(original?.[key],normalized[key],path+'.'+key);
  if(path.endsWith('.facts'))for(const key of ['down','rate','years','vacancy','financeClosing','managementCompany'])delete result[key];
  if(path.endsWith('.items[]'))delete result.downPayment;
  return result;
 }
 return normalized;
}
export function loadSavedData(storage:Store):{data:SavedData;baseline:Baseline}{
 const baseline=readBaseline(storage),raw=parse(baseline.portfolio,dataKeys.portfolio),rawProjection=parse(baseline.projection,dataKeys.projection);
 if(rawProjection!==undefined&&(!rawProjection||typeof rawProjection!=='object'||Array.isArray(rawProjection)))throw new Error('試算条件の保存データの形式を確認してください。');
 const projection={...rawProjection,...normalizeProjection(rawProjection)};
 if(raw!==undefined&&(!raw||raw.version!==2||!Array.isArray(raw.properties)||!raw.properties.length||!raw.properties.every((p:any)=>p&&typeof p.id==='string'&&validPropertyFacts(p.facts))||!validCompanyFinance(raw.finance)||new Set(raw.properties.map((p:any)=>p.id)).size!==raw.properties.length||raw.managementCompanies!==undefined&&(!Array.isArray(raw.managementCompanies)||raw.managementCompanies.some((c:any)=>!isManagementCompany(c)))))throw new Error('登録物件の形式を確認してください。別のサンプルで上書きせず、読み込みを停止しました。');
 const normalized=normalizePortfolio(raw,parse(storage.getItem('rei-property-v1'),'rei-property-v1'),projection.startYear??2026,projection);
 // Keep unknown extension data and old values; normalize only supplies migration/defaults.
 const portfolio=raw?retainUnknown(raw,normalized):normalized;
 // normalizePortfolio also derives an effective building ratio. The data editor
 // must retain the stored manual value; applying the ratio belongs to calculation.
 if(raw)for(const entry of portfolio.properties){const original=raw.properties.find((p:any)=>p.id===entry.id);entry.facts.buildingRatio=original.facts.buildingRatio;for(const key of ['managementCompanyId','selectedForecast']){if(Object.hasOwn(original,key))entry[key]=original[key];else delete entry[key];}}
 const profileRaw=parse(baseline.profile,dataKeys.profile);
 if(profileRaw!==undefined&&(!profileRaw||!['salary','sideRevenue','sideCosts','deductions','residentDeductions','withheld'].every(k=>typeof profileRaw[k]==='number'&&Number.isFinite(profileRaw[k]))))throw new Error('収入・税の保存データの形式を確認してください。元データは変更していません。');
 return {baseline,data:{portfolio,profile:retainUnknown(profileRaw,normalizeProfile(profileRaw??defaultProfile)),projection:{...defaultProjection,...projection}}};
}
export function validateSavedData(data:SavedData){
 const p=data.portfolio;
 if(!p.properties.length||new Set(p.properties.map(x=>x.id)).size!==p.properties.length||p.properties.some(x=>!validPropertyFacts(x.facts)))throw new Error('物件情報の入力を確認してください。');
 if(!validCompanyFinance(p.finance)||p.managementCompanies?.some(c=>!isManagementCompany(c)))throw new Error('融資・管理会社の入力を確認してください。');
 if(!p.properties.some(x=>x.id===p.selectedId))throw new Error('選択中の物件が見つかりません。');
 if(p.properties.some(x=>x.managementCompanyId&&!(p.managementCompanies??[]).some(c=>c.id===x.managementCompanyId)))throw new Error('物件の管理会社が見つかりません。');
 const q=data.profile;
 if(['salary','sideRevenue','sideCosts','deductions','residentDeductions','withheld'].some(k=>!Number.isFinite(q[k as keyof Profile])||Number(q[k as keyof Profile])<0))throw new Error('収入・税の入力を確認してください。');
 if(q.deductionItems&&Object.values(q.deductionItems).some(x=>!Number.isFinite(x.income)||!Number.isFinite(x.resident)||x.income<0||x.resident<0))throw new Error('控除額の入力を確認してください。');
 if(p.repairTargets!==undefined&&!validRepairTargets(p.repairTargets))throw new Error('メンテ対象の入力を確認してください。');
 if(inflationPeriodErrors(p.inflation?.inflationPeriods).length)throw new Error(inflationPeriodErrors(p.inflation?.inflationPeriods)[0]);
 for(const entry of p.properties){
  const fund=entry.facts.assessment?.funding;
  if(fund){const valid=normalizeAssessment(entry.facts.assessment)?.funding;if(!valid||valid.works.length!==fund.works.length)throw new Error('長期資金計画の年・月・金額を確認してください。');}
  for(const value of [entry.projection,...Object.values(entry.forecasts??{})])if(value){const errors=ratePeriodErrors(value);if(errors.length)throw new Error(errors[0]);if(value.mansionExit&&!validMansionExitSettings(value.mansionExit))throw new Error('価格モデルの入力条件を確認してください。');}
 }
 for(const named of p.purchasePlans??[]){
  if(!normalizePurchasePlan(named.plan))throw new Error('購入計画・繰上返済の年月・金額・設定を確認してください。');
  if(named.plan.items.some(i=>!p.properties.some(e=>e.id===i.propertyId))||named.plan.prepayments?.some(i=>!p.properties.some(e=>e.id===i.targetPropertyId)||i.funding==='property'&&!p.properties.some(e=>e.id===i.sourcePropertyId)))throw new Error('購入計画が参照する物件を確認してください。');
  if(named.plan.prepayments?.some(i=>i.endYear!==undefined&&i.endYear*12+(i.endMonth??0)<i.year*12+i.month))throw new Error('繰上返済の終了年月は実行年月以降を指定してください。');
 }
}
export function saveSavedData(storage:Store,data:SavedData,baseline:Baseline,dirty:readonly (keyof typeof dataKeys)[]):Baseline{
 validateSavedData(data);
 // Optimistic locking: never silently overwrite another tab (including the old UI).
 for(const name of Object.keys(dataKeys) as (keyof typeof dataKeys)[])if(storage.getItem(dataKeys[name])!==baseline[name])throw new Error('別画面で保存内容が変更されました。変更を控えてから再読み込みしてください。');
 const payload=Object.fromEntries(dirty.map(name=>[name,JSON.stringify(data[name])])) as Partial<Baseline>;
 const written:(keyof typeof dataKeys)[]=[];
 try{
  if(dirty.length)storage.setItem('rei-v2-last-backup',JSON.stringify({savedAt:new Date().toISOString(),values:baseline}));
  for(const name of dirty){storage.setItem(dataKeys[name],payload[name]!);written.push(name);if(storage.getItem(dataKeys[name])!==payload[name])throw new Error('保存後の確認に失敗しました。');}
 }catch(error){for(const name of written.reverse()){try{if(baseline[name]===null)storage.removeItem(dataKeys[name]);else storage.setItem(dataKeys[name],baseline[name]!);}catch{/* Keep original backup when storage is unavailable. */}}throw new Error(`保存できませんでした。入力内容を保持しています。${error instanceof Error?error.message:''}`);}
 return {...baseline,...payload};
}

export function reconcileSavedData(storage:Store,data:SavedData,baseline:Baseline){
 const latest=readBaseline(storage);
 if(Object.keys(dataKeys).every(k=>latest[k as keyof Baseline]===baseline[k as keyof Baseline]))return {data,baseline};
 const base=loadSavedData({getItem:key=>{const section=Object.entries(dataKeys).find(([,v])=>v===key)?.[0] as keyof Baseline|undefined;return section?baseline[section]:storage.getItem(key);}} as Store).data;
 const remote=loadSavedData(storage);
 const merged=mergeStoredChanges(base,data,remote.data) as SavedData;
 if(!merged.portfolio.properties.some(p=>p.id===merged.portfolio.selectedId))merged.portfolio.selectedId=remote.data.portfolio.selectedId;
 return {data:merged,baseline:remote.baseline};
}
