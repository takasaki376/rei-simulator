import {fixedRateLoan,confirmedOperatingCosts,classifyMoneyMonth,emptyMoney,addMoney} from './moneyClassification';
import {plannedManagementAmount} from './managementFeePlan';
import {operatingCostForecast} from './operatingCash';
import {withEffectiveRepairWarranty} from './repairWarranty';
import {sumRepairMonths} from './repairPlan';
import {rentalIncome as proratedRentalIncome} from './rentalIncome';
import {purchasedProperty,purchaseSettings,purchaseOrigin,firstMonthFraction} from './purchaseTerms';
import {warrantyMonthly as allocatedWarranty} from './repairWarranty';
import {maintenanceCash} from './maintenanceCash';
import {plannedReserveAmount,type ReserveContributionPlan} from './reserveContributionPlan';
import {validMansionExitSettings,type MansionExitSettings} from './mansionExitSettings';
import {renewalIncome,type RenewalTerms} from './renewalIncome';
import {rentalIncome} from './rentalIncome';
import {operatingCostsForYear,monthlyOperatingCash,sumOperatingCosts,annualOperatingCash,allocatedOperatingCosts} from './operatingCash';
import {inflationPeriodErrors,type InflationPeriod} from './costInflation';
import {warrantyMonthly,type RepairTarget,type RepairWarranty} from './repairWarranty';
import {depreciationForYear,type BuildingStructure} from "./building";
import {buildingAllocation} from './buildingAllocation';
import {buildingScale} from './buildingScale';
import {normalizeBirthYear} from './ageLabels';
import {scheduledRent,rentPeriodErrors,type RentPeriod} from './rentSchedule';
import {payment,repayLoanMonth} from './loan';
export {payment} from './loan';
import {ratePeriodsFor,reviewBaseRate} from './rateSchedule';
import {loanRateWithAdjustment} from './loanRate';
import type {PropertyAssessment} from './propertyAssessment';
import {createSaleTaxCalculator} from './saleTax';
import {repairPlan,type RepairEvent} from './repairPlan';
import { companyMonthlyFee, type ManagementCompany } from "./management";
import { insuranceMonthly,propertyTaxOutstandingAt, type InsuranceBilling } from './periodCosts';
export type Property = {
  purchaseTerms?:import('./purchaseTerms').PurchaseTerms;
  mansionRegion?:string;
  mansionPurchaseAge?:number; // Legacy saved input; current model derives age from constructionYear.
  renewalTerms?:RenewalTerms;
  assessment?:PropertyAssessment;
  managementCompany?: ManagementCompany;
  name: string;
  propertyType?: 'condominium' | 'apartmentBuilding';
  unitCount?: number; // Whole-building unit count for both property types.
  groundFloors?:number;
  grossFloorArea?:number; // Whole-building gross floor area, not the purchased unit.
  repairEvents?: RepairEvent[];
  repairTargets?:RepairTarget[];
  repairUnits?:Record<string,number>;
  repairWarranty?:RepairWarranty;
  repairEnrollment?:import('./repairWarranty').RepairEnrollment;
  managementFeePlan?:import('./managementFeePlan').ManagementFeePlan;
  managementIncreaseRiskEnabled?:boolean;
  reserveIncreaseRiskEnabled?:boolean;
  url?: string;
  buildingAge?: number;
  constructionYear?: number;
  constructionMonth?: number;
  nearestStation?: string;
  railwayLine?: string;
  statutoryLife?: number;
  structure?: BuildingStructure;
  acquisitionYear?: number;
  acquisitionMonth?: number;
  acquisitionDay?: number;
  depreciationMode?: "auto"|"manual"|"none";
  acquisitionTax?: number;
  insuranceBilling?: InsuranceBilling;
  propertyTaxAnnual?: number;
  otherCostDescription?: string;
  price: number;
  rent: number;
  area: number;
  siteArea?: number;
  landShareNumerator?: number;
  landShareDenominator?: number;
  buildingConsumptionTax?: number; // Yen, combined consumption tax at 10%.
  landUnitPrice?: number; // Yen per square metre.
  layout: string;
  down: number;
  financeClosing?:boolean;
  rate: number;
  years: number;
  vacancy: number;
  buildingRatio: number;
  buildingAllocationMode?: "auto"|"manual";
  reserveContributionPlan?:ReserveContributionPlan;
  depreciation: number;
  closing: number;
  scale: number;
  vacancyRiskEnabled?: boolean;
  reserveDeductible: boolean;
  costs: Record<string, number | null>;
};
// All three purchase-time cash amounts are stored in units of 10,000 yen.
export function initialCash(p: Property) {
  if(p.purchaseTerms?.initialCash!==undefined)return p.purchaseTerms.initialCash;
  return (p.down + (p.financeClosing?0:p.closing) + (p.acquisitionTax ?? 0)) * 10000;
}
export function financedClosing(p:Property){return p.financeClosing?p.closing*10000:0;}
export function loanPrincipal(p:Property){return Math.max(0,(p.price-p.down)*10000+financedClosing(p));}
export const deductionFields = [
  {
    key: "social",
    label: "社会保険料控除",
    shared: true,
    hint: "確定申告書第一表の控除額。給与天引き分を含む合計",
  },
  {
    key: "mutual",
    label: "小規模企業共済等掛金控除",
    shared: true,
    hint: "iDeCo・小規模企業共済等の合計。iDeCoを別途加算しない",
  },
  {
    key: "life",
    label: "生命保険料控除",
    shared: false,
    hint: "支払保険料ではなく控除額。住民税分は納税通知書等で確認",
  },
  {
    key: "earthquake",
    label: "地震保険料控除",
    shared: false,
    hint: "所得税・住民税それぞれの控除額",
  },
  {
    key: "widow",
    label: "寡婦・ひとり親控除",
    shared: false,
    hint: "適用する一方の控除額を入力",
  },
  {
    key: "student",
    label: "勤労学生・障害者控除",
    shared: false,
    hint: "申告書の各該当欄の控除額を合算",
  },
  {
    key: "spouse",
    label: "配偶者（特別）控除",
    shared: false,
    hint: "申告書に記載された適用後の控除額",
  },
  {
    key: "dependent",
    label: "扶養控除",
    shared: false,
    hint: "人数ではなく控除額。住民税分は同額とは限りません",
  },
  {
    key: "relative",
    label: "特定親族特別控除",
    shared: false,
    hint: "扶養控除に含めず、該当欄の控除額を入力",
  },
  {
    key: "casualty",
    label: "雑損控除",
    shared: true,
    hint: "申告済みの控除額を固定して試算",
  },
  {
    key: "medical",
    label: "医療費控除",
    shared: true,
    hint: "支払医療費ではなく、申告済みの控除額",
  },
  {
    key: "donation",
    label: "寄附金控除",
    shared: false,
    hint: "所得税の所得控除額のみ。住民税の寄附金税額控除は未対応",
  },
  {
    key: "legacy",
    label: "旧設定から引き継いだ控除（未分類）",
    shared: false,
    hint: "以前の合計を保持。上の項目へ振り分けたら0円にしてください",
  },
] as const;
export type DeductionKey = (typeof deductionFields)[number]["key"];
export type DeductionItems = Record<
  DeductionKey,
  { income: number; resident: number }
>;
export type Profile = {
  birthYear?:number;
  salary: number;
  sideRevenue: number;
  sideCosts: number;
  deductions: number;
  residentDeductions: number;
  withheld: number;
  saved: boolean;
  deductionItems?: DeductionItems;
};
export function emptyDeductions(): DeductionItems {
  return Object.fromEntries(
    deductionFields.map((f) => [f.key, { income: 0, resident: 0 }]),
  ) as DeductionItems;
}
export function normalizeProfile(profile: Profile): Profile {
  const {birthYear,...rest}=profile;
  const normalizedBirth=normalizeBirthYear(birthYear);
  profile={...rest,...(normalizedBirth===undefined?{}:{birthYear:normalizedBirth})};
  const items = emptyDeductions();
  if (profile.deductionItems) {
    for (const f of deductionFields) {
      const item = profile.deductionItems[f.key];
      if (
        !item ||
        !Number.isFinite(item.income) ||
        item.income < 0 ||
        !Number.isFinite(item.resident) ||
        item.resident < 0
      )
        return normalizeProfile({ ...profile, deductionItems: undefined });
      items[f.key] = { income: item.income, resident: item.resident };
    }
  } else if (profile.saved) {
    items.legacy = {
      income: Math.round(profile.deductions * 10000),
      resident: Math.round(profile.residentDeductions * 10000),
    };
  } else {
    items.social = {
      income: Math.round(profile.deductions * 10000),
      resident: Math.round(profile.residentDeductions * 10000),
    };
  }
  return { ...profile, deductionItems: items };
}
export function deductionTotals(profile: Profile) {
  if (!profile.deductionItems)
    return {
      income: profile.deductions * 10000,
      resident: profile.residentDeductions * 10000,
    };
  return Object.values(profile.deductionItems).reduce(
    (sum, row) => ({
      income: sum.income + row.income,
      resident: sum.resident + row.resident,
    }),
    { income: 0, resident: 0 },
  );
}
export const defaultProperty: Property = {
  name: "東京都・中古区分マンション",
  propertyType: 'condominium',
  price: 2400,
  rent: 98000,
  area: 25.5,
  layout: "1K",
  down: 300,
  rate: 1.8,
  years: 35,
  vacancy: 5,
  buildingRatio: 60,
  depreciation: 480000,
  closing: 168,
  scale: 0,
  reserveDeductible: false,
  costs: {},
};
export const defaultProfile: Profile = {
  salary: 700,
  sideRevenue: 60,
  sideCosts: 20,
  deductions: 110,
  residentDeductions: 110,
  withheld: 350000,
  saved: false,
};
export const scales = [
  { label: "20階未満・延床5,000㎡未満", avg: 335, low: 235, high: 430 },
  { label: "20階未満・延床5,000〜10,000㎡", avg: 252, low: 170, high: 320 },
  { label: "20階未満・延床10,000〜20,000㎡", avg: 271, low: 200, high: 330 },
  { label: "20階未満・延床20,000㎡以上", avg: 255, low: 190, high: 325 },
  { label: "20階以上", avg: 338, low: 240, high: 410 },
];
export function incomeTaxDetails(income: number) {
  const x = Math.floor(Math.max(0, income) / 1000) * 1000;
  const brackets = [
    [1950000, 0.05, 0],
    [3300000, 0.1, 97500],
    [6950000, 0.2, 427500],
    [9000000, 0.23, 636000],
    [18000000, 0.33, 1536000],
    [40000000, 0.4, 2796000],
    [Infinity, 0.45, 4796000],
  ];
  const b = brackets.find((b) => x <= b[0])!;
  const incomeTax=Math.max(0,x*b[1]-b[2]);
  const total=Math.floor(incomeTax*1.021);
  return {incomeTax,reconstructionTax:total-incomeTax,total};
}
export function incomeTax(income:number){return incomeTaxDetails(income).total;}
export function basicDeduction(total: number) {
  return total <= 4890000
    ? 1040000
    : total <= 6550000
      ? 670000
      : total <= 23500000
        ? 620000
        : total <= 24000000
          ? 480000
          : total <= 24500000
            ? 320000
            : total <= 25000000
              ? 160000
              : 0;
}
export function salaryIncome(s: number) {
  const d =
    s <= 2200000
      ? 740000
      : s <= 3600000
        ? s * 0.3 + 80000
        : s <= 6600000
          ? s * 0.2 + 440000
          : s <= 8500000
            ? s * 0.1 + 1100000
            : 1950000;
  return Math.max(0, s - d);
}
export function estimateCosts(p: Property) {
  return {
    management: Math.round(p.area * 220),
    reserve: p.propertyType==='apartmentBuilding'?0:Math.round(p.area * scales[buildingScale(p).index].avg),
    agency: p.managementCompany
      ? companyMonthlyFee(p.managementCompany, p.rent)
      : Math.round(p.rent * 0.055),
    accountant: (p.managementCompany?.accountant ?? 0) / 12,
    tax: Math.round((p.price * 10000 * 0.0035) / 12),
    insurance: 1000,
    other: 1500,
    repair:0,
    warranty:warrantyMonthly(p),
  };
}
export function operatingCosts(p: Property,calendarYear?:number) {
  const estimated = estimateCosts(p);
  return Object.fromEntries(
    Object.entries(estimated).map(([k, v]) => [
      k,
      k==='management'&&calendarYear!==undefined?plannedManagementAmount(p.costs.management??v,calendarYear,p.purchaseTerms?Number(p.purchaseTerms.date.slice(5,7)):1,p.managementFeePlan):
      k==='reserve'&&calendarYear!==undefined?plannedReserveAmount(p.costs.reserve??v,calendarYear,p.reserveContributionPlan):
      k==='repair'?0:k==='warranty'?warrantyMonthly(p,calendarYear??p.acquisitionYear??2026,p.purchaseTerms?Number(p.purchaseTerms.date.slice(5,7)):1):
      k==='insurance'&&p.insuranceBilling?insuranceMonthly(p.insuranceBilling):
      k==='tax'&&p.propertyTaxAnnual!==undefined?p.propertyTaxAnnual/12:
      p.managementCompany && (k === "agency" || k === "accountant")
        ? v
        : (p.costs[k] ?? v),
    ]),
  ) as Record<keyof typeof estimated, number>;
}
export function propertyTaxEffect(p:Property,profile:Profile,annualRent:number,annualCosts:number,reserveCost:number,interest:number,depreciation:number) {
  const taxCosts = annualCosts - (p.reserveDeductible ? 0 : reserveCost),
    propertyIncome =
      annualRent - taxCosts - interest - depreciation;
  const landInterest = interest * (1 - buildingAllocation(p).ratio / 100),
    taxableProperty =
      propertyIncome < 0
        ? Math.min(0, propertyIncome + landInterest)
        : propertyIncome;
  return combinedPropertyTaxEffect(profile,propertyIncome,landInterest,taxableProperty);
}
export function combinedPropertyTaxEffect(profile:Profile,propertyIncome:number,landInterest:number,taxableOverride?:number){
  const taxableProperty=taxableOverride??(propertyIncome<0?Math.min(0,propertyIncome+landInterest):propertyIncome);
  const baseIncome =
      salaryIncome(profile.salary * 10000) +
      Math.max(0, (profile.sideRevenue - profile.sideCosts) * 10000),
    afterIncome = Math.max(0, baseIncome + taxableProperty);
  const deductions = deductionTotals(profile);
  const beforeTaxDetails = incomeTaxDetails(
      baseIncome - basicDeduction(baseIncome) - deductions.income,
    ),
    afterTaxDetails = incomeTaxDetails(
      afterIncome - basicDeduction(afterIncome) - deductions.income,
    ),
    beforeTax=beforeTaxDetails.total,afterTax=afterTaxDetails.total,
    taxDifference = beforeTax - afterTax;
  const residentBase = (x: number) =>
    Math.floor(
      Math.max(
        0,
        x -
          deductions.resident -
          (x <= 24000000
            ? 430000
            : x <= 24500000
              ? 290000
              : x <= 25000000
                ? 150000
                : 0),
      ) / 1000,
    ) * 1000;
  const residentDifference =
    (residentBase(baseIncome) - residentBase(afterIncome)) * 0.1;
  // Compare settlement with and without the property; this is the incremental refund attributable to it.
  const refund = Math.max(
    0,
    Math.max(0, profile.withheld - afterTax) -
      Math.max(0, profile.withheld - beforeTax),
  );
  return {propertyIncome,taxableProperty,landInterest,landInterestAdjustment:taxableProperty-propertyIncome,baseIncome,beforeTaxDetails,afterTaxDetails,beforeTax,afterTax,taxDifference,residentDifference,refund,residentBefore:residentBase(baseIncome)*.1,residentAfter:residentBase(afterIncome)*.1};
}
export function calculate(p: Property, profile: Profile,referenceYear=2026,yearOffset=0) {
 p=withEffectiveRepairWarranty(purchasedProperty(p));referenceYear=purchaseOrigin(p)?.acquisitionYear??referenceYear;
  const costs = operatingCosts(p,referenceYear+yearOffset);
  const totalCosts = sumOperatingCosts(costs),
    principal = loanPrincipal(p),
    scheduledPayment=payment(principal,p.rate,p.years),
    loanMonths=Math.max(1,Math.round(p.years*12)),
    monthlyPayment=yearOffset*12<loanMonths?scheduledPayment:0,
    {effectiveRent,vacancyLoss} = rentalIncome(p.rent,p.vacancy,p.vacancyRiskEnabled!==false),
    cf = effectiveRent - totalCosts - monthlyPayment;
  let balance = principal,
    interest = 0,
    debtPaid=0;
  for (let m = 0; m < (yearOffset+1)*12; m++) {
    if(m>=loanMonths||balance<=0)break;
    const loan=repayLoanMonth(balance,scheduledPayment,p.rate,loanMonths,m,false);
    if(m>=yearOffset*12){interest+=loan.interest;debtPaid+=loan.paid;}
    balance=loan.balance;
  }
  const depreciationInfo=depreciationForYear(p,referenceYear+yearOffset,referenceYear);
  const repairs=repairPlan(p,referenceYear,yearOffset+1);
  const confirmedRow=p.purchaseTerms||p.managementFeePlan?.enabled?projectCashFlow(p,{...defaultProjection,startYear:referenceYear,horizon:Math.min(50,yearOffset+1)},profile).find(r=>r.calendarYear===referenceYear+yearOffset):undefined;
  if(confirmedRow){interest=confirmedRow.interest;debtPaid=confirmedRow.debt;}
  const actualCosts=confirmedRow?annualOperatingCash(confirmedRow.months):annualOperatingCash(Array.from({length:12},(_,m)=>{const elapsed=yearOffset*12+m;return {operatingCosts:monthlyOperatingCash(p,costs,elapsed,Infinity,repairs.months[elapsed].expense)};}));
  const allocatedMonths=confirmedRow?.ownedMonths??12,annualDepreciation=confirmedRow?.depreciation??depreciationInfo.annual;
  const initialTaxCosts=sumOperatingCosts(allocatedOperatingCosts(actualCosts,confirmedRow?.monthlyOperatingCosts??costs,allocatedMonths,true))+(yearOffset===0?(p.acquisitionTax??0)*10000:0);
  const renewalTotal=Array.from({length:12},(_,m)=>renewalIncome(p,p.rent,yearOffset*12+m)).reduce((a,b)=>a+b,0);
  const annualIncome=confirmedRow?.income??effectiveRent*12+renewalTotal;
  const tax=propertyTaxEffect(p,profile,annualIncome,initialTaxCosts,actualCosts.reserve,interest,annualDepreciation);
  const acquisitionTaxExpense=yearOffset===0?(p.acquisitionTax??0)*10000:0;
  const taxOperatingCosts=initialTaxCosts-acquisitionTaxExpense-(p.reserveDeductible?0:actualCosts.reserve);
  const noDepTax=propertyTaxEffect(p,profile,annualIncome,initialTaxCosts,actualCosts.reserve,interest,0);
  return {
    annualIncome,taxOperatingCosts,acquisitionTaxExpense,noDepTax,
    costs,
    totalCosts,
    principal,
    monthlyPayment,
    grossRent:p.rent,
    effectiveRent,
    vacancyLoss,
    cf,
    interest,
    ...tax,
    depreciation:annualDepreciation,
    depreciationInfo,
    depreciationTaxSaving:tax.taxDifference+tax.residentDifference-noDepTax.taxDifference-noDepTax.residentDifference,
    renewalIncome:renewalTotal,
    annual:annualIncome-sumOperatingCosts(actualCosts)-debtPaid+tax.taxDifference+tax.residentDifference,
    netYield:(p.price+p.closing+(p.acquisitionTax??0))>0?((effectiveRent-totalCosts)*12/((p.price+p.closing+(p.acquisitionTax??0))*10000))*100:0,
    fullOccupancyNetYield: p.price > 0 ? ((p.rent-costs.management-costs.reserve-costs.other)*12/(p.price*10000))*100 : 0,
    yield: p.price > 0 ? ((p.rent * 12) / (p.price * 10000)) * 100 : 0,
  };
}

// Acquisition-based reference estimates share the same income and deduction inputs.
export function acquisitionTaxEstimates(p:Property,profile:Profile,startYear=2026){
  const firstYear=purchaseOrigin(p)?.acquisitionYear??p.acquisitionYear??startYear;
  return [0,1].map(offset=>({year:firstYear+offset,result:calculate(p,profile,firstYear,offset)}));
}

export type RatePeriod = {
  startYear: number;
  endYear: number | null;
  intervalMonths: number;
  step: number;
};
export type ProjectionSettings = {
  mansionExit?:MansionExitSettings;
  horizon: number;
  rentGrowth: number;
  rentGrowthMode?: 'percent' | 'amount';
  rentGrowthAmount?: number; // Yen added to monthly rent every two years.
  rentPeriods?:RentPeriod[];
  managementInflation?: number;
  inflationPeriods?:InflationPeriod[];
  reserveInflation?: number;
  nisaReturn?: number;
  startYear?: number;
  ratePeriods?: RatePeriod[];
  rateEvery?: number;
  rateStep?: number;
  salePriceRatio?: number;
  saleCosts?: number;
  saleAfterMonths?: number;
  targetGrossYield?: number;
};
export const defaultProjection: ProjectionSettings = {
  horizon: 35,
  startYear: 2026,
  ratePeriods: [],
  rentGrowth: 0,
};
export function ratePeriodErrors(settings: ProjectionSettings): string[] {
  const periods = settings.ratePeriods ?? [];
  const errors: string[] = [];
  periods.forEach((p, i) => {
    if (
      !Number.isInteger(p.startYear) ||
      p.startYear < 1900 ||
      p.startYear > 2200 ||
      (p.endYear !== null &&
        (!Number.isInteger(p.endYear) ||
          p.endYear < p.startYear ||
          p.endYear > 2200)) ||
      !Number.isInteger(p.intervalMonths) ||
      p.intervalMonths < 6 ||
      p.intervalMonths > 600 ||
      p.intervalMonths % 6 !== 0 ||
      !Number.isFinite(p.step) ||
      Math.abs(p.step) > 20
    )
      errors.push(`期間${i + 1}の年・間隔・変動幅を確認してください。`);
    if (
      periods
        .slice(0, i)
        .some(
          (q) =>
            p.startYear <= (q.endYear ?? Infinity) &&
            q.startYear <= (p.endYear ?? Infinity),
        )
    )
      errors.push(
        `期間${i + 1}が他の期間と重なっています。終了年を調整してください。`,
      );
  });
  return [...errors,...rentPeriodErrors(settings),...inflationPeriodErrors(settings.inflationPeriods)];
}
export function normalizeProjection(value: unknown): ProjectionSettings {
  if (!value || typeof value !== "object") return { ...defaultProjection };
  const v = value as ProjectionSettings;
  const startYear = v.startYear ?? 2026;
  if (
    !Number.isInteger(v.horizon) ||
    v.horizon < 1 ||
    v.horizon > 50 ||
    !Number.isInteger(startYear) ||
    startYear < 1900 ||
    startYear > 2200 ||
    !Number.isFinite(v.rentGrowth) ||
    v.rentGrowth < -100 ||
    v.rentGrowth > 100 ||
    (v.rentGrowthMode!==undefined&&!['percent','amount'].includes(v.rentGrowthMode)) ||
    (v.rentGrowthAmount!==undefined&&(!Number.isFinite(v.rentGrowthAmount)||v.rentGrowthAmount<0||v.rentGrowthAmount>100000000)) ||
    [v.managementInflation,v.reserveInflation].some(n=>n!==undefined&&(!Number.isFinite(n)||n<0||n>100)) ||
    (v.nisaReturn!==undefined&&(!Number.isFinite(v.nisaReturn)||v.nisaReturn< -99||v.nisaReturn>100))
  )
    return { ...defaultProjection };
  let ratePeriods = v.ratePeriods;
  if (ratePeriods === undefined) {
    const every = v.rateEvery ?? 2,
      step = v.rateStep ?? 0;
    if (
      !Number.isFinite(every) ||
      every < 0.5 ||
      every > 50 ||
      !Number.isInteger(every * 2) ||
      !Number.isFinite(step) ||
      Math.abs(step) > 20
    )
      return { ...defaultProjection };
    ratePeriods =
      step === 0
        ? []
        : [{ startYear, endYear: null, intervalMonths: every * 12, step }];
  }
  if (
    !Array.isArray(ratePeriods) ||
    ratePeriods.some((p) => !p || typeof p !== "object")
  )
    return { ...defaultProjection };
  const salePriceRatio = v.salePriceRatio ?? 100,
    saleCosts = v.saleCosts ?? 0,
    saleAfterMonths = v.saleAfterMonths;
  if (
    !Number.isFinite(salePriceRatio) ||
    salePriceRatio < 0 ||
    !Number.isFinite(saleCosts) ||
    saleCosts < 0 ||
    saleCosts > 100000000 ||
    (saleAfterMonths !== undefined &&
      (!Number.isInteger(saleAfterMonths) ||
        saleAfterMonths < 1 ||
        saleAfterMonths > 600))
  )
    return { ...defaultProjection };
  const targetGrossYield =
    Number.isFinite(v.targetGrossYield) &&
    (v.targetGrossYield ?? 0) >= 0.01 &&
    (v.targetGrossYield ?? 0) <= 1000
      ? v.targetGrossYield
      : undefined;
  const result = {
    ...(validMansionExitSettings(v.mansionExit)?{mansionExit:structuredClone(v.mansionExit)}:{}),
    horizon: v.horizon,
    rentGrowth: v.rentGrowth,
    ...(v.nisaReturn!==undefined?{nisaReturn:v.nisaReturn}:{}),
    ...(v.managementInflation!==undefined?{managementInflation:v.managementInflation}:{}),
    ...(v.inflationPeriods!==undefined?{inflationPeriods:structuredClone(v.inflationPeriods)}:{}),
    ...(v.reserveInflation!==undefined?{reserveInflation:v.reserveInflation}:{}),
    ...(v.rentGrowthMode!==undefined?{rentGrowthMode:v.rentGrowthMode}:{}),
    ...(v.rentGrowthAmount!==undefined?{rentGrowthAmount:v.rentGrowthAmount}:{}),
    ...(v.rentPeriods!==undefined?{rentPeriods:structuredClone(v.rentPeriods)}:{}),
    startYear,
    ratePeriods,
    salePriceRatio,
    saleCosts,
    saleAfterMonths,
    targetGrossYield,
  };
  // Preserve editable rent errors across reloads instead of resetting other settings.
  return ratePeriodErrors({...result,rentPeriods:undefined}).length ? { ...defaultProjection } : result;
}
export function projectCashFlow(p: Property, settings: ProjectionSettings, profile:Profile=defaultProfile, soldScenario=false,rateAdjustment=0) {
  p=purchasedProperty(p);settings=purchaseSettings(p,settings);
  const origin=purchaseOrigin(p),startMonth=origin?.acquisitionMonth??1,startOffset=startMonth-1;
  const horizon = Math.min(50, Math.max(1, Math.floor(settings.horizon)));
  const errors=ratePeriodErrors(settings);
  if(errors.length)throw new Error(errors.join(" "));
  const startYear = settings.startYear ?? 2026;
  const periods=ratePeriodsFor(settings);
  const loanMonths = Math.max(1, Math.round(p.years * 12));
  const salePrice = (p.price * 10000 * (settings.salePriceRatio ?? 100)) / 100;
  const saleCosts = (settings.saleCosts ?? 0) * 10000;
  let balance = loanPrincipal(p),
    repayment = 0,
    baseRate = p.rate,
    rate = loanRateWithAdjustment(p.rate,rateAdjustment);
  const fixedLoan=fixedRateLoan(loanPrincipal(p),loanRateWithAdjustment(p.rate,rateAdjustment),p.years);
  let cumulative = origin?0:-initialCash(p);
  let cumulativeTaxEffect=0;
  let cumulativeSaleTax=0;
  let cumulativeTransferTaxPayments=0;
  let confirmedDepreciation=0;
  const taxHistory:{incomeTaxIncrease:number;residentTaxIncrease:number;saleIncomeTax:number;saleResidentTax:number}[]=[];
  const saleMonth=Math.min(horizon*12,Math.max(1,settings.saleAfterMonths??horizon*12));
  const repairs=repairPlan(p,startYear,horizon,soldScenario?saleMonth:Infinity,startMonth);
  const rows = [];
  const calendarYears=Math.max(Math.ceil((horizon*12+startOffset)/12),origin&&soldScenario?Math.floor((startOffset+saleMonth-1)/12)+3:0);
  for (let year = 1; year <= calendarYears; year++) {
    const rent=scheduledRent(p.rent,startYear+year-1,settings);
    const costs=operatingCostsForYear(operatingCosts({...p,rent}),startYear+year-1,startYear,settings,p);
    const monthlyCosts=sumOperatingCosts(costs);
    const ownedMonths=Math.max(0,Math.min(12,startOffset+(soldScenario?saleMonth:horizon*12)-(year-1)*12)-Math.max(0,startOffset-(year-1)*12));
    const monthlyIncome=rentalIncome(rent,p.vacancy,p.vacancyRiskEnabled!==false);

    let saleIncome=0,saleExpenses=0,saleRepayment=0;
    let insurancePaid=0,propertyTaxPaid=0,repairPaid=0,warrantyPaid=0,warrantyAllocated=0;
    let debt = 0,
      interest = 0;
    const months = [];
    for (let month = 0; month < 12; month++) {
      const elapsed = (year - 1) * 12 + month-startOffset;
      const owned=elapsed>=0&&elapsed<(soldScenario?saleMonth:horizon*12);
      if(origin&&elapsed===0)cumulative-=initialCash(p);
      const calendarYear = startYear + year - 1;
      const reviewed=reviewBaseRate(baseRate,periods,calendarYear,month,elapsed,origin?startOffset:0);
      const review=reviewed.review;
      if(review&&elapsed>=0){baseRate=reviewed.baseRate;rate=loanRateWithAdjustment(baseRate,rateAdjustment);}
      let paid = 0,interestPaid=0;
      if (owned && elapsed < loanMonths && balance > 0) {
        const loan=repayLoanMonth(balance,repayment,rate,loanMonths,elapsed,elapsed===0||review);
        balance=loan.balance;repayment=loan.repayment;paid=loan.paid;interestPaid=loan.interest;
        interest+=interestPaid;
      }
      debt += paid;
      const contractRent=origin?scheduledRent(p.rent,startYear+Math.floor(Math.max(0,elapsed)/12),settings):rent;
      const forecast=operatingCostForecast(operatingCosts({...p,rent:contractRent}),calendarYear,startYear,settings,p,elapsed);
      const currentCosts=forecast.costs;
      const operating=elapsed<0?{...costs,...Object.fromEntries(Object.keys(costs).map(k=>[k,0]))}:monthlyOperatingCash(p,currentCosts,elapsed,soldScenario?saleMonth:horizon*12,repairs.months[elapsed]?.expense??0,startMonth,startYear);
      const fraction=elapsed===0?firstMonthFraction(p):1;
      if(elapsed===0)for(const key of ['management','reserve','agency','accountant','other'] as const)operating[key]*=fraction;
      if(elapsed===0&&p.repairWarranty?.period==='month')operating.warranty*=fraction;
      warrantyAllocated+=owned?allocatedWarranty(p,calendarYear,month+1)*(elapsed===0&&p.repairWarranty?.period==='month'?fraction:1):0;
      const insurancePayment=operating.insurance,propertyTaxPayment=operating.tax,repairPayment=operating.repair,warrantyPremium=operating.warranty;
      const propertyTaxOutstanding=propertyTaxOutstandingAt(costs.tax,elapsed,startMonth,soldScenario?saleMonth:horizon*12);
      insurancePaid+=insurancePayment;propertyTaxPaid+=propertyTaxPayment;repairPaid+=repairPayment;warrantyPaid+=warrantyPremium;
      const operatingPayment=sumOperatingCosts(operating);
      const renewal=owned?renewalIncome(p,contractRent,elapsed):0;
      const monthIncome=origin?proratedRentalIncome(contractRent*fraction,p.vacancy,p.vacancyRiskEnabled!==false):monthlyIncome;
      const rentalIncome=owned?monthIncome.effectiveRent+renewal:0;
      const fund=repairs.months[elapsed]??{...(elapsed>=repairs.months.length?repairs.months.at(-1):{}),contribution:0,shortfall:0,released:0,balance:elapsed>=repairs.months.length?repairs.months.at(-1)!.balance:0,paid:0,expense:0,fundUsed:0,cumulativeTransfersNet:0,cumulativePayments:0,elapsedMonths:elapsed+1,year:calendarYear,month:month+1};
      const monthlyCashFlow = rentalIncome-operatingPayment+operating.repair-paid+maintenanceCash(fund);
      cumulative += monthlyCashFlow;
      const saleNet = salePrice - saleCosts - balance;
      if(origin&&owned)confirmedDepreciation+=depreciationForYear(p,calendarYear,startYear).annual/12;
      const taxAtPrice=createSaleTaxCalculator(p,calendarYear,month+1,startYear,origin?confirmedDepreciation:undefined);
      const transferTax=taxAtPrice(salePrice,saleCosts);
      // Use the same gain basis and tax rate to solve the sale-price threshold.
      const requiredBeforeTax=Math.max(0,balance+saleCosts-cumulative-fund.balance+propertyTaxOutstanding);
      const profitAt=(price:number)=>cumulative+fund.balance+price-saleCosts-balance-taxAtPrice(price,saleCosts).total-propertyTaxOutstanding;
      let low=requiredBeforeTax,high=requiredBeforeTax;
      if(profitAt(high)<0){
        high=Math.max(1,high);
        while(profitAt(high)<0)high=high*2+1;
        for(let i=0;i<40;i++){const middle=(low+high)/2;if(profitAt(middle)>=0)high=middle;else low=middle;}
      }
      const knownForecast=operatingCostForecast(operatingCosts({...p,rent:p.rent}),calendarYear,startYear,settings,{...p,managementIncreaseRiskEnabled:false,reserveIncreaseRiskEnabled:false},elapsed);
      const knownActual=monthlyOperatingCash(p,knownForecast.costs,elapsed,soldScenario?saleMonth:horizon*12,0,startMonth,startYear);
      if(elapsed===0)for(const key of ['management','reserve','agency','accountant','other'] as const)knownActual[key]*=fraction;
      if(elapsed===0&&p.repairWarranty?.period==='month')knownActual.warranty*=fraction;
      const money=classifyMoneyMonth({total:monthlyCashFlow,rent:owned?monthIncome.grossRent:0,registeredRent:owned?p.rent*fraction:0,renewal,registeredRenewal:owned?renewalIncome(p,p.rent,elapsed):0,vacancy:owned?monthIncome.vacancyLoss:0,principal:paid-interestPaid,interest:interestPaid,fixedLoan:elapsed<0?{principal:0,interest:0}:fixedLoan.next(owned),costs:operating,confirmedCosts:confirmedOperatingCosts(p,knownActual,calendarYear,month+1),contribution:fund.contribution,released:fund.released,shortfall:fund.shortfall});
      months.push({money,
        managementIncreaseRisk:owned?forecast.managementIncreaseRisk*fraction:0,reserveIncreaseRisk:owned?forecast.reserveIncreaseRisk*fraction:0,
        contractRent:owned?contractRent:0,
        operatingCosts:operating,
        renewalIncome:renewal,
        grossRent:owned?monthIncome.grossRent:0,
        vacancyLoss:owned?monthIncome.vacancyLoss:0,
        owned,
        repairFund:fund,
        insurancePayment,propertyTaxPayment,propertyTaxOutstanding,repairPayment,warrantyPremium,operatingPayment,rentalIncome,
        breakEvenSalePriceAfterTransferTax:Math.ceil(high),
        loanPrincipal:paid-interestPaid,
        loanInterest:interestPaid,
        transferTax,
        saleNetAfterTransferTax:saleNet-transferTax.total,
        saleProfitAfterTransferTax:cumulative+fund.balance+saleNet-transferTax.total-propertyTaxOutstanding,
        month: month + 1,
        calendarYear,
        elapsedMonths: elapsed + 1,
        rate,
        cashFlow: monthlyCashFlow,
        balance:elapsed<0?0:balance,
        cumulative,
        salePrice,
        saleCosts,
        saleNet,
        saleProfit: cumulative + fund.balance + saleNet-propertyTaxOutstanding,
        breakEvenSalePrice: Math.max(0, balance + saleCosts - cumulative-fund.balance+propertyTaxOutstanding),
      });
      if(soldScenario&&elapsed+1===saleMonth){
        saleIncome=salePrice;saleExpenses=saleCosts;saleRepayment=balance;
        cumulative+=saleNet;balance=0;
      }
    }
    const income=months.reduce((sum,m)=>sum+m.rentalIncome,0);
    const annualCashCosts=annualOperatingCash(months);
    const operatingPayments=sumOperatingCosts(annualCashCosts);
    const cashFlow = months.reduce((sum,m)=>sum+m.cashFlow,0)+saleIncome-saleExpenses-saleRepayment;
    const depreciationInfo=depreciationForYear(p,startYear+year-1,startYear);
    costs.warranty=ownedMonths?warrantyAllocated/ownedMonths:0;
    const depreciation=depreciationInfo.annual*ownedMonths/12;
    const taxCosts=sumOperatingCosts(allocatedOperatingCosts(annualCashCosts,costs,ownedMonths,true))+(year===1?(p.acquisitionTax??0)*10000:0);
    const tax=propertyTaxEffect(p,profile,income,taxCosts,annualCashCosts.reserve,interest,depreciation);
    const noDepTax=propertyTaxEffect(p,profile,income,taxCosts,costs.reserve*ownedMonths,interest,0);
    const depreciationTaxSaving=tax.taxDifference+tax.residentDifference-noDepTax.taxDifference-noDepTax.residentDifference;
    const taxEffect=tax.taxDifference+tax.residentDifference;
    cumulativeTaxEffect+=taxEffect;
    const saleTaxExpense=months.find(m=>m.elapsedMonths===saleMonth)?.transferTax.total??0;
    cumulativeSaleTax+=saleTaxExpense;
    const saleTransfer=months.find(m=>m.elapsedMonths===saleMonth)?.transferTax;
    const saleIncomeTax=saleTransfer?saleTransfer.incomeTax+saleTransfer.reconstructionTax:0;
    const saleResidentTax=saleTransfer?.residentTax??0;
    const previous=taxHistory.at(-1),older=taxHistory.at(-2);
    const incomeTaxPayment:number=(previous?.incomeTaxIncrease??0)+(previous?.saleIncomeTax??0);
    const residentTaxPayment:number=((previous?.residentTaxIncrease??0)+(previous?.saleResidentTax??0))*3/4+((older?.residentTaxIncrease??0)+(older?.saleResidentTax??0))/4;
    const paidTax=incomeTaxPayment+residentTaxPayment;
    const transferTaxPayment:number=(previous?.saleIncomeTax??0)+(previous?.saleResidentTax??0)*3/4+(older?.saleResidentTax??0)/4;
    cumulativeTransferTaxPayments+=transferTaxPayment;
    if(soldScenario)cumulativeTaxEffect-=taxEffect+paidTax;
    taxHistory.push({incomeTaxIncrease:-tax.taxDifference,residentTaxIncrease:-tax.residentDifference,saleIncomeTax,saleResidentTax});
    rows.push({
      money:months.reduce((n,m)=>addMoney(n,m.money.totals),emptyMoney()),
      managementIncreaseRisk:months.reduce((n,m)=>n+m.managementIncreaseRisk,0),reserveIncreaseRisk:months.reduce((n,m)=>n+m.reserveIncreaseRisk,0),
      monthlyOperatingCosts:costs,
      repairFund:sumRepairMonths(months.map(m=>m.repairFund)),
      insurancePayment:insurancePaid,
      propertyTaxPayment:propertyTaxPaid,
      repairPayment:repairPaid,warrantyPremium:warrantyPaid,
      allocatedInsurance:costs.insurance*ownedMonths,
      allocatedCosts:monthlyCosts*ownedMonths,
      transferTaxPayment,
      rentalIncomeTaxPayment:previous?.incomeTaxIncrease??0,
      rentalResidentTaxPayment:(previous?.residentTaxIncrease??0)*3/4+(older?.residentTaxIncrease??0)/4,
      investmentCashFlow:cashFlow-(soldScenario?transferTaxPayment:0),
      cumulativeInvestment:cumulative-(soldScenario?cumulativeTransferTaxPayments:0),
      saleProfitInvestment:months[11].saleProfitAfterTransferTax,
      saleCalendarMonth:saleIncome?months.find(m=>m.elapsedMonths===saleMonth)?.month:undefined,
      soldScenario,ownedMonths,saleIncome,saleExpenses,saleRepayment,saleIncomeTax,saleResidentTax,
      incomeTaxPayment,residentTaxPayment,
      saleTaxExpense,
      ...tax,
      depreciation,
      depreciationTaxSaving,
      depreciationYearsLeft:soldScenario&&year*12>=saleMonth?0:depreciationInfo.yearsLeft===null?null:Math.max(0,depreciationInfo.yearsLeft-1),
      depreciationBookValue:soldScenario&&year*12>=saleMonth?0:depreciationInfo.bookValue,
      afterTaxCashFlow:soldScenario?cashFlow-paidTax:cashFlow+taxEffect-saleTaxExpense,
      cumulativeAfterTax:cumulative+cumulativeTaxEffect-(soldScenario?0:cumulativeSaleTax),
      saleProfitAfterTax:months[11].saleProfitAfterTransferTax+cumulativeTaxEffect,
      incomeTaxIncrease:tax.taxDifference===0?0:-tax.taxDifference,
      residentTaxIncrease:tax.residentDifference===0?0:-tax.residentDifference,
      year,
      calendarYear: startYear + year - 1,
      rate,
      rateMin: Math.min(...months.map((m) => m.rate)),
      rateMax: Math.max(...months.map((m) => m.rate)),
      months,
      rent:ownedMonths?(origin?months.filter(m=>m.owned).at(-1)!.contractRent:rent):0,
      income,
      costs: operatingPayments,
      debt,
      interest,
      balance,
      cashFlow,
      cumulative,
      saleProfit: months[11].saleProfit,
    });
  }
  return rows;
}

export function recoverySummary(
  rows: ReturnType<typeof projectCashFlow>,
  settings: ProjectionSettings,
) {
  const months = rows.flatMap((r) => r.months).filter(m=>m.elapsedMonths>0&&m.elapsedMonths<=settings.horizon*12);
  const selected =
    months[
      Math.min(
        months.length,
        Math.max(1, settings.saleAfterMonths ?? months.length),
      ) - 1
    ];
  return {
    selected,
    rentalBreakEven: months.find((m) => m.cumulative >= -0.000001) ?? null,
    saleBreakEven: months.find((m) => m.saleProfitAfterTransferTax >= -0.000001) ?? null,
  };
}
