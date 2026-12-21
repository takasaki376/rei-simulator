import {forecastKeys,forecastLabels,type ForecastKey} from './forecasts';
export function ForecastSwitch({value,onChange,label='表示・編集する予測'}:{value:ForecastKey;onChange:(key:ForecastKey)=>void;label?:string}){
 return <div className="forecast-switch" role="group" aria-label={label}><span>{label}</span><div>{forecastKeys.map(key=><button type="button" key={key} aria-pressed={value===key} className={value===key?'active':''} data-forecast={key} onClick={()=>onChange(key)}>{forecastLabels[key]}</button>)}</div></div>;
}
