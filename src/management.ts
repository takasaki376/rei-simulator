import {validRepairWarranty,type RepairWarranty} from './repairWarranty';
export type CompanyEquipmentWarranty=Omit<RepairWarranty,'enabled'|'startDate'>&{provided:boolean};
export function validCompanyEquipmentWarranty(v:unknown):v is CompanyEquipmentWarranty{if(!v||typeof v!=='object')return false;const w=v as CompanyEquipmentWarranty;return typeof w.provided==='boolean'&&validRepairWarranty({...w,enabled:w.provided});}
export type CompanyFinance = {financeClosing?:boolean;down:number;rate:number;years:number;vacancy:number;bankName?:string;yearsMode?:'depreciation'|'manual'};
export function validCompanyFinance(value:unknown):value is CompanyFinance {
 if(!value||typeof value!=='object')return false;
 const v=value as CompanyFinance;
 return ['down','rate','years','vacancy'].every(k=>Number.isFinite(v[k as keyof CompanyFinance])&&Number(v[k as keyof CompanyFinance])>=0)&&(v.financeClosing===undefined||typeof v.financeClosing==='boolean')&&v.rate<=20&&v.years>=1&&v.years<=50&&v.vacancy<=100&&(v.bankName===undefined||typeof v.bankName==='string');
}
export type ManagementCompany = {
  equipmentWarranty?:CompanyEquipmentWarranty;
  renewalOwnerPercent?:number;
  finance?:CompanyFinance;
  id: string;
  name: string;
  managementMode: "percent" | "fixed";
  managementRate: number;
  managementMonthly: number;
  brokerage: number;
  advertising: number;
  photography: number;
  renewal: number;
  guarantee: number;
  cleaning: number;
  restoration: number;
  accountant: number;
  memo: string;
};
export const companyFeeFields = [
  { key: "brokerage", label: "仲介手数料", unit: "円／募集１回" },
  { key: "advertising", label: "広告費（AD）", unit: "円／募集１回" },
  { key: "photography", label: "募集用の写真撮影", unit: "円／撮影１回" },
  { key: "renewal", label: "契約更新時の手数料", unit: "円／更新１回" },
  { key: "guarantee", label: "家賃保証会社の費用", unit: "円／契約１回" },
  { key: "cleaning", label: "ハウスクリーニング費用", unit: "円／退去１回" },
  { key: "restoration", label: "原状回復費", unit: "円／退去１回" },
  { key: "accountant", label: "税理士への依頼費用", unit: "円／年" },
] as const;
export function newManagementCompany(
  id: string,
  name: string,
): ManagementCompany {
  return {
    id,
    name,
    renewalOwnerPercent:0,
    managementMode: "percent",
    managementRate: 5.5,
    managementMonthly: 0,
    brokerage: 0,
    advertising: 0,
    photography: 0,
    renewal: 0,
    guarantee: 0,
    cleaning: 0,
    restoration: 0,
    accountant: 0,
    memo: "",
  };
}
export function isManagementCompany(
  value: unknown,
): value is ManagementCompany {
  if (!value || typeof value !== "object") return false;
  const v = value as ManagementCompany;
  return (
    (v.equipmentWarranty===undefined||validCompanyEquipmentWarranty(v.equipmentWarranty)) &&
    (v.renewalOwnerPercent===undefined||(Number.isFinite(v.renewalOwnerPercent)&&v.renewalOwnerPercent>=0&&v.renewalOwnerPercent<=100)) &&
    typeof v.id === "string" &&
    v.id.length > 0 &&
    typeof v.name === "string" &&
    typeof v.memo === "string" &&
    (v.finance===undefined||validCompanyFinance(v.finance)) &&
    ["percent", "fixed"].includes(v.managementMode) &&
    [
      "managementRate",
      "managementMonthly",
      ...companyFeeFields.map((f) => f.key),
    ].every(
      (k) =>
        typeof v[k as keyof ManagementCompany] === "number" &&
        Number.isFinite(v[k as keyof ManagementCompany]) &&
        Number(v[k as keyof ManagementCompany]) >= 0,
    ) &&
    v.managementRate <= 100
  );
}
export function companyMonthlyFee(company: ManagementCompany, rent: number) {
  return company.managementMode === "percent"
    ? Math.round((rent * company.managementRate) / 100)
    : company.managementMonthly;
}

