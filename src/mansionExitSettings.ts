export const mansionScenarios=['楽観','標準','悲観'] as const;
export type MansionScenario=typeof mansionScenarios[number];
export type MansionExitSettings={cohort:'1R・1K'|'全体'|'面積帯';scenario:MansionScenario;marketMode:'手入力'|'需給感度';marketGrowth:number;baseYear?:number;demandElasticity?:number;scenarioShifts:Record<MansionScenario,number>};
export const defaultMansionExit:MansionExitSettings={cohort:'1R・1K',scenario:'標準',marketMode:'手入力',marketGrowth:0,scenarioShifts:{楽観:.01,標準:0,悲観:-.01}};
export function validMansionExitSettings(value:unknown):value is MansionExitSettings{
 if(!value||typeof value!=='object')return false;
 const v=value as MansionExitSettings;
 return ['1R・1K','全体','面積帯'].includes(v.cohort)&&mansionScenarios.includes(v.scenario)&&['手入力','需給感度'].includes(v.marketMode)&&Number.isFinite(v.marketGrowth)&&(v.baseYear===undefined||Number.isInteger(v.baseYear)&&v.baseYear>=1900&&v.baseYear<=2300)&&(v.demandElasticity===undefined||Number.isFinite(v.demandElasticity))&&!!v.scenarioShifts&&mansionScenarios.every(s=>Number.isFinite(v.scenarioShifts[s]));
}
