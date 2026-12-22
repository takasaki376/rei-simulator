import type {ProjectionSettings,Property} from './calculator';
import type {ForecastKey} from './forecasts';

// V2 display state only. Never add this key to V1's saved forecast keys.
export type V2ResultForecast=ForecastKey|'standard';
export const isV2ResultForecast=(value:unknown):value is V2ResultForecast=>value==='standard'||value==='optimistic'||value==='pessimistic';
export function standardProjection(settings:ProjectionSettings):ProjectionSettings{
 return {...settings,rentGrowth:0,rentGrowthAmount:0,rentPeriods:[],ratePeriods:[],rateStep:0,managementInflation:0,reserveInflation:0,inflationPeriods:[],salePriceRatio:100};
}
export function standardProperty(property:Property):Property{
 // Confirmed fee schedules, repairs, purchase/sale and tax timing remain in force.
 return {...property,vacancyRiskEnabled:false,managementIncreaseRiskEnabled:false,reserveIncreaseRiskEnabled:false};
}
