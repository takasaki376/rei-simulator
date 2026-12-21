import {validCalendarDate} from './acquisitionDate';
import {managementFeePlanErrors} from './managementFeePlan';
import {validPurchaseTerms,purchaseSettings,purchaseOrigin} from './purchaseTerms';
import {reserveContributionPlanErrors} from './reserveContributionPlan';
import {normalizeRailwayCatalog,type RailwayLine} from './railwayCatalog';
import {mansionRegions} from './mansionOptions';
import {validRenewalTerms} from './renewalIncome';
import {type InflationPeriod} from './costInflation';
import {defaultRepairTargets,validRepairTargets,validRepairUnits,validRepairWarranty,validRepairEnrollment,warrantyEnrollment,companyRepairWarranty,type RepairTarget} from './repairWarranty';
import {loanPeriod} from "./loanPeriod";
import {type ForecastKey,forecastKeys} from './forecasts';
import {normalizedPurchasePlans,type NamedPurchasePlan,type PurchasePlan} from './purchasePlan';
import {normalizeAssessment} from './propertyAssessment';
import {validRepairEvents} from './repairPlan';
import {buildingStructures} from "./building";
import {buildingAllocation} from './buildingAllocation';
import {
  calculate,
  normalizeProjection,
  defaultProperty,
  defaultProjection,
  projectCashFlow,
  ratePeriodErrors,
  recoverySummary,
  scales,
  type Profile,
  type ProjectionSettings,
  type Property,
} from "./calculator";
import { isManagementCompany, type ManagementCompany } from "./management";

export const sharedFinanceKeys = ["down", "rate", "years", "vacancy"] as const;
export type SharedFinance = Pick<
  Property,
  (typeof sharedFinanceKeys)[number]
> & { financeClosing?:boolean;bankName?: string;yearsMode?:"depreciation"|"manual" };
export type PropertyFacts = Omit<Property, keyof SharedFinance>;
export type RegisteredProperty = {
  id: string;
  facts: PropertyFacts;
  managementCompanyId?: string | null;
  projection?: ProjectionSettings;
  forecasts?:Record<ForecastKey,ProjectionSettings>;
  selectedForecast?:ForecastKey;
};
export type Portfolio = {
  railwayCatalog?:RailwayLine[];
  repairTargets?:RepairTarget[];
  purchasePlan?:PurchasePlan;
  purchasePlans?:NamedPurchasePlan[];
  selectedPurchasePlanId?:string;
  nisaReturn?:number;
  inflation?: {managementInflation:number;reserveInflation:number;inflationPeriods?:InflationPeriod[]};
  version: 2;
  properties: RegisteredProperty[];
  selectedId: string;
  finance: SharedFinance;
  managementCompanies?: ManagementCompany[];
  selectedManagementCompanyId?: string;
};
export function selectedManagementCompany(
  portfolio: Portfolio,
  propertyId = portfolio.selectedId,
) {
  const entry = portfolio.properties.find((p) => p.id === propertyId);
  const id =
    entry?.managementCompanyId === undefined
      ? portfolio.selectedManagementCompanyId
      : entry.managementCompanyId;
  return portfolio.managementCompanies?.find((c) => c.id === id);
}
export function setPropertyManagementCompany(
  portfolio: Portfolio,
  companyId: string | null,
): Portfolio {
  return {
    ...portfolio,
    properties: portfolio.properties.map((p) =>
      p.id === portfolio.selectedId
        ? { ...p, managementCompanyId: companyId }
        : p,
    ),
  };
}

export function propertyLink(value: unknown): string | null {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim()))
    return null;
  try {
    const url = new URL(value.trim());
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function splitProperty(property: Property) {
  const { down, rate, years, vacancy, financeClosing, managementCompany, ...facts } = property;
  return {
    finance: { down, rate, years, vacancy,...(financeClosing!==undefined?{financeClosing}:{}) },
    facts: { ...facts, costs: { ...facts.costs } },
  };
}
export function withSharedFinance(
  facts: PropertyFacts,
  finance: SharedFinance,
  company?: ManagementCompany,
  referenceYear=2026,
  repairTargets?:RepairTarget[],
): Property {
  const conditions = company?.finance ?? finance;
  const combined={...facts,...conditions};
  return {
    ...facts,...(purchaseOrigin(facts)??{}),
    ...(facts.repairWarranty||facts.repairEnrollment||company?.equipmentWarranty?{repairEnrollment:warrantyEnrollment(facts),repairWarranty:companyRepairWarranty(warrantyEnrollment(facts),company)}:{}),
    buildingRatio:buildingAllocation(combined).ratio,
    ...(repairTargets?{repairTargets}:{}),
    down: Math.min(conditions.down, facts.price),
    ...(conditions.financeClosing!==undefined?{financeClosing:conditions.financeClosing}:{}),
    rate: facts.purchaseTerms?.rate??conditions.rate,
    years: loanPeriod(combined,conditions,referenceYear).years,
    vacancy: conditions.vacancy,
    ...(company ? { managementCompany: company } : {}),
  };
}
export function validPropertyFacts(value: unknown): value is PropertyFacts {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if((value as PropertyFacts).purchaseTerms!==undefined&&!validPurchaseTerms((value as PropertyFacts).purchaseTerms))return false;
  const v = value as PropertyFacts;
  if(v.mansionRegion!==undefined&&!(mansionRegions as readonly string[]).includes(v.mansionRegion))return false;
  if(v.mansionPurchaseAge!==undefined&&(!Number.isInteger(v.mansionPurchaseAge)||v.mansionPurchaseAge<0||v.mansionPurchaseAge>120))return false;
  if(v.renewalTerms!==undefined&&!validRenewalTerms(v.renewalTerms))return false;
  for(const key of ['siteArea','landShareNumerator','landShareDenominator','buildingConsumptionTax','landUnitPrice'] as const){
    const n=v[key];
    if(n!==undefined&&(!Number.isFinite(n)||n<0||(['siteArea','landShareNumerator','landShareDenominator'].includes(key)&&n===0)))return false;
  }
  if(reserveContributionPlanErrors(v.reserveContributionPlan).length)return false;
  if(v.repairUnits!==undefined&&!validRepairUnits(v.repairUnits))return false;
  if(v.repairWarranty!==undefined&&!validRepairWarranty(v.repairWarranty))return false;
  if(v.repairEnrollment!==undefined&&!validRepairEnrollment(v.repairEnrollment))return false;
  if(v.vacancyRiskEnabled!==undefined&&typeof v.vacancyRiskEnabled!=='boolean')return false;
  if(managementFeePlanErrors(v.managementFeePlan).length)return false;
  if([v.managementIncreaseRiskEnabled,v.reserveIncreaseRiskEnabled].some(x=>x!==undefined&&typeof x!=='boolean'))return false;
  if(v.repairEvents!==undefined&&!validRepairEvents(v.repairEvents))return false;
  if(v.propertyType!==undefined&&!['condominium','apartmentBuilding'].includes(v.propertyType))return false;
  if(v.unitCount!==undefined&&(!Number.isInteger(v.unitCount)||v.unitCount<1||v.unitCount>10000))return false;
  if(v.groundFloors!==undefined&&(!Number.isInteger(v.groundFloors)||v.groundFloors<1||v.groundFloors>200))return false;
  if(v.grossFloorArea!==undefined&&(!Number.isFinite(v.grossFloorArea)||v.grossFloorArea<=0||v.grossFloorArea>5000000))return false;
  if(v.constructionMonth!==undefined&&(!Number.isInteger(v.constructionMonth)||v.constructionMonth<1||v.constructionMonth>12))return false;
  if(v.structure!==undefined&&!buildingStructures.some(x=>x.value===v.structure))return false;
  if(v.buildingAllocationMode!==undefined&&!["auto","manual"].includes(v.buildingAllocationMode))return false;
  if(v.depreciationMode!==undefined&&!["auto","manual","none"].includes(v.depreciationMode))return false;
  if(v.acquisitionYear!==undefined&&(!Number.isInteger(v.acquisitionYear)||v.acquisitionYear<1000||v.acquisitionYear>9999))return false;
  if(v.acquisitionDay!==undefined&&(v.acquisitionYear===undefined||v.acquisitionMonth===undefined||!validCalendarDate(v.acquisitionYear,v.acquisitionMonth,v.acquisitionDay)))return false;
  if(v.acquisitionMonth!==undefined&&(!Number.isInteger(v.acquisitionMonth)||v.acquisitionMonth<1||v.acquisitionMonth>12))return false;
  if (v.url !== undefined && typeof v.url !== "string") return false;
  if (
    v.otherCostDescription !== undefined &&
    typeof v.otherCostDescription !== "string"
  )
    return false;
  if (
    v.propertyTaxAnnual !== undefined &&
    (!Number.isFinite(v.propertyTaxAnnual) || v.propertyTaxAnnual < 0)
  )
    return false;
  if (v.insuranceBilling !== undefined) {
    const b = v.insuranceBilling;
    if (
      !b ||
      !["month", "year", "multiYear"].includes(b.period) ||
      !Number.isFinite(b.amount) ||
      b.amount < 0 ||
      !Number.isInteger(b.years) ||
      b.years < 1 ||
      b.years > 100
    )
      return false;
  }
  if (
    v.acquisitionTax !== undefined &&
    (!Number.isFinite(v.acquisitionTax) || v.acquisitionTax < 0)
  )
    return false;
  if (v.railwayLine !== undefined && (typeof v.railwayLine !== "string" || v.railwayLine.length>150)) return false;
  if (v.nearestStation !== undefined && typeof v.nearestStation !== "string")
    return false;
  if (
    v.buildingAge !== undefined &&
    (!Number.isInteger(v.buildingAge) ||
      v.buildingAge < 0 ||
      v.buildingAge > 9999)
  )
    return false;
  if (
    v.constructionYear !== undefined &&
    (!Number.isInteger(v.constructionYear) ||
      v.constructionYear < 1000 ||
      v.constructionYear > 9999)
  )
    return false;
  if (
    v.statutoryLife !== undefined &&
    (!Number.isInteger(v.statutoryLife) ||
      v.statutoryLife < 1 ||
      v.statutoryLife > 200)
  )
    return false;
  if (
    typeof v.name !== "string" ||
    typeof v.layout !== "string" ||
    typeof v.reserveDeductible !== "boolean"
  )
    return false;
  if (
    ![
      "price",
      "rent",
      "area",
      "buildingRatio",
      "depreciation",
      "closing",
      "scale",
    ].every(
      (key) =>
        Number.isFinite(v[key as keyof PropertyFacts]) &&
        Number(v[key as keyof PropertyFacts]) >= 0,
    )
  )
    return false;
  return (
    v.price > 0 &&
    v.area > 0 &&
    v.buildingRatio <= 100 &&
    Number.isInteger(v.scale) &&
    v.scale < scales.length &&
    !!v.costs &&
    typeof v.costs === "object" &&
    !Array.isArray(v.costs) &&
    Object.values(v.costs).every(
      (n) =>
        n === null || (typeof n === "number" && Number.isFinite(n) && n >= 0),
    )
  );
}
function validFinance(value: unknown): value is SharedFinance {
  if (!value || typeof value !== "object") return false;
  const v = value as SharedFinance;
  return (
    sharedFinanceKeys.every((k) => Number.isFinite(v[k]) && v[k] >= 0) &&
    (v.financeClosing===undefined||typeof v.financeClosing==='boolean') &&
    v.rate <= 20 &&
    v.years >= 1 &&
    v.years <= 50 &&
    v.vacancy <= 100 &&
    (v.bankName === undefined || typeof v.bankName === "string")
  );
}
export function normalizePortfolio(
  value: unknown,
  legacy: unknown = defaultProperty,
  referenceYear = 2026,
  legacyProjection?: ProjectionSettings,
): Portfolio {
  const migrateBuildingYear = (facts: PropertyFacts): PropertyFacts => {
    facts={...facts,propertyType:facts.propertyType??'condominium',...(facts.assessment!==undefined?{assessment:normalizeAssessment(facts.assessment)}:{})};
    if (facts.constructionYear !== undefined || facts.buildingAge === undefined)
      return facts;
    // Four-digit values entered into the old age field were intended as calendar years.
    const constructionYear =
      facts.buildingAge >= 1000
        ? facts.buildingAge
        : referenceYear - facts.buildingAge;
    if (constructionYear < 1000 || constructionYear > 9999) return facts;
    const { buildingAge, ...rest } = facts;
    return { ...rest, constructionYear };
  };
  if (value && typeof value === "object") {
    const v = value as Portfolio;
    if (
      v.version === 2 &&
      Array.isArray(v.properties) &&
      v.properties.length > 0 &&
      validFinance(v.finance) &&
      v.properties.every(
        (p) =>
          p &&
          typeof p.id === "string" &&
          p.id.length > 0 &&
          validPropertyFacts(p.facts),
      ) &&
      new Set(v.properties.map((p) => p.id)).size === v.properties.length
    ) {
      // Strip historical per-property finance fields so they cannot override shared settings.
      const companies = Array.isArray(v.managementCompanies)
        ? v.managementCompanies
            .filter(isManagementCompany)
            .filter((c, i, all) => all.findIndex((q) => q.id === c.id) === i)
            .map((c) => ({ ...c, finance: {...(c.finance??v.finance),years:Math.min(40,(c.finance??v.finance).years)} }))
        : undefined;
      const purchasePlans=normalizedPurchasePlans(v);
      const properties = v.properties.map((p) => {
        const {down,rate,years,vacancy,financeClosing,managementCompany,...storedFacts}=p.facts as Property;
        const candidate =
          p.managementCompanyId === undefined
            ? v.selectedManagementCompanyId
            : p.managementCompanyId;
        const id = companies?.some((c) => c.id === candidate)
          ? candidate
          : null;
        return {
          id: p.id,
          ...(p.forecasts?{forecasts:Object.fromEntries(forecastKeys.map(key=>[key,withoutInflation(structuredClone(normalizeProjection(p.forecasts?.[key]??p.projection??legacyProjection)))])) as Record<ForecastKey,ProjectionSettings>,selectedForecast:selectedForecast(p)}:{}),
          ...(p.projection!==undefined||legacyProjection!==undefined
            ?{projection:withoutInflation(structuredClone(normalizeProjection(p.projection??legacyProjection)))}:{}),
          facts: migrateBuildingYear(
            {...storedFacts,costs:{...storedFacts.costs}},
          ),
          ...(p.managementCompanyId !== undefined ||
          v.selectedManagementCompanyId !== undefined
            ? { managementCompanyId: id }
            : {}),
        };
      });
      return {
        version: 2,
        ...(v.railwayCatalog!==undefined?{railwayCatalog:normalizeRailwayCatalog(v.railwayCatalog)}:{}),
        repairTargets:validRepairTargets(v.repairTargets)?v.repairTargets:structuredClone(defaultRepairTargets),
        ...purchasePlans,
        nisaReturn:validNisaReturn(v.nisaReturn)?v.nisaReturn:0,
        inflation:commonInflation(v,legacyProjection),
        properties,
        finance: {
          down: v.finance.down,
          rate: v.finance.rate,
          years: Math.min(40,v.finance.years),
          ...(v.finance.financeClosing!==undefined?{financeClosing:v.finance.financeClosing}:{}),
          vacancy: v.finance.vacancy,
          ...(v.finance.yearsMode!==undefined?{yearsMode:v.finance.yearsMode}:{}),
          ...(v.finance.bankName !== undefined
            ? { bankName: v.finance.bankName }
            : {}),
        },
        selectedId: properties.some((p) => p.id === v.selectedId)
          ? v.selectedId
          : properties[0].id,
        ...(companies ? { managementCompanies: companies } : {}),
      };
    }
  }
  const p =
    validPropertyFacts(legacy) && validFinance(legacy)
      ? (legacy as Property)
      : defaultProperty;
  const { facts, finance } = splitProperty(p);
  return {
    version: 2,
    repairTargets:structuredClone(defaultRepairTargets),
    nisaReturn:validNisaReturn(legacyProjection?.nisaReturn)?legacyProjection!.nisaReturn:0,
    inflation:commonInflation(undefined,legacyProjection),
    properties: [{ id: "initial-property", facts: migrateBuildingYear(facts),
      ...(legacyProjection?{projection:withoutInflation(structuredClone(normalizeProjection(legacyProjection)))}:{}) }],
    selectedId: "initial-property",
    finance,
  };
}
export function addProperty(
  portfolio: Portfolio,
  id: string,
  duplicate = false,
): Portfolio {
  const source =
    portfolio.properties.find((p) => p.id === portfolio.selectedId) ??
    portfolio.properties[0];
  const facts = structuredClone(
    duplicate ? source.facts : {...splitProperty(defaultProperty).facts,reserveDeductible:true},
  );
  facts.name = duplicate
    ? `${facts.name}（コピー）`
    : `新しい物件 ${portfolio.properties.length + 1}`;
  return {
    ...portfolio,
    selectedId: id,
    properties: [
      ...portfolio.properties,
      {
        id,
        facts,
        ...(source.projection?{projection:structuredClone(source.projection)}:{}),
        ...(source.forecasts?{forecasts:structuredClone(source.forecasts),selectedForecast:source.selectedForecast}:{}),
        ...(duplicate
          ? {
              managementCompanyId:
                selectedManagementCompany(portfolio, source.id)?.id ?? null,
            }
          : { managementCompanyId: null }),
      },
    ],
  };
}
export function updatePortfolio(
  portfolio: Portfolio,
  key: keyof Property,
  value: Property[keyof Property],
): Portfolio {
  if (key==='financeClosing'||sharedFinanceKeys.includes(key as (typeof sharedFinanceKeys)[number])) {
    const company = selectedManagementCompany(portfolio);
    if (company)
      return {
        ...portfolio,
        managementCompanies: portfolio.managementCompanies?.map((c) =>
          c.id === company.id
            ? {
                ...c,
                finance: { ...(c.finance ?? portfolio.finance), [key]: value,...(key==="years"?{yearsMode:"manual" as const}:{}) },
              }
            : c,
        ),
      };
    return { ...portfolio, finance: { ...portfolio.finance, [key]: value,...(key==="years"?{yearsMode:"manual" as const}:{}) } };
  }
  return {
    ...portfolio,
    properties: portfolio.properties.map((p) =>
      p.id === portfolio.selectedId
        ? { ...p, facts: { ...p.facts, [key]: value } }
        : p,
    ),
  };
}
export function compareProperties(
  portfolio: Portfolio,
  profile: Profile,
  projection: ProjectionSettings,
) {
  return portfolio.properties.map((entry) => {
    const settings=propertyProjection(portfolio,entry,projection);
    const valid=ratePeriodErrors(settings).length===0;
    const property = withSharedFinance(
      entry.facts,
      portfolio.finance,
      selectedManagementCompany(portfolio, entry.id),
      settings.startYear??2026,
      portfolio.repairTargets,
    );
    const result = calculate(property, profile,settings.startYear??2026);
    const recovery = valid
      ? recoverySummary(projectCashFlow(property, settings,profile), settings)
      : null;
    return { entry, property, result, recovery, projection:settings };
  });
}

export function updatePropertyProjection(portfolio:Portfolio,projection:ProjectionSettings,fallback:ProjectionSettings=defaultProjection):Portfolio {
 const current=commonInflation(portfolio);
 return {...portfolio,nisaReturn:projection.nisaReturn??portfolio.nisaReturn??0,inflation:{managementInflation:projection.managementInflation??current.managementInflation,
  reserveInflation:projection.reserveInflation??current.reserveInflation,...((projection.inflationPeriods??current.inflationPeriods)!==undefined?{inflationPeriods:structuredClone(projection.inflationPeriods??current.inflationPeriods!)}:{})},
  properties:portfolio.properties.map(entry=>entry.id===portfolio.selectedId
  ?{...entry,projection:withoutInflation(structuredClone(projection)),forecasts:{...savedForecasts(portfolio,entry,fallback),[selectedForecast(entry)]:withoutInflation(structuredClone(projection))}}:entry)};
}

function withoutInflation(settings:ProjectionSettings):ProjectionSettings{
 const {managementInflation,reserveInflation,inflationPeriods,nisaReturn,...rest}=settings;
 return rest;
}
function commonInflation(portfolio:Portfolio|undefined,fallback?:ProjectionSettings){
 const shared=portfolio?.inflation;
 if(shared&&[shared.managementInflation,shared.reserveInflation].every(n=>Number.isFinite(n)&&n>=0&&n<=100))return {...shared,...(shared.inflationPeriods!==undefined?{inflationPeriods:structuredClone(shared.inflationPeriods)}:{})};
 const selected=portfolio?.properties.find(p=>p.id===portfolio.selectedId)??portfolio?.properties[0];
 const legacy=normalizeProjection(selected?.projection??fallback);
 return {managementInflation:legacy.managementInflation??0,reserveInflation:legacy.reserveInflation??0,...(legacy.inflationPeriods!==undefined?{inflationPeriods:structuredClone(legacy.inflationPeriods)}:{})};
}
export function propertyProjection(portfolio:Portfolio,entry:RegisteredProperty,fallback:ProjectionSettings):ProjectionSettings{
 return propertyForecasts(portfolio,entry,fallback)[selectedForecast(entry)];
}
export function selectedForecast(entry:RegisteredProperty):ForecastKey{return entry.selectedForecast==='pessimistic'?'pessimistic':'optimistic';}
export function propertyForecasts(portfolio:Portfolio,entry:RegisteredProperty,fallback:ProjectionSettings):Record<ForecastKey,ProjectionSettings>{
 const inflation=commonInflation(portfolio,fallback);
 return Object.fromEntries(forecastKeys.map(key=>[key,purchaseSettings(entry.facts,{...withoutInflation(entry.forecasts?.[key]??entry.projection??fallback),...inflation,nisaReturn:portfolio.nisaReturn??0})])) as Record<ForecastKey,ProjectionSettings>;
}
export function selectForecast(portfolio:Portfolio,key:ForecastKey,fallback:ProjectionSettings):Portfolio{
 return {...portfolio,properties:portfolio.properties.map(entry=>{
  if(entry.id!==portfolio.selectedId)return entry;
  const forecasts=savedForecasts(portfolio,entry,fallback);
  return {...entry,forecasts,selectedForecast:key,projection:structuredClone(forecasts[key])};
 })};
}
function savedForecasts(portfolio:Portfolio,entry:RegisteredProperty,fallback:ProjectionSettings){
 const values=propertyForecasts(portfolio,entry,fallback);
 return Object.fromEntries(forecastKeys.map(key=>[key,withoutInflation(structuredClone(values[key]))])) as Record<ForecastKey,ProjectionSettings>;
}
function validNisaReturn(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value)&&value>=-99&&value<=100;}

