import type {RepairTarget} from "../../../repairWarranty";
export const maintenanceTargets:RepairTarget[]=[
 {id:'aircon',name:'エアコン交換',scope:'all',firstAge:10,interval:10,unitCost:150000},
 {id:'boiler',name:'給湯器交換',scope:'all',firstAge:12,interval:12,unitCost:180000},
 {id:'exterior',name:'外壁塗装',scope:'apartmentBuilding',firstAge:15,interval:15,unitCost:1800000},
];
export function maintenanceNumberError(value:string,min=0,max=1e10,integer=true){if(!value.trim())return '入力してください。';const n=Number(value.replaceAll(',',''));return !/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(value)||!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n))?`${min.toLocaleString('ja-JP')}〜${max.toLocaleString('ja-JP')}${integer?'の整数':'の数値'}を入力してください。`:'';}
