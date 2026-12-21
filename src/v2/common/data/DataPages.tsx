"use client";
import {PurchaseConditions48Page} from '../../screens/48-purchase-conditions/PurchaseConditions48Page';
import {Prepayment42DataPage} from "../../screens/42-prepayment/Prepayment42DataPage";
import {PlanProperty41DataPage} from "../../screens/41-plan-property/PlanProperty41Page";
import {PlanManagement40DataPage} from "../../screens/40-plan-management/PlanManagement40Page";
import {PropertyActions39DataPage} from "../../screens/39-property-actions/PropertyActions39Page";
import {CompareFinancing36DataPage} from "../../screens/36-financing-comparison/CompareFinancing36DataPage";
import {Depreciation29DataPage} from "../../screens/29-depreciation/Depreciation29DataPage";
import { Company32DataPage } from "../../screens/32-company-conditions/Company32DataPage";
import { OperatingBasis26DataPage } from "../../screens/26-operating-basis/OperatingBasis26DataPage";
import { Companies31DataPage } from "../../screens/31-companies/Companies31DataPage";
import { Income23Page } from "../../screens/23-income-details/Income23Page";
import { Bs20Page } from "../../screens/20-bs/Bs20Page";
import { Monthly19Page } from "../../screens/19-monthly/Monthly19Page";
import { Annual18Page } from "../../screens/18-annual/Annual18Page";
import { History46DataPage } from "../../screens/46-history/History46DataPage";
import { Finance13DataPage } from "../../screens/13-financing/Finance13DataPage";
import { CompareCashflow35DataPage } from "../../screens/35-cashflow-comparison/CompareCashflow35DataPage";
import { Export47Page } from "../../screens/47-export/Export47Page";
import { SaleBasis28Page } from "../../screens/28-sale-basis/SaleBasis28Page";
import { PropertySearchDataPage } from "../comparison/PropertySearchDataPage";
import {
  PropertyStatementDataPage,
  NisaComparisonDataPage,
} from "../financial/PropertyFinancialDataPages";
import {
  RepaymentComparisonDataPage,
  PlanStatementsDataPage,
} from "../purchase-plan/PlanResultsDataPages";
import { Contributions45Page } from "../../screens/45-contributions/Contributions45Page";
import { TaxEffects27Page } from "../../screens/27-tax-effects/TaxEffects27Page";
import { SimulationResultsDataPage } from "../../screens/01-property-results/SimulationResultsDataPage";

import { TimelinePage } from "../../screens/17-timeline/TimelinePage";
import { PurchasePlan04Page } from "../../screens/04-purchase-plan/PurchasePlan04Page";
import type { ReactNode } from "react";
import { ForecastDataPage, ModelDataPage } from "../forms/ForecastDataPage";
import { PurchaseDataPage } from "../purchase-plan/PurchaseDataPage";
import { PropertyListDataPage, SavedResultsPage } from "./PropertyListDataPage";
import { useData, DataToolbar, PageDataControls } from "./DataContext";
import { PropertyDataPage } from "../forms/PropertyDataPage";
import {
  FinanceDataPage,
  CompanyDataPage,
  CommonDataPage,
} from "../forms/SharedDataPages";
import { AssessmentDataPage } from "../../screens/14-assessment/AssessmentDataPage";
import { MaintenanceDataPage, MasterDataPage } from "../maintenance/MaintenanceDataPage";
export function DataPages({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const c = useData();
  let page: ReactNode = children;
  if (c.loaded && c.data) {
    if (path === "/v2") page = <SimulationResultsDataPage />;
    else if(path==='/v2/purchase-conditions')page=<PurchaseConditions48Page/>;
    else if (path === "/v2/operating-basis")
      page = <OperatingBasis26DataPage />;
    else if (path === "/v2/income-details") page = <Income23Page />;
    else if (path === "/v2/monthly") page = <Monthly19Page />;
    else if (path === "/v2/annual") page = <Annual18Page />;
    else if (path === "/v2/bs") page = <Bs20Page />;
    else if (path === "/v2/pl" || path === "/v2/cf")
      page = (
        <PropertyStatementDataPage kind={path.slice(4) as "bs" | "pl" | "cf"} />
      );
    else if (path === "/v2/nisa") page = <NisaComparisonDataPage />;
    else if (path === "/v2/compare/financing") page = <CompareFinancing36DataPage />;
    else if (path === "/v2/compare/settings" || path === "/v2/compare")
      page = <PropertySearchDataPage settings={path.endsWith("/settings")} />;
    else if (path === "/v2/purchase-plan/repayment-comparison")
      page = <RepaymentComparisonDataPage />;
    else if (path === "/v2/purchase-plan/statements")
      page = <PlanStatementsDataPage />;
    else if (path === "/v2/purchase-plan/history") page = <History46DataPage />;
    else if (path === "/v2/purchase-plan/contributions")
      page = <Contributions45Page preview={false} />;
    else if (path === "/v2/export") page = <Export47Page preview={false} />;
    else if (path === "/v2/sale-basis")
      page = <SaleBasis28Page preview={false} />;
    else if (path === "/v2/tax-effects")
      page = <TaxEffects27Page preview={false} />;
    else if (path === "/v2/timeline") page = <TimelinePage preview={false} />;
    else if (path === "/v2/conditions") page = <PropertyDataPage />;
    else if (path === "/v2/depreciation")
      page = <Depreciation29DataPage />;
    else if (path === "/v2/renewal-costs")
      page = <PropertyDataPage part="renewal" />;
    else if (path === "/v2/financing") page = <Finance13DataPage />;
    else if (path === "/v2/finance-conditions") page = <FinanceDataPage />;
    else if (path === "/v2/companies") page = <Companies31DataPage />;
    else if (path === "/v2/companies/edit") page = <Company32DataPage />;
    else if (path === "/v2/settings") page = <CommonDataPage />;
    else if (path === "/v2/assessment") page = <AssessmentDataPage />;
    else if (path === "/v2/maintenance") page = <MaintenanceDataPage />;
    else if (path === "/v2/settings/maintenance-master")
      page = <MasterDataPage />;
    else if (path === "/v2/scenario-settings") page = <ForecastDataPage />;
    else if (path.startsWith("/v2/sale-reference")) page = <ModelDataPage />;
    else if (path === "/v2/purchase-plan") page = <PurchasePlan04Page />;
    else if (path === "/v2/purchase-plan/property") page = <PlanProperty41DataPage />;
    else if (path === "/v2/purchase-plan/plans")
      page = <PlanManagement40DataPage />;
    else if (path === "/v2/purchase-plan/transfers")
      page = <Prepayment42DataPage />;
    else if (path === "/v2/compare/cashflow")
      page = <CompareCashflow35DataPage />;
    else if (path === "/v2/property-actions") page = <PropertyActions39DataPage />;
    else if (path.startsWith("/v2/compare"))
      page = <PropertyListDataPage />;
    else if (path !== "/v2/help") page = <SavedResultsPage path={path} />;
  }
  return (
    <>
      {!c.data && <DataToolbar />}
      {c.loaded && c.data && (
        <div
          key={`${c.data.portfolio.selectedId}:${c.revision}:${path}`}
          data-connected-page
        >
          {page}
          {path !== "/v2" &&
            path !== "/v2/purchase-plan" &&
            path !== "/v2/companies" &&
            path !== "/v2/companies/edit" &&
            path !== "/v2/operating-basis" && <PageDataControls />}
        </div>
      )}
    </>
  );
}




