import type {Property} from './calculator';
export function buildingScale(property:Pick<Property,'groundFloors'|'grossFloorArea'|'scale'|'propertyType'>){
 const {groundFloors,grossFloorArea}=property;
 const automatic=property.propertyType!=='apartmentBuilding'&&groundFloors!==undefined&&grossFloorArea!==undefined;
 if(!automatic)return {index:property.scale,automatic:false};
 return {index:groundFloors>=20?4:grossFloorArea<5000?0:grossFloorArea<10000?1:grossFloorArea<20000?2:3,automatic:true};
}
