import {fixture16} from './audit-maintenance-fixtures.mjs';
export function fixture29(name,c,p,m){const x=fixture16('',c,p,m),f=x.portfolio.properties[0].facts;x.actions=[];Object.assign(f,{constructionYear:2008,constructionMonth:3,siteArea:400,grossFloorArea:2400,landShareNumerator:3,landShareDenominator:100,landUnitPrice:800000,buildingRatio:60,buildingAllocationMode:'auto',depreciationMode:'auto',reserveDeductible:true,acquisitionYear:2026});
 if(/その他構造/.test(name))f.structure='other',f.statutoryLife=30;
 if(/償却なし/.test(name))f.depreciationMode='none',f.depreciation=720000.25;
 if(/償却手入力/.test(name))f.depreciationMode='manual',f.depreciation=720000.25,f.reserveDeductible=false;
 if(/建物割合を手入力/.test(name))f.buildingAllocationMode='manual',f.buildingRatio=62.5;
 if(/取得年未登録/.test(name))delete f.acquisitionYear;
 if(/未登録-/.test(name))for(const k of ['siteArea','grossFloorArea','landShareNumerator','landShareDenominator','landUnitPrice','buildingConsumptionTax'])delete f[k];
 if(/構造不足・年間手入力/.test(name))delete f.structure,f.depreciation=720000.25,f.depreciationMode='manual',f.reserveDeductible=false;
 if(/構造情報不足/.test(name))delete f.structure,delete f.constructionYear,f.depreciation=0;
 if(/土地の平均単価0/.test(name))f.landUnitPrice=0,f.buildingConsumptionTax=0;
 if(/建物消費税額0/.test(name))f.buildingConsumptionTax=0;
 if(/購入日確定/.test(name))f.purchaseTerms={date:'2027-06-15',rate:2,initialCash:4400000};
 const type=(label,value)=>x.actions.push({kind:'type',label,value});
 if(/分子0/.test(name))type('共有持分（分子）','0');
 if(/分母0/.test(name))type('共有持分（分母）','0');
 if(/1を超える/.test(name))type('共有持分（分子）','101');
 if(/小数入力/.test(name)){type('共有持分（分子）','3.5');type('共有持分（分母）','100.5');type('土地の平均単価','800000.25');type('建物の消費税額（地方消費税を含む）','50000.5');}
 if(/金額が負数/.test(name)){type('土地の平均単価','-800000.5');type('建物の消費税額（地方消費税を含む）','-100.5');}
 if(/範囲外値/.test(name))f.landUnitPrice=Number('9999999999999999');
 x.actions.push({kind:'eval',code:'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))'});
 if(/日付カレンダー/.test(name))x.actions.push({kind:'calendarField',label:'取得・賃貸開始日（未登録なら試算開始年の1月1日）'});
 return x;}
