import {test,expect} from 'bun:test';
import {newManagementCompany,isManagementCompany,validCompanyEquipmentWarranty} from './management';
import {normalizePortfolio,withSharedFinance,setPropertyManagementCompany} from './portfolio';
import {defaultProperty,defaultProfile,defaultProjection,projectCashFlow,calculate} from './calculator';
const warranty={provided:true,amount:1234.5,period:'month' as const,coverage:[{targetId:'aircon',mode:'limited' as const,limit:50000}]};
test('company equipment warranty is optional for old companies and validates provision, cost and coverage',()=>{
 expect(isManagementCompany(newManagementCompany('a','会社A'))).toBe(true);expect(validCompanyEquipmentWarranty(warranty)).toBe(true);
 expect(validCompanyEquipmentWarranty({...warranty,provided:false,amount:0})).toBe(true);expect(validCompanyEquipmentWarranty({...warranty,amount:-1})).toBe(false);expect(validCompanyEquipmentWarranty({...warranty,provided:'yes'})).toBe(false);
 expect(validCompanyEquipmentWarranty({...warranty,coverage:[...warranty.coverage,...warranty.coverage]})).toBe(false);
});
test('company warranty reload preserves property warranties, unknown target IDs and not-provided terms',()=>{
 let portfolio=normalizePortfolio(null);portfolio.managementCompanies=[{...newManagementCompany('a','会社A'),equipmentWarranty:{...warranty,provided:false,coverage:[...warranty.coverage,{targetId:'historical-id',mode:'full',limit:0}]}}];
 portfolio=setPropertyManagementCompany(portfolio,'a');portfolio.properties[0].facts.repairWarranty={enabled:true,startDate:'2030-01-01',amount:789,period:'year',coverage:[]};
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));expect(restored.managementCompanies![0].equipmentWarranty).toEqual(portfolio.managementCompanies![0].equipmentWarranty);expect(restored.properties[0].facts.repairWarranty).toEqual(portfolio.properties[0].facts.repairWarranty);
});
test('company warranty supplies terms while property enrollment controls participation',()=>{
 const company=newManagementCompany('a','会社A'),p={...defaultProperty,constructionYear:2019,repairUnits:{aircon:1},repairWarranty:{enabled:true,amount:800,period:'month' as const,coverage:[{targetId:'aircon',mode:'limited' as const,limit:20000}]}},portfolio=normalizePortfolio(null,p);
 const before=withSharedFinance(p,portfolio.finance,company,2026,portfolio.repairTargets),after=withSharedFinance(p,portfolio.finance,{...company,equipmentWarranty:{...warranty,amount:99999,coverage:[{targetId:'aircon',mode:'full',limit:0}]}},2026,portfolio.repairTargets);
 expect(calculate(before,defaultProfile).costs.warranty).toBe(0);expect(calculate(after,defaultProfile).costs.warranty).toBe(99999);expect(after.repairWarranty!.coverage[0].mode).toBe('full');expect(after.repairEnrollment!.enabled).toBe(true);expect(p.repairWarranty.amount).toBe(800);
});
