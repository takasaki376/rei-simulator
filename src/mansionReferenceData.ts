import {simulateMansion,mansionAreaBand,mansionWalkGroup} from './mansionExit';
import {mansionModel} from './mansionModelData';
import {defaultMansionExit} from './mansionExitSettings';
import type {Property,ProjectionSettings} from './calculator';
// Adapter only: use the same model, settings, age and holding inputs as MansionExitReference.
export function mansionReferenceData(property:Pick<Property,'mansionRegion'|'price'|'constructionYear'|'area'|'assessment'|'propertyType'>,settings:ProjectionSettings,elapsedMonths:number){
 const config=settings.mansionExit??defaultMansionExit,start=settings.startYear??2026,age=property.constructionYear===undefined?undefined:Math.max(0,start-property.constructionYear);
 const result=simulateMansion(mansionModel,{...config,region:property.mansionRegion??'',purchasePrice:property.price*10000,age:age??NaN,area:property.area,walkMinutes:property.assessment?.stationMinutes,years:elapsedMonths/12,baseYear:config.baseYear??start});
 const group=config.cohort==='面積帯'?mansionAreaBand(property.area):config.cohort,walk=mansionWalkGroup(mansionModel,property.assessment?.stationMinutes),profile=mansionModel.profiles[[property.mansionRegion,group,walk].join('|')];
 const reason=property.propertyType==='apartmentBuilding'?'一棟アパートは対象外です。区分マンションを対象にした価格モデルです。':!property.mansionRegion?'物件情報で購入地域を選択してください。':age===undefined?'物件情報で建築年を入力してください。':result.status==='insufficient_data'?`「${property.mansionRegion}・${group}・${walk}」に対応する曲線がありません。区分を明示的に選び直してください。`:result.status==='age_out_of_range'?'売却時の築年がモデルの指数範囲（築120年まで）を超えています。':result.status==='invalid_curve_value'?'選択した築年の指数が無効なため推計できません。':result.status==='invalid_market_growth'?'市場年率とケース加減算の合計は−100％より大きくしてください。':result.status==='market_assumptions_missing'?'価格弾力性、または同一地域・ケースの基準年／保有期間経過後の物理需給系列がありません。2070年超など系列範囲外は推計を保留します。':result.status!=='ok'?'購入価格・面積・購入時築年・市場設定を確認してください。':'';
 return {result,shown:!reason&&result.status==='ok'?result:null,reason,profile,modelVersion:mansionModel.modelVersion,sourceCoverage:mansionModel.sourceCoverage,group,walk};
}
export type MansionReferenceData=ReturnType<typeof mansionReferenceData>;
