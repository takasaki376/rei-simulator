'use client';
import {mansionReferenceData} from "../../../mansionReferenceData";
import {originalYieldReference} from "../../../grossYield";
import {Model12Layout} from "./Model12Layout";
import {useForecast} from "../../common/forms/ForecastDataPage";
import {Input} from "../../common/ui/Inputs";
import {defaultMansionExit} from "../../../mansionExitSettings";
import {calculateV2PropertyResults} from "../../../v2PropertyResults";
export function Model12DataPage(){const c=useForecast(),config=c.s.mansionExit??defaultMansionExit,start=c.s.startYear??2026,months=c.s.saleAfterMonths??c.s.horizon*12,area=c.f.area,walk=c.f.assessment?.stationMinutes,r=calculateV2PropertyResults(c.data!,Object.values(c.invalid).some(Boolean),c.resultForecast).result;
const band=area<20?'20㎡未満':area<25?'20以上25未満':area<30?'25以上30未満':area<40?'30以上40未満':'40㎡以上';
const model=mansionReferenceData(c.f,c.s,r?.sale.elapsedMonths??months);const saleRent=r?.holding.find(row=>row.calendarYear===r.sale.calendarYear)?.rent??0;const yieldPrice=r?originalYieldReference(r.property.price*10000,r.property.rent,saleRent).price:null;
return <Model12Layout model={model} yieldPrice={yieldPrice??undefined} name={c.f.name} config={config} change={patch=>c.editSetting(s=>{s.mansionExit={...(s.mansionExit??structuredClone(defaultMansionExit)),...patch};})} startYear={start} constructionYear={c.f.constructionYear} currentPrice={r?.sale.salePrice} age={c.f.constructionYear===undefined?'未登録':`${Math.max(0,start-c.f.constructionYear)}年（試算開始${start}年 − 建築${c.f.constructionYear}年）`} holding={`${Math.floor(months/12)}年${months%12}か月`} band={band} walk={walk===undefined?'その他・不明':walk<=10?'10分以内':walk<=20?'11〜20分':'その他・不明'} state={c.f.propertyType==='apartmentBuilding'?'一棟アパート':!c.f.mansionRegion||c.f.constructionYear===undefined?'入力不足':''} summary={[["購入地域",c.f.mansionRegion??'未登録'],['購入価格',`${c.f.price.toLocaleString('ja-JP')}万円`],['建築年',c.f.constructionYear===undefined?'未登録':c.f.constructionYear+'年'],['専有面積',area+'㎡'],['駅徒歩分数',walk===undefined?'未登録':walk+'分'],['指定売却年月',r?`${r.sale.calendarYear}年${r.sale.month}月末`:'計算条件を確認']]} number={(label,value,onChange,unit='',optional=false)=><Input label={label} value={value} onChange={onChange} numeric unit={unit} optional={optional} min={label.includes('基準年')?1900:-1e6} max={label.includes('基準年')?2300:1e6} integer={label.includes('基準年')}/>}/>;}
