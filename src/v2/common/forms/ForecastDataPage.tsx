'use client';
import {defaultMansionExit} from "../../../mansionExitSettings";
import {rentPeriodsFor} from "../../../rentSchedule";
import {ratePeriodsFor} from "../../../rateSchedule";
import {Card,Heading,Button,Note} from "../ui/components";
import {useProperty} from './PropertyDataPage';
import {Input,Choice,Fold,Pending} from "../ui/Inputs";
import {PeriodFields} from './SharedDataPages';
export function useForecast(){const c=useProperty(),key=c.entry.selectedForecast==='pessimistic'?'pessimistic':'optimistic',s=c.entry.forecasts?.[key]??c.entry.projection??c.data!.projection;function edit(fn:(s:any)=>void){c.edit('portfolio',p=>{const e=p.properties.find((x:any)=>x.id===c.entry.id);e.forecasts??={optimistic:structuredClone(e.projection??c.data!.projection),pessimistic:structuredClone(e.projection??c.data!.projection)};e.forecasts[key]??=structuredClone(e.projection??c.data!.projection);fn(e.forecasts[key]);e.projection=structuredClone(e.forecasts[key]);});}const set=(k:string,v:any)=>edit(s=>{if(v===undefined)delete s[k];else s[k]=v;});return {...c,key,s,setSetting:set,editSetting:edit};}
export {Forecast24DataPage as ForecastDataPage} from "../../screens/24-scenario-settings/Forecast24DataPage";
export {Model12DataPage as ModelDataPage} from "../../screens/12-sale-reference/Model12DataPage";
