import type {Property} from './calculator';
import {buildingAllocation} from './buildingAllocation';
import {acquisitionDate} from './acquisitionDate';
export const buildingStructures=[
 {value:'rc',label:'RC造（鉄筋コンクリート）',life:47},
 {value:'src',label:'SRC造（鉄骨鉄筋コンクリート）',life:47},
 {value:'wood',label:'木造',life:22},
 {value:'mortar',label:'木骨モルタル造',life:20},
 {value:'steelHeavy',label:'鉄骨造（骨格材４mm超）',life:34},
 {value:'steelMedium',label:'鉄骨造（骨格材３mm超～４mm）',life:27},
 {value:'steelLight',label:'鉄骨造（骨格材３mm以下）',life:19},
 {value:'other',label:'その他（耐用年数を手入力）',life:0},
] as const;
export type BuildingStructure=typeof buildingStructures[number]['value'];
export function depreciationForYear(p:Property,calendarYear:number,startYear:number) {
 const mode=p.depreciationMode??(p.structure?'auto':'manual');
 const date=acquisitionDate(p,startYear),acquisitionYear=date.year;
 const age=buildingAgeAt(p.constructionYear,acquisitionYear,p.constructionMonth,date.month);
 const statutory=buildingStructures.find(s=>s.value===p.structure)?.life||p.statutoryLife;
 const life=buildingLife(age,statutory)?.acquiredLife??null;
 const basis=Math.max(0,p.price*10000*buildingAllocation(p).ratio/100);
 const residual=Math.min(basis,1);
 const elapsed=Math.max(0,calendarYear-acquisitionYear);
 const rate=life?Math.ceil(1000/life-1e-10)/1000:0;
 const available=mode!=='auto'||(life!==null&&acquisitionYear<=startYear);
 const regular=mode==='none'?0:mode==='auto'?Math.floor(basis*rate):p.depreciation;
 const actualYears=mode==='none'||regular<=0||basis<=residual?0:life===null?null:Math.min(life,Math.ceil((basis-residual)/regular));
 const bookBefore=Math.max(residual,basis-regular*Math.min(elapsed,life??elapsed));
 const active=available&&calendarYear>=acquisitionYear&&(life===null||elapsed<life);
 const annual=active?Math.max(0,Math.min(regular,bookBefore-residual)):0;
 return {mode,available,acquisitionYear,age,statutory,life,basis,rate,annual,
  yearsLeft:actualYears===null?null:Math.max(0,actualYears-elapsed),
  endYear:actualYears===null||actualYears===0?null:acquisitionYear+actualYears-1,
  bookValue:Math.max(residual,bookBefore-annual)};
}
// January reference by default, consistent with simulation/acquisition year inputs.
export function buildingAgeAt(
  constructionYear: number | undefined,
  referenceYear: number,
  constructionMonth = 1,
  referenceMonth = 1,
): number | undefined {
  if (
    constructionYear === undefined ||
    !Number.isInteger(constructionYear) ||
    constructionYear < 1000 ||
    constructionYear > 9999 ||
    !Number.isInteger(referenceYear) ||
    !Number.isInteger(constructionMonth) || constructionMonth<1 || constructionMonth>12 ||
    !Number.isInteger(referenceMonth) || referenceMonth<1 || referenceMonth>12
  )
    return undefined;
  return Math.max(0,((referenceYear-constructionYear)*12+referenceMonth-constructionMonth)/12);
}
export function buildingAgeText(age:number|undefined) {
 if(age===undefined)return '未判定';
 const months=Math.round(age*12);
 return `${Math.floor(months/12)}年${months%12}か月`;
}
export function buildingLife(
  age: number | undefined,
  statutoryLife: number | undefined,
) {
  if (
    age === undefined ||
    statutoryLife === undefined ||
    !Number.isFinite(age) ||
    age < 0 ||
    !Number.isInteger(statutoryLife) ||
    statutoryLife < 1
  )
    return null;
  const remaining = Math.max(0, statutoryLife - age);
  const acquiredLife =
    age === 0
      ? statutoryLife
      : Math.max(
          2,
          Math.floor(
            age >= statutoryLife
              ? statutoryLife * 0.2
              : statutoryLife - age + age * 0.2,
          ),
        );
  return {
    elapsed: age,
    remaining,
    acquiredLife,
    fullyElapsed: age >= statutoryLife,
  };
}
