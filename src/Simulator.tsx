import {MoneySummary} from './MoneySummary';
import {monthlyMoneyEstimate,confirmedOperatingCosts} from './moneyClassification';
import {CostIncreaseRiskFields} from './CostIncreaseRiskFields';
import {VacancyRiskFields} from './VacancyRiskFields';
import {ReserveContributionPlanEditor} from './ReserveContributionPlanEditor';
import {useLegacyStorageSync} from './useLegacyStorageSync';
import {MansionPropertyFields} from './MansionPropertyFields';
import {RenewalFields} from './RenewalFields';
import {LandBasicFields,BuildingAllocationFields,BuildingAllocationNote} from './BuildingAllocationFields';
import {PurchasePlanToolbar} from './PurchasePlanToolbar';
import {purchasePlansFor,selectedPurchasePlan,storePurchasePlans} from './purchasePlan';
import {RepairTargetPlanEditor} from './RepairTargetPlanEditor';
import {RepairWarrantyEditor,RepairWarrantyChoice} from './RepairWarrantyEditor';
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {PdfExportDialog} from './PdfExportDialog';
import type {ReportOptions} from './reportData';
import type {YieldPreview} from './grossYield';
import {ForecastSwitch} from './ForecastSwitch';
import {MultiInvestmentView} from './MultiInvestmentView';
import type {PurchasePlan} from './purchasePlan';
import {oppositeForecast,forecastKeys,type ForecastKey} from './forecasts';
import {DeferredCalculationPanel} from './DeferredCalculationPanel';

import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Download,
  FileText,
  Info,
  Landmark,
  Layers3,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react";
import {
  calculate,
  operatingCosts,
  acquisitionTaxEstimates,
  initialCash,
  defaultProfile,
  defaultProperty,
  scales,
  normalizeProfile,
  deductionTotals,
  type Profile,
  type Property,
} from "./calculator";
import { DeductionEditor } from "./DeductionEditor";

import { Projection } from "./Projection";
import { PeriodicExpenses } from "./PeriodicExpenses";
import {monthlyMoneyFlow} from './periodCosts';
import { ManagementCompanyEditor } from "./ManagementCompanyEditor";
import { RepairPlanEditor } from './RepairPlanEditor';
import {PropertyAssessmentEditor,PropertyAmenitiesEditor} from './PropertyAssessmentEditor';
import {LoanSaleTable} from './LoanSaleTableView';
import {applyLoanSaleScenario} from './loanSaleTable';
import { repairPlan } from './repairPlan';
import { GrossYield } from "./GrossYieldCalculator";
import { PropertyList } from "./PropertyList";
import { PropertyToolbar } from "./PropertyToolbar";
import { BuildingFields, BuildingDepreciation, BuildingUnitCountField, BuildingSizeFields, OptionalYears } from "./BuildingDetails";
import {latestBirthYear} from './ageLabels';
import {buildingScale} from './buildingScale';
import {
  addProperty,
  compareProperties,
  normalizePortfolio,
  propertyLink,
  updatePortfolio,
  updatePropertyProjection,
  propertyProjection,
  propertyForecasts,selectedForecast,selectForecast,
  withSharedFinance,
  selectedManagementCompany,
  type RegisteredProperty,
} from "./portfolio";
import {
  defaultProjection,
  normalizeProjection,
  projectCashFlow,
  recoverySummary,
  ratePeriodErrors,
  type ProjectionSettings,
} from "./calculator";
const yen = (n: number) => Math.round(n).toLocaleString("ja-JP");
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${yen(Math.abs(n))}`;
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return fallback;
    for (const k of Object.keys(fallback as object)) {
      const sample = (fallback as any)[k];
      if (typeof sample === "number" && (!Number.isFinite(v[k]) || v[k] < 0))
        return fallback;
      if (typeof sample === "string" && typeof v[k] !== "string")
        return fallback;
      if (typeof sample === "boolean" && typeof v[k] !== "boolean")
        return fallback;
    }
    return { ...fallback, ...v };
  } catch {
    return fallback;
  }
}
function Field({
  label,
  value,
  onChange,
  unit,
  min = 0,
  max = 100000000,
  step = 1,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = e.target.valueAsNumber;
            if (Number.isFinite(v) && v >= min && v <= max) onChange(v);
          }}
          onBlur={() => setDraft(String(value))}
        />
        {unit && <em>{unit}</em>}
      </div>
      {hint && <small>{hint}</small>}
    </label>
  );
}
const simulationViews = [
  {
    id: "property",
    label: "物件・運営費用",
    description: "物件の基本情報と毎月の費用",
  },
  {
    id: "finance",
    label: "委託先・ローン・税金",
    description: "会社ごとの費用・融資条件・空室率",
  },
  {
    id: "results",
    label: "シミュレーション結果",
    description: "物件ごとの条件で収支・売却を比較",
  },
  {id:"yield",label:"表面利回り",description:"価格・賃料を連動して計算"},
  {id:"loan-sale",label:"ローン返済・売却比較",description:"返済表と売却価格別の残金"},
] as const;
type SimulationView = (typeof simulationViews)[number]["id"];

export default function App() {
  const [pdfOpen,setPdfOpen]=useState(false),[pdfBusy,setPdfBusy]=useState(false),[pdfError,setPdfError]=useState(''),[pdfProgress,setPdfProgress]=useState('');
  const yieldPreviews=useRef<Record<string,YieldPreview>>({});
  const [simulationView, setSimulationView] =
    useState<SimulationView>("property");
  const simulationViewIndex=simulationViews.findIndex(v=>v.id===simulationView);
  const changeSimulationView = (view: SimulationView) => {
    setSimulationView(view);
    document
      .getElementById("simulation-tabs")
      ?.scrollIntoView({ block: "start" });
  };
  const [portfolio, setPortfolio] = useState(() => {
    const stored = (key: string) => {
      try {
        return JSON.parse(localStorage.getItem(key) || "null");
      } catch {
        return null;
      }
    };
    return normalizePortfolio(
      stored("rei-portfolio-v2"),
      stored("rei-property-v1"),
      normalizeProjection(stored("rei-projection-v1")).startYear??2026,
      normalizeProjection(stored("rei-projection-v1")),
    );
  });
  const [removed, setRemoved] = useState<{
    entry: RegisteredProperty;
    index: number;
  } | null>(null);
  const [profile, setProfile] = useState<Profile>(() =>
    normalizeProfile(read("rei-profile-v1", defaultProfile)),
  );
  const [draft, setDraft] = useState(profile);
  const [tab, setTab] = useState("simulate"),
    [modal, setModal] = useState(false),
    [help, setHelp] = useState(false),
    [toast, setToast] = useState(""),
    [saveError, setSaveError] = useState(false);
  const [resultMode, setResultMode] = useState("month");
  const [commonProjection, setCommonProjection] = useState<ProjectionSettings>(() => {
    try {
      return normalizeProjection(
        JSON.parse(localStorage.getItem("rei-projection-v1") || "null"),
      );
    } catch {
      return { ...defaultProjection };
    }
  });
  const active =
    portfolio.properties.find((x) => x.id === portfolio.selectedId) ??
    portfolio.properties[0];
  useEffect(()=>{
    if(!portfolio.inflation)setPortfolio(prev=>normalizePortfolio(prev,undefined,commonProjection.startYear??2026,commonProjection));
  },[portfolio.inflation,commonProjection]);
  const projection=useMemo(()=>propertyProjection(portfolio,active,commonProjection),[portfolio,active,commonProjection]);
  const forecast=selectedForecast(active);
  const defaultPurchasePlan=useMemo<PurchasePlan>(()=>({forecast,items:[{propertyId:active.id,year:projection.startYear??2026,month:1,initialCash:null}]}),[forecast,active.id,projection.startYear]);
  const savedPurchasePlans=useMemo(()=>purchasePlansFor(portfolio,defaultPurchasePlan),[portfolio,defaultPurchasePlan]);
  const selectedPlan=savedPurchasePlans.find(p=>p.id===portfolio.selectedPurchasePlanId)??savedPurchasePlans[0];
  const purchasePlan=selectedPlan.plan;
  const setPurchasePlan=useCallback((plan:PurchasePlan)=>setPortfolio(prev=>{const selected=selectedPurchasePlan(prev,defaultPurchasePlan);return storePurchasePlans(prev,purchasePlansFor(prev,defaultPurchasePlan).map(p=>p.id===selected.id?{...p,plan}:p),selected.id);}),[defaultPurchasePlan]);
  const selectPurchasePlan=(id:string)=>setPortfolio(prev=>storePurchasePlans(prev,purchasePlansFor(prev,defaultPurchasePlan),id));
  const renamePurchasePlan=(name:string)=>setPortfolio(prev=>{const selected=selectedPurchasePlan(prev,defaultPurchasePlan);return storePurchasePlans(prev,purchasePlansFor(prev,defaultPurchasePlan).map(p=>p.id===selected.id?{...p,name}:p),selected.id);});
  const addPurchasePlan=(duplicate=false)=>setPortfolio(prev=>{const plans=purchasePlansFor(prev,defaultPurchasePlan);if(plans.length>=100)return prev;const selected=selectedPurchasePlan(prev,defaultPurchasePlan),id=crypto.randomUUID();return storePurchasePlans(prev,[...plans,{id,name:duplicate?`${selected.name.slice(0,195)}（コピー）`:`購入プラン${plans.length+1}`,plan:structuredClone(duplicate?selected.plan:defaultPurchasePlan)}],id);});
  const deletePurchasePlan=()=>setPortfolio(prev=>{const plans=purchasePlansFor(prev,defaultPurchasePlan);if(plans.length<=1)return prev;const selected=selectedPurchasePlan(prev,defaultPurchasePlan);return storePurchasePlans(prev,plans.filter(p=>p.id!==selected.id),plans.find(p=>p.id!==selected.id)!.id);});
  const forecasts=useMemo(()=>propertyForecasts(portfolio,active,commonProjection),[portfolio,active,commonProjection]);
  const changeForecast=useCallback((key:ForecastKey)=>setPortfolio(prev=>selectForecast(prev,key,commonProjection)),[commonProjection]);
  const setProjection=useCallback((value:ProjectionSettings)=>setPortfolio(prev=>updatePropertyProjection(prev,value,commonProjection)),[commonProjection]);
  const company=selectedManagementCompany(portfolio);
  const p = useMemo(()=>withSharedFinance(active.facts,portfolio.finance,company,projection.startYear??2026,portfolio.repairTargets),[active.facts,portfolio.finance,company,projection.startYear,portfolio.repairTargets]);
  const r=useMemo(()=>calculate(p,profile,projection.startYear??2026),[p,profile,projection.startYear]);
  const taxYears=useMemo(()=>acquisitionTaxEstimates(p,profile,projection.startYear??2026),[p,profile,projection.startYear]);
  const repairMonthly=useMemo(()=>simulationView==='results'?repairPlan(p,projection.startYear??2026,projection.horizon,Math.min(projection.horizon*12,projection.saleAfterMonths??projection.horizon*12)).initialMonthly:0,[simulationView,p,projection]);
  const peer=useMemo(()=>({property:withSharedFinance(active.facts,portfolio.finance,company,forecasts[oppositeForecast(forecast)].startYear??2026,portfolio.repairTargets),settings:forecasts[oppositeForecast(forecast)]}),[active.facts,portfolio.finance,company,forecasts,forecast,portfolio.repairTargets]);
  const projectionPanel=useMemo(()=><Projection key={active.id} property={p} settings={projection} profile={profile} onChange={setProjection} forecast={forecast} peer={peer} onForecastChange={changeForecast}/>,[active.id,p,projection,profile,setProjection,forecast,peer,changeForecast]);
  const calculationRevision=useMemo(()=>({property:p,settings:projection,profile,forecasts}),[p,projection,profile,forecasts]);
  const comparisonRevision=useMemo(()=>({portfolio,profile,commonProjection}),[portfolio,profile,commonProjection]);
  const moneyFlow=monthlyMoneyFlow(r.cf,r.costs.tax,r.costs.insurance,repairMonthly);
  const reserveScale=buildingScale(p);
  const update = (key: keyof Property, value: Property[keyof Property]) =>
    setPortfolio((prev) => updatePortfolio(prev, key, value));
  const selectProperty = (id: string, results = false) => {
    setPortfolio((prev) => ({ ...prev, selectedId: id }));
    setSimulationView(results ? "results" : "property");
    setTab("simulate");
  };
  const registerProperty = (duplicate = false) => {
    const id = crypto.randomUUID();
    setPortfolio((prev) => addProperty(prev, id, duplicate));
    setSimulationView("property");
    setTab("simulate");
    setToast(duplicate ? "物件を複製しました" : "新しい物件を登録しました");
  };
  const deleteProperty = (id: string) => {
    if (portfolio.properties.length <= 1) return;
    const index = portfolio.properties.findIndex((p) => p.id === id);
    if (index < 0) return;
    setRemoved({ entry: portfolio.properties[index], index });
    setPortfolio((prev) => {
      const properties = prev.properties.filter((p) => p.id !== id);
      return {
        ...prev,
        properties,
        selectedId: prev.selectedId === id ? properties[0].id : prev.selectedId,
      };
    });
  };
  const undoDelete = () => {
    if (!removed) return;
    setPortfolio((prev) => {
      const properties = [...prev.properties];
      properties.splice(
        Math.min(removed.index, properties.length),
        0,
        removed.entry,
      );
      return { ...prev, properties };
    });
    setRemoved(null);
  };
  const storageSync=useLegacyStorageSync({portfolio,profile,projection:commonProjection},next=>{setPortfolio(next.portfolio);setProfile(next.profile);setCommonProjection(next.projection);},()=>setSaveError(true));
  useEffect(() => {
    const save=()=>{
    try {
      const next=storageSync.beforeSave();if(!next)return;
      localStorage.setItem("rei-projection-v1", JSON.stringify(next.projection));
      localStorage.setItem("rei-portfolio-v2", JSON.stringify(next.portfolio));
      localStorage.setItem("rei-profile-v1", JSON.stringify(next.profile));
      storageSync.saved(next);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
    };
    const timer=window.setTimeout(save,350);
    const hidden=()=>{if(document.visibilityState==='hidden')save();};
    window.addEventListener('pagehide',save);
    document.addEventListener('visibilitychange',hidden);
    return ()=>{clearTimeout(timer);window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',hidden);};
  }, [portfolio, profile, commonProjection]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal(false);
        setHelp(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!modal && !help) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    const controls = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button,input,select,a[href],[tabindex="0"]',
        ) ?? [],
      );
    controls()[0]?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const all = controls(),
        first = all[0],
        last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [modal, help]);
  function exportData() {
    const comparison = compareProperties(portfolio, profile, commonProjection);
    const blob = new Blob(
      [
        JSON.stringify(
          { portfolio, profile, projection: {...commonProjection,...portfolio.inflation,nisaReturn:portfolio.nisaReturn??0}, comparison, version: 2 },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rei-properties.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setToast("登録物件・共通条件・計算結果を書き出しました");
  }
  const openSettings = () => {
    setDraft(profile);
    setModal(true);
  };
  const exportPdf=async(options:ReportOptions)=>{
    const printWindow=window.open('','_blank');
    if(!printWindow){setPdfError('印刷画面を開けませんでした。このサイトのポップアップを許可して、もう一度お試しください。');return;}
    printWindow.opener=null;
    printWindow.document.write('<!doctype html><html lang="ja"><meta charset="utf-8"><title>PDFを準備しています</title><body><p>最新の入力データで再計算しています…</p></body></html>');
    printWindow.document.close();
    setPdfBusy(true);setPdfError('');
    const snapshot=structuredClone({portfolio,profile,projection:commonProjection,previews:yieldPreviews.current});
    try{
      const [{validateReport,reportPropertyIds,calculatePropertyReport},{renderForecastReports,renderPurchasePlanReports,reportDocument,escapeReport}]=await Promise.all([import('./reportData'),import('./reportHtml')]);
      validateReport(snapshot,options);
      const ids=reportPropertyIds(snapshot,options),parts:string[]=[];
      const created=new Intl.DateTimeFormat('ja-JP',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Tokyo'}).format(new Date());
      for(let i=0;i<ids.length;i++){
        if(printWindow.closed)throw new Error('印刷画面が閉じられたため、PDF出力を中止しました。');
        const progress=`最新データで再計算中… ${i+1} / ${ids.length}件`;
        setPdfProgress(progress);printWindow.document.body.innerHTML=`<p>${escapeReport(progress)}</p>`;
        await new Promise(resolve=>setTimeout(resolve,0));
        const reports=forecastKeys.map(key=>calculatePropertyReport(snapshot,ids[i],key));
        parts.push(renderForecastReports(reports,options,created));
      }
      if(snapshot.portfolio.purchasePlan?.items.length){
        setPdfProgress('複数物件の購入計画を再計算しています…');await new Promise(resolve=>setTimeout(resolve,0));
        const {multiInvestment}=await import('./multiInvestment');
        const plans=forecastKeys.map(forecast=>multiInvestment(snapshot.portfolio,snapshot.profile,snapshot.projection,{...snapshot.portfolio.purchasePlan!,forecast}));
        const selectedName=snapshot.portfolio.purchasePlans?.find(p=>p.id===snapshot.portfolio.selectedPurchasePlanId)?.name;
        parts.push(renderPurchasePlanReports(plans,options,selectedName));
      }
      setPdfProgress('計算完了。印刷用レイアウトを準備しています…');
      printWindow.document.open();
      printWindow.document.write(reportDocument(parts,`${ids.length===1?snapshot.portfolio.properties.find(p=>p.id===ids[0])?.facts.name:'登録物件'}_投資シミュレーション`));
      printWindow.document.close();
      await printWindow.document.fonts.ready;
      await new Promise<void>(resolve=>window.setTimeout(resolve,100));
      if(printWindow.closed)throw new Error('印刷画面が閉じられました。');
      printWindow.focus();printWindow.print();setPdfOpen(false);setToast('最新データで再計算し、PDF保存用の印刷画面を開きました');
    }catch(error){
      const message=error instanceof Error?error.message:'PDF出力に失敗しました。';setPdfError(message);
      if(!printWindow.closed)printWindow.close();
    }finally{setPdfBusy(false);setPdfProgress('');}
  };
  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="REI ホーム">
          <span className="brand-symbol">
            <Building2 size={23} />
          </span>
          rei<span className="brand-dot">.</span>
        </a>
        <div className="brand-sub">REAL ESTATE INSIGHT</div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          <button
            className={tab === "simulate" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("simulate")}
          >
            <Calculator size={19} />
            シミュレーション
            <span className="nav-dot" />
          </button>
          <button id="nav-multi-purchase" className={tab==='purchase'?'nav-item active':'nav-item'} aria-current={tab==='purchase'?'page':undefined} onClick={()=>setTab('purchase')}>
            <ChartNoAxesCombined size={19}/>複数物件・購入計画
          </button>
          <button
            className={tab === "compare" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("compare")}
          >
            <Layers3 size={19} />
            登録物件一覧
            <span className="nav-count">{portfolio.properties.length}</span>
          </button>
          <button id="nav-repair-targets" className={tab==='repair-targets'?'nav-item active':'nav-item'} aria-current={tab==='repair-targets'?'page':undefined} onClick={()=>setTab('repair-targets')}><Settings2 size={19}/>メンテ対象の計画</button>
          <button className="nav-item" onClick={openSettings}>
            <Settings2 size={19} />
            収入・税金の設定
          </button>
        </nav>
        <div className="side-tip">
          <div className="tip-icon">
            <ChartNoAxesCombined size={21} />
          </div>
          <h3>数字から、納得の投資へ。</h3>
          <p>
            小さな条件の違いが、
            <br />
            将来のキャッシュフローを変えます。
          </p>
          <button onClick={() => setHelp(true)}>
            試算の考え方を見る <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <ShieldCheck size={15} />
          <span>データはこのブラウザに保存</span>
          <div className="version">
            REI SIMULATOR <span>v1.0</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <div className="breadcrumb">
            ワークスペース <span>/</span>{" "}
            <strong>
              {tab === "simulate" ? "シミュレーション" : tab==='repair-targets'?'メンテ対象の計画':tab==='purchase'?'複数物件・購入計画':"登録物件一覧"}
            </strong>
          </div>
          <div className="header-right">
            <span className="local-state">
              <i />
              {saveError ? "保存できません" : "自動保存中"}
            </span>
            <button
              className="icon-button"
              aria-label="ヘルプ"
              onClick={() => setHelp(true)}
            >
              <CircleHelp size={19} />
            </button>
            <button
              className="avatar"
              onClick={openSettings}
              aria-label="収入設定を開く"
            >
              U
            </button>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">INVESTMENT SIMULATOR</div>
              <h1 id="workspace-page-title">
                {tab === "simulate"
                  ? "この物件の、これからを。"
                  : tab==='repair-targets'?'メンテ対象の計画':tab==='purchase'?'複数物件の購入計画':"物件を並べて、見えてくる。"}
              </h1>
              <p>
                {tab === "simulate"
                  ? "収入と支出を整理して、不動産投資の収益性をシミュレーション。"
                  : tab==='repair-targets'?'全物件共通のメンテ対象・時期・単価を、初期設定として登録します。':tab==='purchase'?'購入時期と自己負担を変えて、複数物件の収支をシミュレーション。':"同じローン・試算条件で、物件ごとの収益性を比較。"}
              </p>
            </div>
            <div className="report-export-buttons"><button className="outline-button purchase-mobile-link" onClick={()=>setTab(tab==='purchase'?'simulate':'purchase')}>{tab==='purchase'?'シミュレーションへ':'複数物件・購入計画'}</button><button className="outline-button" onClick={()=>{setPdfError('');setPdfOpen(true);}}><FileText size={16}/>PDF出力</button><button className="outline-button export" onClick={exportData}>
              <Download size={16} />
              試算を書き出す
            </button></div>
          </div>
          {!profile.saved && (
            <div className="profile-banner">
              <span className="banner-icon">
                <Wallet size={19} />
              </span>
              <div>
                <strong>
                  あなたの収入を設定すると、税金の試算がもっと身近に。
                </strong>
                <span>現在はサンプル年収700万円で計算しています。</span>
              </div>
              <button onClick={openSettings}>
                収入を設定 <ArrowRight size={16} />
              </button>
            </div>
          )}
          {removed && (
            <div className="property-undo" role="status">
              <span>
                「{removed.entry.facts.name || "名称未設定"}」を削除しました。
              </span>
              <button className="text-link" onClick={undoDelete}>
                元に戻す
              </button>
              <button
                className="text-link"
                onClick={() => setRemoved(null)}
                aria-label="削除の通知を閉じる"
              >
                閉じる
              </button>
            </div>
          )}
          {tab === 'repair-targets'?<RepairTargetPlanEditor targets={portfolio.repairTargets??[]} onTargets={repairTargets=>setPortfolio(prev=>({...prev,repairTargets}))} onBack={()=>{setTab('simulate');setSimulationView('finance');}}/>:tab === 'purchase'?<section id="view-panel-multi-purchase" aria-labelledby="workspace-page-title"><PurchasePlanToolbar plans={savedPurchasePlans} selectedId={selectedPlan.id} onSelect={selectPurchasePlan} onRename={renamePurchasePlan} onAdd={()=>addPurchasePlan()} onDuplicate={()=>addPurchasePlan(true)} onDelete={deletePurchasePlan}/><MultiInvestmentView key={selectedPlan.id} portfolio={portfolio} profile={profile} fallback={commonProjection} plan={purchasePlan} onChange={setPurchasePlan} onOpenProperty={id=>selectProperty(id,true)}/></section>:tab === "simulate" ? (
            <>
              <PropertyToolbar
                portfolio={portfolio}
                onSelect={(id) =>
                  setPortfolio((prev) => ({ ...prev, selectedId: id }))
                }
                onAdd={() => registerProperty()}
                onDuplicate={() => registerProperty(true)}
                onList={() => setTab("compare")}
              />
              <p className="shared-conditions-note">
                ①は物件情報、②は物件に紐づく委託会社の費用・ローン・空室率です。③の試算条件は物件ごとに保存します。年収・税金の設定は全物件共通です。
              </p>
              <div
                className="simulation-tabs"
                id="simulation-tabs"
                role="tablist"
                aria-label="シミュレーションの画面"
              >
                {simulationViews.map((view, index) => (
                  <button
                    key={view.id}
                    type="button"
                    id={`view-tab-${view.id}`}
                    role="tab"
                    aria-selected={simulationView === view.id}
                    aria-controls={`view-panel-${view.id}`}
                    tabIndex={simulationView === view.id ? 0 : -1}
                    onClick={() => setSimulationView(view.id)}
                    onKeyDown={(e) => {
                      const offset =
                        e.key === "ArrowRight"
                          ? 1
                          : e.key === "ArrowLeft"
                            ? -1
                            : 0;
                      const next =
                        e.key === "Home"
                          ? 0
                          : e.key === "End"
                            ? simulationViews.length-1
                            : offset
                              ? (index + offset + simulationViews.length) % simulationViews.length
                              : -1;
                      if (next >= 0) {
                        e.preventDefault();
                        setSimulationView(simulationViews[next].id);
                        document
                          .getElementById(
                            `view-tab-${simulationViews[next].id}`,
                          )
                          ?.focus();
                      }
                    }}
                  >
                    <span className="simulation-tab-number">{index + 1}</span>
                    <span>
                      <strong>{view.label}</strong>
                      <small>{view.description}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                id="view-panel-property"
                aria-labelledby="view-tab-property"
                hidden={simulationView !== "property"}
                tabIndex={0}
                className="simulation-panel"
              >
                <div className="simulation-input-grid property-input-grid">
                  <div className="property-input-column property-input-left">
                  <section className="card property-card">
                    <div className="section-title">
                      <span className="section-icon">
                        <Building2 size={19} />
                      </span>
                      <h2>物件の基本情報</h2>
                      <a className="outline-button property-v2-link" href="/v2/conditions" target="_blank" rel="noopener noreferrer" onClick={event=>{
                        try {
                          const next=storageSync.beforeSave();
                          if(!next){event.preventDefault();return;}
                          localStorage.setItem("rei-projection-v1",JSON.stringify(next.projection));
                          localStorage.setItem("rei-portfolio-v2",JSON.stringify(next.portfolio));
                          localStorage.setItem("rei-profile-v1",JSON.stringify(next.profile));
                          storageSync.saved(next);
                          setSaveError(false);
                        }catch{event.preventDefault();setSaveError(true);}
                      }}>新画面で比較 ↗</a>
                      <span className="section-no">01</span>
                    </div>
                    <label className="field property-name">
                      <span>
                        物件名 <small>任意</small>
                      </span>
                      <input
                        value={p.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="物件名を入力"
                        maxLength={100}
                      />
                    </label>
                    <label className="field property-url">
                      <span>
                        物件情報のURL <small>任意・掲載元との紐づけ</small>
                      </span>
                      <input
                        type="url"
                        inputMode="url"
                        value={p.url ?? ""}
                        onChange={(e) => update("url", e.target.value)}
                        placeholder="https://example.com/property/..."
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                      />
                      {p.url && !propertyLink(p.url) && (
                        <small className="url-validation">
                          http:// または https://
                          で始まるURLを入力してください。
                        </small>
                      )}
                    </label>
                    {propertyLink(p.url) && (
                      <a
                        className="property-source-link"
                        href={propertyLink(p.url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        掲載元の物件情報を開く <ArrowUpRight size={14} />
                      </a>
                    )}
                    <div className="form-grid">
                      <label className="field"><span>物件種別</span><select value={p.propertyType??'condominium'} onChange={e=>{update('propertyType',e.target.value as Property['propertyType']);if(e.target.value==='apartmentBuilding'&&p.unitCount===undefined)update('unitCount',1);}}><option value="condominium">区分マンション</option><option value="apartmentBuilding">一棟アパート</option></select></label>
                      {p.propertyType==='apartmentBuilding'&&<Field label="戸数" value={p.unitCount??1} onChange={v=>{if(Number.isInteger(v))update('unitCount',v);}} unit="戸" min={1} max={10000} step={1}/>}
                      {p.propertyType!=='apartmentBuilding'&&<BuildingUnitCountField property={p} onChange={v=>update('unitCount',v)}/>}
                      <Field
                        label="物件の販売価格"
                        value={p.price}
                        onChange={(v) => update("price", v)}
                        unit="万円"
                        min={1}
                        max={1000000}
                      />
                      <Field
                        label={p.propertyType==='apartmentBuilding'?'月額家賃（全戸合計・満室時）':'月額家賃'}
                        value={p.rent}
                        onChange={(v) => update("rent", v)}
                        unit="円 / 月"
                        max={10000000}
                      />
                      <Field
                        label="専有面積"
                        value={p.area}
                        onChange={(v) => update("area", v)}
                        unit="㎡"
                        min={1}
                        max={10000}
                        step={0.1}
                      />
                      <LandBasicFields property={p} onChange={update}/>
                      <label className="field">
                        <span>間取り</span>
                        <div className="select-wrap">
                          <select
                            value={p.layout}
                            onChange={(e) => update("layout", e.target.value)}
                          >
                            {[
                              "1R",
                              "1K",
                              "1DK",
                              "1LDK",
                              "2K",
                              "2DK",
                              "2LDK",
                              "3LDK",
                              "4LDK以上",
                            ].map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                          <ChevronDown size={15} />
                        </div>
                      </label>
                    </div>
                    {p.propertyType==='apartmentBuilding'&&<p className="fine-print">家賃・運営費用は一棟全体の合計金額を入力してください。戸数は物件情報として保存し、入力金額に戸数を掛ける計算は行いません。</p>}
                    <BuildingFields property={p} referenceYear={projection.startYear??2026} onChange={update}/>
                    <BuildingSizeFields property={p} onChange={update}/>
                    <MansionPropertyFields property={p} onChange={update}/>
                    <RenewalFields property={p} onChange={update}/><VacancyRiskFields property={p} onChange={v=>update("vacancyRiskEnabled",v)}/>
                    <div className="property-yields">
                    <div className="yield-strip">
                      <span>
                        表面利回り <Info size={13} />
                      </span>
                      <strong>
                        {r.yield.toFixed(2)}
                        <small>%</small>
                      </strong>
                      <span className="yield-caption">
                        年間満室家賃 ÷ 販売価格
                      </span>
                    </div>
                    <div className="yield-strip full-occupancy-net-yield"><span>NET利回り <Info size={13}/></span><strong className={r.fullOccupancyNetYield<0?"negative-text":""}>{r.fullOccupancyNetYield.toFixed(2)}<small>%</small></strong><span className="yield-caption">（年間満室家賃 − 年間運営費）÷ 販売価格<br/>年間運営費＝（月額管理費＋月額修繕積立金＋月額その他費用）×12</span></div>
                    <div className="yield-strip net-yield"><span>実質利回り <Info size={13}/></span><strong className={r.netYield<0?"negative-text":""}>{r.netYield.toFixed(2)}<small>%</small></strong><span className="yield-caption">（空室反映後の年間家賃 − 年間運営費）÷（販売価格＋購入諸費用＋不動産取得税）</span></div>
                    </div>
                    <p className="fine-print">実質利回りは登録家賃・空室率・月額運営費の年換算を基準とします。管理費・修繕積立金・管理委託費・税理士費用・保険・固定資産税・故障保証料・その他費用を含みます。ローン返済・減価償却・本業の税効果・更新料・臨時のメンテ費・内部メンテ積立は含みません。購入諸費用は借入に組み込んだ分も含めます。</p>
                    <label className="field">
                      <span>建物全体の規模（修繕積立金の比較用）</span>
                      <select
                        value={reserveScale.index}
                        disabled={reserveScale.automatic}
                        onChange={(e) =>
                          update("scale", Number(e.target.value))
                        }
                      >
                        {scales.map((s, i) => (
                          <option key={i} value={i}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <small>{reserveScale.automatic?'地上階数・建築延床面積から自動選択しています。':'未入力の項目がある場合は、従来どおり比較区分を手動で選択できます。'}</small>
                    </label>
                  </section>
                  <section className="card property-tax-facts">
                    <div className="section-title">
                      <h2>この物件の購入費用・税務情報</h2>
                      <span className="pill">物件ごと</span>
                    </div>
                    <div className="form-grid">
                      <Field
                        label="購入諸費用（取得税を除く現金）"
                        value={p.closing}
                        onChange={(v) => update("closing", v)}
                        unit="万円"
                        hint="不動産取得税は次の欄に分けて入力"
                      />
                      <Field label="不動産取得税（初期費用）" value={p.acquisitionTax??0} onChange={v=>update('acquisitionTax',v)} unit="万円" step={0.01} hint="初期自己負担に合算。購入諸費用との二重計上に注意"/>
                      <BuildingAllocationFields property={p} onChange={update}/>
                      {(p.depreciationMode??(p.structure?"auto":"manual"))==="manual"&&(<Field
                        label="年間減価償却費"
                        value={p.depreciation}
                        onChange={(v) => update("depreciation", v)}
                        unit="円 / 年"
                        hint="手入力の年間額。償却期間が判定できる場合は終了後０円になります"
                      />)}
                    </div>
                    <BuildingAllocationNote property={p}/>
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={p.reserveDeductible}
                        onChange={(e) =>
                          update("reserveDeductible", e.target.checked)
                        }
                      />
                      修繕積立金が必要経費の要件を満たしている
                    </label>
                    <p className="fine-print">
                      新規登録時は経費算入をONにします。返還されないこと以外にも要件があるため、管理規約等で確認し、該当しない場合はOFFにしてください。現金支出には常に含みます。
                    </p>
                    <p className="fine-print">
                      購入資料・建物価額・築年数・構造など、各物件の実額に置き換えてください。
                    </p>
                    <BuildingDepreciation property={p} referenceYear={projection.startYear??2026} onChange={update}/>
                  </section>
                  </div>
                  <div className="property-input-column property-input-right">
                  <section className="card expenses-card">
                    <div className="section-title">
                      <span className="section-icon">
                        <FileText size={19} />
                      </span>
                      <h2>毎月の運営費用</h2>
                      <span className="pill">自動概算</span>
                      <span className="section-no">02</span>
                    </div>
                    <p className="section-description">
                      物件情報から概算しています。実際の金額に変更できます。
                    </p>
                    <div className="expense-list">
                      {(
                        [
                          {
                            key: "management",
                            label: "管理費",
                            detail: "管理組合へ",
                          },
                          {
                            key: "reserve",
                            label: "修繕積立金",
                            detail: "管理組合へ",
                          },
                          {
                            key: "other",
                            label: "その他の費用",
                            detail: "任意の月額予備費（退去・募集費は別管理）",
                          },
                        ] as const
                      ).map((c) => {
                        const val = c.key==="reserve"?operatingCosts(p).reserve:r.costs[c.key],
                          low =
                            c.key === "management" ? 150 : scales[reserveScale.index].low,
                          high =
                            c.key === "management" ? 350 : scales[reserveScale.index].high,
                          per = val / p.area;
                        return (
                          <div className="expense-row" key={c.key}>
                            <div>
                              <label htmlFor={c.key}>{c.label}</label>
                              <small>{c.detail}</small>
                              {c.key === "other" && <label className="other-cost-description"><span>費用の内容</span><input type="text" value={p.otherCostDescription??''} onChange={e=>update('otherCostDescription',e.target.value)} placeholder="例：設備交換の積立、見守りサービス料"/></label>}
                              {["management", "reserve"].includes(c.key) && (
                                <span
                                  className={`benchmark ${per < low ? "low" : per > high ? "high" : "normal"}`}
                                >
                                  {per < low
                                    ? "↘ 目安より低め"
                                    : per > high
                                      ? "↗ 目安より高め"
                                      : "✓ 目安の範囲内"}{" "}
                                  <span>{yen(per)}円/㎡</span>
                                </span>
                              )}
                            </div>
                            <div className="expense-input">
                              <div className="input-wrap">
                                <input
                                  id={c.key}
                                  type="number"
                                  min="0"
                                  max="10000000"
                                  value={val}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => {
                                    const v = e.target.valueAsNumber;
                                    if (
                                      Number.isFinite(v) &&
                                      v >= 0 &&
                                      v <= 10000000
                                    )
                                      update("costs", {
                                        ...p.costs,
                                        [c.key]: v,
                                      });
                                  }}
                                />
                                <em>円</em>
                              </div>
                              <button
                                onClick={() => {
                                  const costs = { ...p.costs };
                                  delete costs[c.key];
                                  update("costs", costs);
                                }}
                                title="概算値に戻す"
                                aria-label={`${c.label}を概算値に戻す`}
                              >
                                <RotateCcw size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <a href="/v2/purchase-conditions" target="_blank" rel="noopener noreferrer" className="outline-button">購入時の条件・管理費／修繕積立金の計画を入力 ↗</a><CostIncreaseRiskFields property={p} onChange={(key,v)=>update(key,v)}/>
                    <PeriodicExpenses property={p} monthlyTax={r.costs.tax} monthlyInsurance={r.costs.insurance} onChange={update}/>
                    <div className="expense-total">
                      <span>運営費用 合計</span>
                      <strong>
                        {yen(r.totalCosts)} <small>円 / 月</small>
                      </strong>
                    </div>
                    <p className="fine-print">上の合計には、別欄「管理を委託する会社ごとの費用」の管理委託費 {yen(r.costs.agency)}円／月と、税理士費用の月割り {yen(r.costs.accountant)}円／月も含みます。退去・募集・更新の１回費用は含みません。</p>
                    <details className="details">
                      <summary>
                        概算・比較目安について <ChevronDown size={14} />
                      </summary>
                      <p>
                        管理費はアプリ独自の仮定150〜350円/㎡・月（初期値220円）。地域相場の判定ではありません。修繕積立金は国交省の目安を参照し、建物規模は「物件の基本情報」で変更できます。機械式駐車場分は含みません。固定資産税等は販売価格×0.35%/年の仮置きで、課税評価額を用いた税額ではありません。
                      </p>
                    </details>
                  </section>

                  <PropertyAmenitiesEditor property={p} onChange={a=>update('assessment',a)}/>
                  </div>
                  <PropertyAssessmentEditor property={p} referenceYear={projection.startYear??2026} onChange={a=>update('assessment',a)}/>
                </div>
              </div>
              <div
                role="tabpanel"
                id="view-panel-finance"
                aria-labelledby="view-tab-finance"
                hidden={simulationView !== "finance"}
                tabIndex={0}
                className="simulation-panel"
              >
                <div className="simulation-input-grid">
                  <ManagementCompanyEditor referenceYear={projection.startYear??2026} portfolio={portfolio} property={p} legacyMonthly={r.costs.agency} onChange={setPortfolio} onLegacyFeeChange={value=>{const costs={...p.costs};if(value===null)delete costs.agency;else costs.agency=value;update('costs',costs);}}/>
                  <RepairWarrantyEditor property={p} targets={portfolio.repairTargets??[]} settings={projection} onOpenTargets={()=>setTab('repair-targets')} onUnits={units=>update('repairUnits',units)} onWarranty={w=>update('repairEnrollment',w)}/>
                  {!!p.repairEvents?.length&&<RepairPlanEditor property={{...p,repairTargets:undefined}} settings={projection} monthlyCashFlow={r.cf} onChange={events=>update('repairEvents',events)}/>}
                  <section className="card advanced-card">
                    <div className="section-title">
                      <span className="section-icon">
                        <Settings2 size={19} />
                      </span>
                      <h2>収入・税金の共通設定</h2>
                      <span className="pill">全物件共通</span>
                    </div>
                    
                    <p className="fine-print">
                      空室率は上の委託会社ごとに設定します。年収・所得控除・源泉徴収額も全物件で共通です。
                    </p>
                    <button className="outline-button" onClick={openSettings}>
                      収入・税金の設定を開く
                    </button>
                    <div className="required-note">
                      <Info size={16} />
                      <div>
                        <strong>物件によって変わる項目は①へ移しました</strong>
                        <p>
                          購入諸費用、建物割合、減価償却費、修繕積立金の経費算入要件は物件ごとに設定します。③の試算開始年・金利スケジュール・家賃上昇率・売却条件も物件ごとに設定します。
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
              <div
                role="tabpanel"
                id="view-panel-results"
                aria-labelledby="view-tab-results"
                hidden={simulationView !== "results"}
                tabIndex={0}
                className="simulation-panel"
              >
                <div className="simulation-results-grid">
                  <ForecastSwitch value={forecast} onChange={changeForecast}/>
                  <section className="result-hero">
                    <div className="result-topline">
                      <span>
                        <i /> シミュレーション結果
                      </span>
                      <span className="live-label">LIVE</span>
                    </div>
                    <div className="hero-primary">
                    <div className="result-toggle">
                      <button
                        className={resultMode === "month" ? "selected" : ""}
                        onClick={() => setResultMode("month")}
                      >
                        月次
                      </button>
                      <button
                        className={resultMode === "year" ? "selected" : ""}
                        onClick={() => setResultMode("year")}
                      >
                        年次
                      </button>
                    </div>
                    <div className="hero-caption">
                      {resultMode === "month" ? "毎月" : "年間"}
                      のキャッシュフロー <span>保険は月割換算・本業税効果を除く</span>
                    </div>
                    <div className={`hero-value ${r.cf < 0 ? "negative" : ""}`}>
                      {signed(r.cf * (resultMode === "year" ? 12 : 1))}
                      <span>
                        円{" "}
                        <small>/ {resultMode === "month" ? "月" : "年"}</small>
                      </span>
                    </div>
                    <div className="hero-sub">
                      <span className="hero-status">
                        {r.cf >= 0 ? (
                          <ArrowUpRight size={15} />
                        ) : (
                          <ArrowDownRight size={15} />
                        )}{" "}
                        {r.cf >= 0 ? "収支プラス" : "収支マイナス"}
                      </span>
                      <span>空室リスク{p.vacancyRiskEnabled===false?"なし":`${p.vacancy}％を控除`}</span>
                    </div>
                    </div>
                    <div className="hero-divider" />
                    <div className="hero-bottom">
                      <span>
                        本業の税効果を含めた年間収支（参考）
                        <small>不動産投資の収支とは分けて参考表示</small>
                      </span>
                      <strong>
                        {signed(r.annual)}
                        <small> 円</small>
                      </strong>
                    </div>
                    <svg
                      className="hero-decoration"
                      viewBox="0 0 180 100"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 95 30 73 60 82 90 45 120 55 180 0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                    </svg>
                  </section>
                  <section className="card tax-card">
                    <div className="tax-heading">
                      <span className="section-icon">
                        <Landmark size={19} />
                      </span>
                      <h2>税金の還付・軽減見込み（本業の税効果・参考）</h2>
                      <span className="pill">年額・概算</span>
                    </div>
                    <p className="fine-print">取得・賃貸開始年を初年度とした２年間の参考試算です。本業の収入・控除・源泉徴収税額は両年で共通とし、税制の年次変更は反映しません。不動産取得税は初年度だけ計上します。家賃・金利は入力値を固定します。</p>
                    {taxYears.map(({year,result:r},index)=><div key={year}>
                      <h3>{index===0?'初年度':'翌年'}（{year}年分・住民税は{year+1}年度）</h3>
                    <div className="tax-main">
                      <div className="tax-refund">
                      <span>所得税の還付増加見込み</span>
                      <strong>
                        {yen(r.refund)}
                        <small> 円 / 年</small>
                      </strong>
                      </div>
                      <div className="tax-depreciation-period">
                        <span>残り償却期間</span>
                        <strong>{!r.depreciationInfo.available || r.depreciationInfo.yearsLeft === null
                          ? "未判定"
                          : <>{r.depreciationInfo.yearsLeft}<small> 年</small></>}</strong>
                        <p>{year}年の年初時点</p>
                        {r.depreciationInfo.available && r.depreciationInfo.yearsLeft !== null && r.depreciationInfo.yearsLeft > 0 && r.depreciationInfo.endYear !== null &&
                          <p>{r.depreciationInfo.endYear}年末まで償却見込み</p>}
                        {r.depreciationInfo.mode === "none" && <p>償却なし・償却済みの設定</p>}
                        {(!r.depreciationInfo.available || r.depreciationInfo.yearsLeft === null) && <p>①の構造・建築年・取得年等を確認</p>}
                      </div>
                    </div>
                    <div className="tax-row">
                      <span>
                        所得税の負担{r.taxDifference >= 0 ? "軽減" : "増加"}
                      </span>
                      <strong>{yen(Math.abs(r.taxDifference))} 円</strong>
                    </div>
                    <div className="tax-row">
                      <span>
                        翌年度住民税の
                        {r.residentDifference >= 0 ? "軽減" : "増加"}
                      </span>
                      <strong>{yen(Math.abs(r.residentDifference))} 円</strong>
                    </div>
                    <div className="tax-row"><span>減価償却費</span><strong>{yen(r.depreciation)} 円</strong></div><div className="tax-row"><span>減価償却による税負担軽減</span><strong>{yen(r.depreciationTaxSaving)} 円</strong></div><p className="fine-print">償却終了後の税負担増加は年次一覧・PLに反映します。所得税と翌年度住民税の差額を該当年に合算した概算です。</p>
                    </div>)}
<p className="tax-note">
                      <Info size={14} />
                      <span>
                        住民税は現金の還付ではなく、翌年度の税負担に反映。還付増加は源泉徴収税額を上限に試算します。
                      </span>
                    </p>
                    <button className="text-link" onClick={openSettings}>
                      {profile.saved
                        ? "収入・控除の設定を確認"
                        : "サンプルの収入設定を変更"}
                      <ArrowUpRight size={14} />
                    </button>
                  </section>
                  <section className="card breakdown-card">
                    <div className="section-title">
                      <h2>月々のお金の流れ</h2>
                      <span className="muted-unit">円 / 月</span>
                    </div>
                    <RepairWarrantyChoice property={p} onChange={w=>update('repairEnrollment',w)}/>
                    <p className="fine-print">保証料は月額換算 {yen(r.costs.warranty)}円（下の運営費用に含む）。保証料・補償対象・上限は管理委託先の共通条件を参照します。加入日を②または購入時の条件で設定できます。切替は物件に保存し、両予測・全収支へ反映します。</p>
                    <div className="flow-row income">
                      <span>
                        <i />
                        家賃収入
                      </span>
                      <strong>+{yen(p.rent)}</strong>
                    </div>
                    <div className="flow-bar">
                      <span style={{ width: `${p.vacancyRiskEnabled===false?100:100 - p.vacancy}%` }} />
                    </div>
                    <div className="flow-row">
                      <span>
                        <i className="vacancy" />
                        空室リスク（予測上の控除）
                      </span>
                      <strong>{r.vacancyLoss>0?'−':''}{yen(r.vacancyLoss)}</strong>
                    </div>
                    <div className="flow-row">
                      <span>
                        <i className="loan" />
                        ローン返済（借入額：{(r.principal/10000).toLocaleString('ja-JP',{maximumFractionDigits:4})}万円）
                      </span>
                      <strong>−{yen(r.monthlyPayment)}</strong>
                    </div>
                    <div className="flow-row">
                      <span>
                        <i className="cost" />
                        運営費用（保険・固定資産税を除く）
                      </span>
                      <strong>−{yen(r.totalCosts-moneyFlow.periodicSaving)}</strong>
                    </div>
                    <div className="flow-result">
                      <span>手元に残るお金</span>
                      <strong
                        className={moneyFlow.cashBeforeSaving >= 0 ? "positive" : "negative-text"}
                      >
                        {signed(moneyFlow.cashBeforeSaving)}
                      </strong>
                    </div>
                    <div className="flow-row"><span>火災・地震保険の毎月積立</span><strong>−{yen(moneyFlow.insuranceSaving)}</strong></div>
                    <div className="flow-row"><span>固定資産税等の毎月積立</span><strong>−{yen(moneyFlow.propertyTaxSaving)}</strong></div>
                    <div className="flow-row"><span><i className="repair-fund"/>メンテ計画の積立額</span><strong>{repairMonthly>0?'−':''}{yen(repairMonthly)}</strong></div>
                    <MoneySummary value={monthlyMoneyEstimate(r.cf,r.vacancyLoss,r.costs.tax,r.costs.insurance,repairMonthly,Object.entries(r.costs).reduce((n,[key,value])=>n+(['tax','insurance','repair'].includes(key)?0:value-confirmedOperatingCosts(p,r.costs,projection.startYear??2026,1)[key as keyof typeof r.costs]),0))} title="毎月の収支の３区分"/><div className="flow-result"><span>積立後に使えるお金</span><strong className={moneyFlow.available>=0?'positive':'negative-text'}>{signed(moneyFlow.available)}</strong></div>
                    <p className="fine-print">試算開始時の月額です。手元に残るお金は保険・固定資産税の支払い前、積立後に使えるお金は両方の月額積立と②のメンテ積立を控除しています。保険・固定資産税の積立は使途の目安で、CF・PLで二重に支出計上しません。CFは保険を開始時と５年ごとの１月、固定資産税を５月・６月・12月・翌年３月に分割計上します。初回支払分は開始時の資金が別途必要です。新しい共通メンテ計画は、積立を費用にせず故障時の自己負担だけをCF・PLに計上します。旧予定は互換設定として別管理を維持します。</p>
                  </section>
                  <section className="investment-summary">
                    <div>
                      <span>購入時に必要な自己資金</span>
                      <strong>
                        {(initialCash(p)/10000).toLocaleString('ja-JP',{maximumFractionDigits:4})}
                        <small> 万円</small>
                      </strong>
                    </div>
                    <p>
                      頭金 {yen(p.down)}万円 ＋ 購入諸費用（自己負担） {yen(p.financeClosing?0:p.closing)}万円 ＋ 不動産取得税 {((p.acquisitionTax??0)*10000).toLocaleString('ja-JP')}円{p.financeClosing&&<>（購入諸費用 {yen(p.closing)}万円はローンに組込）</>}
                    </p>
                  </section>
                  <DeferredCalculationPanel active={tab==='simulate'&&simulationView==='results'} revision={calculationRevision}>{projectionPanel}</DeferredCalculationPanel>
                  <div className="assumption-note">
                    <ShieldCheck size={17} />
                    <p>
                      購入後の平常年・12か月稼働を想定した概算です。実際の運用成果や還付を保証するものではありません。
                    </p>
                  </div>
                  <button
                    className="outline-button compare-result"
                    onClick={() => setTab("compare")}
                  >
                    <Layers3 size={16} />
                    登録物件を同じ条件で比較する
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
              <div role="tabpanel" id="view-panel-yield" aria-labelledby="view-tab-yield" hidden={simulationView!=="yield"} tabIndex={0} className="simulation-panel">
 <DeferredCalculationPanel active={tab==='simulate'&&simulationView==='yield'} revision={comparisonRevision}><GrossYield key={`${active.id}-${p.price}-${p.rent}`} property={p} targetYield={commonProjection.targetGrossYield} onYieldChange={value=>setCommonProjection(prev=>({...prev,targetGrossYield:value}))} onPreview={value=>{yieldPreviews.current[active.id]=value;}}/></DeferredCalculationPanel>
 </div>
 <div role="tabpanel" id="view-panel-loan-sale" aria-labelledby="view-tab-loan-sale" hidden={simulationView!=="loan-sale"} tabIndex={0} className="simulation-panel">
  {simulationView==='loan-sale'&&<><ForecastSwitch value={forecast} onChange={changeForecast} label="⑤の計算に使う予測"/><DeferredCalculationPanel active={tab==='simulate'&&simulationView==='loan-sale'} revision={calculationRevision}><LoanSaleTable property={p} settings={projection} profile={profile} onSelect={(months,ratio)=>{setProjection(applyLoanSaleScenario(projection,months,ratio));changeSimulationView('results');}}/></DeferredCalculationPanel></>}
 </div>
 <div className="simulation-step-actions">{simulationViewIndex>0&&<button className="outline-button" onClick={()=>changeSimulationView(simulationViews[simulationViewIndex-1].id)}>前の画面へ</button>}{simulationViewIndex<simulationViews.length-1&&<button className="primary-button" onClick={()=>changeSimulationView(simulationViews[simulationViewIndex+1].id)}>{simulationViews[simulationViewIndex+1].label}へ<ArrowRight size={16}/></button>}</div>
            </>
          ) : (
            <DeferredCalculationPanel active={tab==='compare'} revision={comparisonRevision}>
            <PropertyList
              portfolio={portfolio}
              profile={profile}
              projection={commonProjection}
              onSelect={selectProperty}
              onAdd={() => registerProperty()}
              onDelete={deleteProperty}
            />
            </DeferredCalculationPanel>
          )}
          <footer>
            <span className="footer-brand">rei.</span>
            <span>よりよい投資判断を、あなた自身で。</span>
            <button onClick={() => setHelp(true)}>
              計算の前提・参考資料 <ArrowUpRight size={13} />
            </button>
          </footer>
        </main>
      </div>
      {pdfOpen&&<PdfExportDialog propertyName={p.name} count={portfolio.properties.length} busy={pdfBusy} progress={pdfProgress} error={pdfError} onClose={()=>setPdfOpen(false)} onExport={exportPdf}/>}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <section
            className="modal profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              aria-label="閉じる"
              onClick={() => setModal(false)}
            >
              <X size={20} />
            </button>
            <span className="modal-eyebrow">YOUR PROFILE</span>
            <h2 id="settings-title">収入・税金の設定</h2>
            <p>
              2026年分の所得を入力。給与所得控除・基礎控除は自動計算します。
            </p>
            <div className="form-grid">
              <Field
                label="給与年収（額面）"
                value={draft.salary}
                onChange={(v) => setDraft({ ...draft, salary: v })}
                unit="万円 / 年"
              />
              <OptionalYears label="生まれ年（西暦・任意）" value={draft.birthYear} min={1900} max={latestBirthYear} onChange={birthYear=>setDraft({...draft,birthYear})}/>
              <Field
                label="副業の年間売上"
                value={draft.sideRevenue}
                onChange={(v) => setDraft({ ...draft, sideRevenue: v })}
                unit="万円 / 年"
              />
              <Field
                label="副業の年間経費"
                value={draft.sideCosts}
                onChange={(v) => setDraft({ ...draft, sideCosts: v })}
                unit="万円 / 年"
              />
              <Field
                label="源泉徴収税額（所得税）"
                value={draft.withheld}
                onChange={(v) => setDraft({ ...draft, withheld: v })}
                unit="円 / 年"
              />
            </div>
            <DeductionEditor profile={draft} onChange={setDraft} />
            <p className="fine-print">生まれ年を入力すると、③・⑤の年次表に各年末に迎える年齢（その年−生まれ年）を表示します。未入力なら年齢は表示しません。税額の計算条件は変更しません。</p>
            <div className="required-note">
              <Info size={17} />
              <p>
                副業は雑所得・黒字のみを想定し、赤字の損益通算は行いません。住宅ローン控除等の税額控除、住民税の非課税判定・調整控除、青色申告特別控除は未対応です。
              </p>
            </div>
            <div className="modal-actions">
              <button
                className="outline-button"
                onClick={() => setModal(false)}
              >
                キャンセル
              </button>
              <button
                className="primary-button"
                onClick={() => {
                  const totals = deductionTotals(draft);
                  setProfile({
                    ...draft,
                    deductions: totals.income / 10000,
                    residentDeductions: totals.resident / 10000,
                    saved: true,
                  });
                  setModal(false);
                  setToast("収入・税金の設定を保存しました");
                }}
              >
                <Check size={16} />
                設定を保存
              </button>
            </div>
            <p className="fine-print">
              入力した情報は外部に送信せず、このブラウザ内に保存します。
            </p>
          </section>
        </div>
      )}
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            className="modal help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              aria-label="閉じる"
              onClick={() => setHelp(false)}
            >
              <X size={20} />
            </button>
            <span className="modal-eyebrow">HOW IT WORKS</span>
            <h2 id="help-title">試算の前提と参考資料</h2>
            <h3>現金の収支と、税務の所得は別のもの。</h3>
            <p>
              月次収支 ＝ 満額家賃 − 空室リスク（ONの場合）− 運営費用 −
              元利均等返済額。固定金利・ボーナス返済なしの前提で、税還付は月次収支に加えません。
            </p>
            <p>
              不動産所得 ＝ 年間実効家賃 − 必要経費 − 初年度12回分の借入利息 −
              年間減価償却費。返済元金は必要経費に含みません。赤字から土地取得分の借入利息を除いた額を他の所得と通算します。
            </p>
            <p>
              2026年分・日本居住者の概算です。給与所得は速算式を使うため660万円未満では法定表と誤差が生じます。所得税は復興特別所得税2.1%を含み、2026年12月施行の基礎控除・給与所得控除を反映。住民税所得割は標準10%で概算します。
            </p>
            <p>
              税額欄は投資前後の税負担の差です。還付増加見込みは、源泉徴収税額から算出する精算額の投資前後差であり、確定申告全体の還付額ではありません。
            </p>
            <h3>実額での確認が必要なもの</h3>
            <p>
              減価償却費には建物取得価額、築年数・構造、適用償却率、賃貸開始月が必要です。管理費・修繕積立金・メンテ費、固定資産税、保険、購入諸費用は資料を取得して仮置き値を置き換えてください。将来の金利・家賃・売却は③で別途試算します。取得年だけの税費用は含みません。
            </p>
            <div className="source-links">
              <a
                href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1391.htm"
                target="_blank"
                rel="noreferrer"
              >
                国税庁：不動産所得の損益通算 <ArrowUpRight size={14} />
              </a>
              <a
                href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm"
                target="_blank"
                rel="noreferrer"
              >
                国税庁：所得税の税率 <ArrowUpRight size={14} />
              </a>
              <a
                href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm"
                target="_blank"
                rel="noreferrer"
              >
                国税庁：基礎控除 <ArrowUpRight size={14} />
              </a>
              <a
                href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1410.htm"
                target="_blank"
                rel="noreferrer"
              >
                国税庁：給与所得控除 <ArrowUpRight size={14} />
              </a>
              <a
                href="https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk5_000052.html"
                target="_blank"
                rel="noreferrer"
              >
                国土交通省：修繕積立金ガイドライン <ArrowUpRight size={14} />
              </a>
            </div>
            <p className="fine-print">
              参考資料確認日：2026年11月8日。申告・購入判断の際は税理士や金融機関にご確認ください。
            </p>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}










