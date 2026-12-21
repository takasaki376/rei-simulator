import dynamic from 'next/dynamic';
const MansionExitReference=dynamic(()=>import('./MansionExitReference').then(m=>m.MansionExitReference),{ssr:false,loading:()=> <p>売却価格モデルを読み込み中…</p>});
import {IntegratedForecastChart} from './IntegratedForecastChart';
import {CostInflationEditor} from './CostInflationEditor';
import {originalYieldReference} from './grossYield';
import {buildingAgeAt,buildingAgeText} from './building';
import {SchedulePreviewButton} from './SchedulePreviewButton';
import {holdingTotals} from './holdingTotals';
import { SaleResult } from "./SaleResult";
import {ForecastSwitch} from './ForecastSwitch';
import {forecastLabels,forecastColors,oppositeForecast,forecastYearRange,type ForecastKey} from './forecasts';
import {annualChartScale} from './annualChartScale';
import {useCalculationCompletion} from './DeferredCalculationPanel';
import {RentScheduleEditor} from './RentScheduleEditor';
import { MonthlyCashFlowChart } from './MonthlyCashFlowChart';
import { nisaComparison } from './nisaComparison';
import { AnnualStatements } from "./AnnualStatementsView";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  projectCashFlow,
  recoverySummary,
  ratePeriodErrors,
  type RatePeriod,
  type Property,
  type Profile,
  type ProjectionSettings,
} from "./calculator";

const money = (n: number) => Math.round(n).toLocaleString("ja-JP");
function NumberField({
  label,
  ariaLabel,
  value,
  min,
  max,
  step = 1,
  unit,
  disabled = false,
  onChange,
}: {
  label: string;
  ariaLabel?: string;
  value: number | null;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  onChange: (n: number) => void;
}) {
  const [draft, setDraft] = useState(value === null ? "" : String(value));
  useEffect(() => setDraft(value === null ? "" : String(value)), [value]);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          aria-label={ariaLabel ?? label}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft}
          disabled={disabled}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = e.target.valueAsNumber;
            if (
              Number.isFinite(n) &&
              n >= min &&
              n <= max &&
              (step < 1 || Number.isInteger(n))
            )
              onChange(n);
          }}
          onBlur={() => setDraft(value === null ? "" : String(value))}
        />
        {unit && <em>{unit}</em>}
      </div>
    </label>
  );
}
export function Projection({
  property,
  settings,
  profile,
  onChange,
  forecast,peer,onForecastChange,
}: {
  property: Property;
  settings: ProjectionSettings;
  profile: Profile;
  onChange: (s: ProjectionSettings) => void;
  forecast:ForecastKey;
  peer:{property:Property;settings:ProjectionSettings};
  onForecastChange:(key:ForecastKey)=>void;
}) {
  const [mode, setMode] = useState<"investmentCashFlow" | "cumulativeInvestment" | "saleProfitInvestment" | "saleProfitAfterTax" | "afterTaxCashFlow" | "cumulativeAfterTax">(
    "investmentCashFlow",
  );
  const [axisBaseYear] = useState(() =>
    Number(
      new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        timeZone: "Asia/Tokyo",
      }).format(new Date()),
    ),
  );
  const [chartView,setChartView]=useState<'standard'|'combinedOptimistic'|'combinedPessimistic'>('standard');
  const [compressAnnualAxis,setCompressAnnualAxis]=useState(true);
  const [showNisa,setShowNisa]=useState(true);
  const errors = ratePeriodErrors(settings);
  const peerErrors=ratePeriodErrors(peer.settings);
  useCalculationCompletion(errors.length===0&&peerErrors.length===0);
  const holdingRows = useMemo(()=>errors.length ? [] : projectCashFlow(property, settings,profile),[property,settings,profile]);
  const rows = useMemo(()=>errors.length ? [] : projectCashFlow(property, settings,profile,true),[property,settings,profile]);
  const saleComparison=mode==='saleProfitInvestment'||mode==='saleProfitAfterTax';
  const chartRows=saleComparison?holdingRows:rows;
  const peerHolding=useMemo(()=>peerErrors.length?[]:projectCashFlow(peer.property,peer.settings,profile),[peer.property,peer.settings,profile]);
  const peerRows=useMemo(()=>peerErrors.length?[]:projectCashFlow(peer.property,peer.settings,profile,true),[peer.property,peer.settings,profile]);
  const chartPeer=saleComparison?peerHolding:peerRows;
  const nisa=useMemo(()=>showNisa&&saleComparison&&!errors.length?nisaComparison(property,settings,holdingRows):null,[showNisa,saleComparison,property,settings,holdingRows]);
  const peerNisa=useMemo(()=>showNisa&&saleComparison&&!peerErrors.length?nisaComparison(peer.property,peer.settings,peerHolding):null,[showNisa,saleComparison,peer,peerHolding]);
  const recovery=useMemo(()=>holdingRows.length?recoverySummary(holdingRows,settings):null,[holdingRows,settings]);
  const selected = recovery?.selected;
  const saleRent=selected?holdingRows.find(row=>row.calendarYear===selected.calendarYear)?.rent??0:0;
  const saleReference=originalYieldReference(property.price*10000,property.rent,saleRent);
  const saleTotals=useMemo(()=>holdingTotals(holdingRows,selected?.elapsedMonths??0),[holdingRows,selected?.elapsedMonths]);
  const saleLimitYears=property.years+10;
  const saleLimitMonths=Math.round(saleLimitYears*12);
  const saleMonths=Math.min(saleLimitMonths,selected?.elapsedMonths??settings.horizon*12);
  useEffect(()=>{
    const current=settings.saleAfterMonths??settings.horizon*12;
    if(current>saleLimitMonths)onChange({...settings,saleAfterMonths:saleLimitMonths});
  },[saleLimitMonths,settings,onChange]);
  const saleBuildingAge=selected?buildingAgeAt(property.constructionYear,selected.calendarYear,property.constructionMonth,selected.month):undefined;
  const saleAgeText=saleBuildingAge===undefined?'築年数未判定':`築${buildingAgeText(saleBuildingAge)}`;
  const saleElapsed=`${Math.floor(saleMonths/12)}年${saleMonths%12}か月後`;
  const saleTicks=Array.from({length:Math.floor(saleLimitYears/5)},(_,i)=>(i+1)*5);
  const saleRatio = settings.salePriceRatio ?? 100;
  const saleRatioLimit=Math.max(300,Math.ceil(saleRatio/50)*50);
  const saleRatioTicks=Array.from({length:7},(_,i)=>saleRatioLimit*i/6);
  const date = (m: { calendarYear: number; month: number } | null) =>
    m ? `${m.calendarYear}年${m.month}月末` : "試算期間内は未回収";
  const values = [...chartRows, ...chartPeer].map((r) => r[mode]).concat(nisa?.years.map(row=>row.profit)??[],peerNisa?.years.map(row=>row.profit)??[]);
  const annualMode=mode==='investmentCashFlow'||mode==='afterTaxCashFlow';
  const ordinaryValues=[...chartRows,...chartPeer].filter(row=>row.saleIncome===0&&row.saleExpenses===0&&row.saleRepayment===0).map(row=>row[mode]);
  const axis=annualChartScale(values,ordinaryValues,annualMode&&compressAnnualAxis);
  const yearRange=forecastYearRange([chartRows,chartPeer]);
  const x=yearRange.x;
  const y=axis.y;
  const points = (data: typeof rows) =>
    data.map((r) => `${x(r.calendarYear)},${y(r[mode])}`).join(" ");
  const field = (
    key: "horizon" | "startYear" | "rentGrowth",
    label: string,
    min: number,
    max: number,
    step: number,
    unit: string,
  ) => (
    <NumberField
      label={label}
      value={settings[key] ?? 2026}
      min={min}
      max={max}
      step={step}
      unit={unit}
      onChange={(v) => onChange({ ...settings, [key]: v })}
    />
  );
  const periods = settings.ratePeriods ?? [];
  const setPeriods = (ratePeriods: RatePeriod[]) =>
    onChange({ ...settings, ratePeriods });
  const updatePeriod = (index: number, patch: Partial<RatePeriod>) =>
    setPeriods(periods.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  const periodNumber = (
    index: number,
    key: "startYear" | "endYear" | "step",
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <NumberField
      label={label}
      ariaLabel={`期間${index + 1} ${label}`}
      value={periods[index][key]}
      min={min}
      max={max}
      step={step}
      disabled={key === "endYear" && periods[index].endYear === null}
      onChange={(v) => updatePeriod(index, { [key]: v })}
    />
  );
  return (
    <section className="card projection-card">
      <div className="section-title"><h2>金利・家賃と将来のキャッシュフロー</h2><span className="pill">基本条件はこの物件専用</span></div>
      <ForecastSwitch value={forecast} onChange={onForecastChange}/>
      <p className="fine-print">
        表示結果は「{property.name || "名称未設定"}
        」の{forecastLabels[forecast]}です。試算開始年・期間・金利スケジュール・家賃変動・売却条件は、選択した予測だけに保存します。既存の条件は両方に引き継ぎます。②のローン初期条件は共通、インフレ設定とNISA運用利回りは全物件・両予測で共通です。
      </p>
      <div className="form-grid">
        {field("startYear", "試算開始年（１月開始）", 1900, 2200, 1, "年")}
        {field("horizon", "試算期間", 1, 50, 1, "年")}
      </div>
      <details className="projection-settings-accordion">
      <summary><h3>家賃の変動スケジュール</h3><span className="pill">物件ごと</span></summary>
      <RentScheduleEditor settings={settings} onChange={onChange} initialRent={property.rent}/>
      </details>
      <details className="rate-periods projection-settings-accordion">
        <summary><h3>金利の変動スケジュール</h3><span className="pill">物件ごと</span></summary>
        <p className="fine-print">
          各期間は開始年１月～終了年12月です。初月は借入金利を適用し、半年ごとの場合は初年７月から改定。２つ目以降の期間は開始年１月から新しい変動幅を適用します。期間外は最後の金利で据え置きます。
        </p>
        {periods.length === 0 && (
          <p className="fine-print">期間の設定がないため、金利は一定です。</p>
        )}
        {periods.map((period, index) => (
          <fieldset className="rate-period" key={index}>
            <legend>期間{index + 1} <SchedulePreviewButton kind="rate" index={index} initial={property.rate} settings={settings}/></legend>
            <div className="form-grid">
              {periodNumber(index, "startYear", "開始年", 1900, 2200)}
              {periodNumber(index, "endYear", "終了年", 1900, 2200)}
              <label className="field">
                <span>見直し間隔</span>
                <select
                  aria-label={`期間${index + 1} 見直し間隔`}
                  value={period.intervalMonths}
                  onChange={(e) =>
                    updatePeriod(index, {
                      intervalMonths: Number(e.target.value),
                    })
                  }
                >
                  {[
                    [6, "半年ごと"],
                    [12, "１年ごと"],
                    [24, "２年ごと"],
                    [36, "３年ごと"],
                    [60, "５年ごと"],
                  ].map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {periodNumber(
                index,
                "step",
                "１回の変動幅（ポイント）",
                -20,
                20,
                0.01,
              )}
            </div>
            <div className="rate-period-actions">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={period.endYear === null}
                  onChange={(e) =>
                    updatePeriod(index, {
                      endYear: e.target.checked
                        ? null
                        : Math.max(
                            period.startYear,
                            settings.startYear ?? 2026,
                          ),
                    })
                  }
                />
                終了年を設けない
              </label>
              <button
                type="button"
                className="text-link"
                onClick={() =>
                  setPeriods(periods.filter((_, i) => i !== index))
                }
                aria-label={`期間${index + 1}を削除`}
              >
                この期間を削除
              </button>
            </div>
          </fieldset>
        ))}
        <div className="projection-toggle">
          <button
            type="button"
            onClick={() => {
              const end = periods.reduce(
                (max, p) => Math.max(max, p.endYear ?? p.startYear),
                (settings.startYear ?? 2026) - 1,
              );
              const start = Math.min(2200, end + 1);
              setPeriods([
                ...periods,
                {
                  startYear: start,
                  endYear: start,
                  intervalMonths: 6,
                  step: 0.25,
                },
              ]);
            }}
          >
            ＋ 期間を追加
          </button>
          <button
            type="button"
            onClick={() => {
              const year = settings.startYear ?? 2026;
              setPeriods([
                {
                  startYear: year,
                  endYear: year + 2,
                  intervalMonths: 6,
                  step: 0.25,
                },
                {
                  startYear: year + 3,
                  endYear: year + 5,
                  intervalMonths: 12,
                  step: 0.3,
                },
              ]);
            }}
          >
            入力例を適用
          </button>
        </div>
        <p className="fine-print">
          入力例は開始年から３年間を半年ごと＋0.25ポイント、続く３年間を１年ごと＋0.3ポイントとし、その後は据え置きます。マイナス値で金利低下、０で据え置きも設定できます。
        </p>
      <p className="fine-print">
        家賃は３年目・５年目…の期首に改定します。割合はその時点の月額家賃に複利で適用し、金額は指定した額を月額家賃に加算します（例：３千円なら２年ごとに月額＋3,000円）。金利は下限0％・上限20％とし、見直し月の残債と残存期間で元利均等返済額を再計算します。５年ルール・125％ルールは適用しません。
      </p>
      </details>
      <details className="projection-settings-accordion">
        <summary><h3>管理費・修繕積立金のインフレ設定</h3><span className="pill">全物件共通</span></summary>
        <CostInflationEditor property={property} settings={settings} onChange={onChange}/>
      </details>
      <details className="projection-settings-accordion">
        <summary><h3>NISAの運用利回り</h3><span className="pill">全物件共通</span></summary>
        <div className="form-grid"><NumberField label="NISAの想定運用利回り（年率）" value={settings.nisaReturn??0} min={-99} max={100} step={0.1} unit="%／年" onChange={nisaReturn=>onChange({...settings,nisaReturn})}/></div>
        <p className="fine-print">「各年末売却の総損益」にNISAの運用利益を重ねます。初期自己負担（頭金・購入諸費用・取得税）を初めに用意し、各月の保有収支からメンテ計画の積立を引いてマイナスなら不足額を月末に追加します。プラス月は追加投資せず、不動産の売却代金もNISAへ入れません。本業の税効果は投資額に含めません。各年末まで保有する仮定に合わせて比較します。</p>
        <p className="fine-print">成人のNISA枠が未使用で、両投資枠の対象となる投資信託を想定します。成長投資枠は年240万円・元本1,200万円まで、つみたて投資枠は月10万円、合計元本1,800万円まで。初期資金と枠超過分は現金で待機し、空き枠がある月に順次投資します。月次利回りは（1＋年率）の12乗根から算出し、値動きが一定・無分配型・途中売却なしの概算です。利回りは手数料等控除後として入力してください。</p>
        <a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1535.htm" target="_blank" rel="noopener noreferrer">国税庁：NISA制度</a>
      </details>
      {errors.length > 0 && (
        <div role="alert" className="deduction-notice">
          {errors.map((error, i) => (
            <p key={i}>{error}</p>
          ))}
          <p>期間を修正すると計算結果が表示されます。</p>
        </div>
      )}
      {peerErrors.length>0&&<div role="alert" className="deduction-notice">{forecastLabels[oppositeForecast(forecast)]}は設定に不備があるため比較線を表示できません。予測を切り替えて修正してください：{peerErrors.join(' ')}</div>}

      {errors.length === 0 && (
        <>
          <div className="sale-settings">
            <details className="projection-settings-accordion">
            <summary><h3>売却と初期費用の回収</h3></summary>
            <div className="slider-group">
              <div className="slider-label">
                <label htmlFor="sale-price-ratio">
                  想定売却価格（購入価格に対する割合）
                </label>
                <strong>
                  {money((property.price * saleRatio) / 100)} 万円（{saleRatio}
                  %）
                </strong>
              </div>
              <input
                id="sale-price-ratio"
                style={{ "--progress": `${saleRatio / saleRatioLimit*100}%` } as CSSProperties}
                type="range"
                min="0"
                max={saleRatioLimit}
                step="1"
                value={saleRatio}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    salePriceRatio: Number(e.target.value),
                  })
                }
              />
              <div className="finance-slider-ticks sale-price-ticks" aria-hidden="true">
                {saleRatioTicks.map(value=><i key={value} style={{left:`${value/saleRatioLimit*100}%`}}/>)}
              </div>
              <div className="range-ends sale-price-labels">
                <span>0%</span>
                <span>購入価格と同額：100%</span>
                <span>{saleRatioLimit}%</span>
              </div>
            </div>
            <div className="form-grid">
              <NumberField
                label="売却価格の割合（この物件）"
                value={saleRatio}
                min={0}
                max={saleRatioLimit}
                step={0.1}
                unit="%"
                onChange={(v) => onChange({ ...settings, salePriceRatio: v })}
              />
              <NumberField
                label="売却諸費用（この物件の総額）"
                value={settings.saleCosts ?? 0}
                min={0}
                max={100000000}
                unit="万円"
                onChange={(v) => onChange({ ...settings, saleCosts: v })}
              />
            </div>
            <div className="slider-group">
              <div className="slider-label">
                <label htmlFor="sale-month">売却する時期（月末）</label>
                <strong>{selected ? <>{date(selected)}（{saleElapsed}） <span className={(property.propertyType??'condominium')==='condominium'&&saleBuildingAge!==undefined&&saleBuildingAge>=20?'building-age-warning':undefined}>{saleAgeText}</span></> : ""}</strong>
              </div>
              <input
                id="sale-month"
                aria-valuetext={selected?`${date(selected)}、試算開始から${saleElapsed}、${saleAgeText}`:undefined}
                style={
                  {
                    "--progress": `${((saleMonths - 1) / Math.max(1, saleLimitMonths - 1)) * 100}%`,
                  } as CSSProperties
                }
                type="range"
                min="1"
                max={saleLimitMonths}
                step="1"
                value={saleMonths}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    saleAfterMonths: Number(e.target.value),
                    horizon:Math.max(settings.horizon,Math.ceil(Number(e.target.value)/12)),
                  })
                }
              />
              <div className="sale-time-ticks" aria-label="試算開始から５年ごとの目盛り">
                {saleTicks.map(year=><span key={year} className={year===saleLimitYears?'last-tick':undefined}
                  style={{left:`${((year*12-1)/Math.max(1,saleLimitMonths-1))*100}%`}}>
                  <span>{year}年</span>
                </span>)}
              </div>
              <div className="range-ends">
                <span>開始１か月後</span>
                <span>目盛り：試算開始からの年数</span>
                <span>返済期間{property.years}年＋10年（{saleLimitYears}年後）</span>
              </div>
            </div>
            {selected&&<section className="sale-yield-reference" aria-label="購入時の表面利回りに基づく参考売却価格" aria-live="polite"><h4>購入時の表面利回りを維持した参考売却価格</h4><strong>{saleReference.price===null?'算定不可':`${money(saleReference.price)} 円`}</strong>{saleReference.price!==null&&<p>購入価格比 {Number(saleReference.ratio!.toFixed(2))}% ／ 売却時点の月額家賃 {money(saleRent)} 円 ／ 購入時表面利回り {Number(saleReference.initialGrossYield!.toFixed(4))}%</p>}<p className="fine-print">{forecastLabels[forecast]}・{date(selected)}の家賃（空室反映前）×12÷購入時の表面利回りで算出した参考値です。{saleReference.price===null?'購入価格または購入時の家賃が０円のため算定できません。':''}実際の想定売却価格は、上の「売却価格の割合」へ入力してください。参考値から自動変更はしません。</p></section>}
            {selected&&<MansionExitReference property={property} settings={settings} elapsedMonths={selected.elapsedMonths} saleYear={selected.calendarYear} saleMonth={selected.month} onChange={onChange}/>}
            </details>
            {selected && <section className="statement-section" aria-live="polite"><h3>売却時の譲渡所得税（概算）</h3><div className="projection-summary"><span>{selected.transferTax.longTerm?'長期譲渡所得':'短期譲渡所得'}・合計税率 {(selected.transferTax.rate*100).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}%<strong>{money(selected.transferTax.total)} 円</strong></span></div><dl className="building-life-summary"><div><dt>所有期間中の減価償却累計（売却月まで）</dt><dd>{money(selected.transferTax.accumulatedDepreciation)} 円</dd></div><div><dt>減価償却後の取得費（購入価格−償却累計）</dt><dd>{money(selected.transferTax.acquisitionCost)} 円</dd></div><div><dt>課税譲渡所得（売却価格−取得費−売却諸費用）</dt><dd>{money(selected.transferTax.taxableGain)} 円</dd></div><div><dt>所得税／復興特別所得税／住民税</dt><dd>{money(selected.transferTax.incomeTax)} ／ {money(selected.transferTax.reconstructionTax)} ／ {money(selected.transferTax.residentTax)} 円</dd></div></dl><p className="fine-print">取得年は{selected.transferTax.acquisitionYear}年（未登録なら試算開始年）、取得月は１月と仮定。売却年の１月１日時点で所有期間５年超なら長期、それ以外は短期です。2037年までは短期39.63%・長期20.315%、2038年以降は復興特別所得税を除いた39%・20%で概算します。売却年の償却は売却月まで月割りします。譲渡損失の税額は０円、特別控除・購入付随費用・概算取得費５%の選択は未反映です。ローン残債は譲渡所得から控除しません。最終的な総損益・ROI・CCRには譲渡所得税を必ず控除します。年次収支・CFでは実際の支払年に計上します。</p>{selected.transferTax.mode==='none'&&<p className="deduction-notice">「償却なし・償却済み」は建物が償却済み（残高１円）として譲渡所得を概算しています。</p>}{!selected.transferTax.available&&<p className="deduction-notice">構造・建築年・取得年の設定を確認してください。償却額が求められないため取得費が過大、譲渡所得税が過少となる可能性があります。</p>}<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3208.htm" target="_blank" rel="noopener noreferrer">国税庁：長期譲渡所得</a> ／ <a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3211.htm" target="_blank" rel="noopener noreferrer">短期譲渡所得</a></section>}
            <p className="fine-print">初期自己負担は頭金＋自己負担する購入諸費用＋不動産取得税。売却諸費用は譲渡費用に該当する仲介手数料等の総額を入力してください。譲渡所得税は自動計算するため、売却諸費用への入力は不要です。</p>
            {recovery && selected && (
              <>
                <div className="projection-summary recovery-dates">
                  <span>
                    売却を含めた損益分岐点
                    <strong>{date(recovery.saleBreakEven)}</strong>
                  </span>
                  <span>
                    家賃収支だけでの初期費用回収
                    <strong>{date(recovery.rentalBreakEven)}</strong>
                  </span>
                </div>
                <p className="fine-print">
                  損益分岐点は、各月末に設定価格で売却した場合、初期自己負担を含む総損益が初めて０円以上になる年月です。その後も黒字が続くことを意味しません。家賃収支だけの回収は売却せず保有を続ける場合です。
                </p>
                <ForecastSwitch value={forecast} onChange={onForecastChange} label="売却時の総損益に表示する予測"/>
                <p className="fine-print">{forecastLabels[forecast]}の金利・家賃・売却条件で計算しています。切替は③の設定・明細と連動します。</p>
                <SaleResult key={forecast} property={property} sale={selected} totals={saleTotals}/>
              </>
            )}
          </div>
          <div className="projection-toggle">

            <button
              aria-pressed={chartView==='standard'&&mode==="saleProfitInvestment"}
              onClick={()=>{setChartView('standard');setMode("saleProfitInvestment");}}
            >
              各年末売却の総損益（不動産投資のみ）
            </button>
            <button
              aria-pressed={chartView==='standard'&&mode==="investmentCashFlow"}
              onClick={()=>{setChartView('standard');setMode("investmentCashFlow");}}
            >
              年間収支（不動産投資のみ）
            </button>
            <button
              aria-pressed={chartView==='standard'&&mode==="cumulativeInvestment"}
              onClick={()=>{setChartView('standard');setMode("cumulativeInvestment");}}
            >
              累計収支（不動産投資のみ）
            </button>
            <button aria-pressed={chartView==='standard'&&mode==="saleProfitAfterTax"} onClick={()=>{setChartView('standard');setMode("saleProfitAfterTax");}}>各年末売却の総損益（本業の税効果込み）</button><button aria-pressed={chartView==='standard'&&mode==="afterTaxCashFlow"} onClick={()=>{setChartView('standard');setMode("afterTaxCashFlow");}}>年間収支（本業の税効果込み）</button><button aria-pressed={chartView==='standard'&&mode==="cumulativeAfterTax"} onClick={()=>{setChartView('standard');setMode("cumulativeAfterTax");}}>累計収支（本業の税効果込み）</button>
            <button type="button" aria-pressed={chartView==='combinedOptimistic'} onClick={()=>{setChartView('combinedOptimistic');onForecastChange('optimistic');}}>統合グラフ（楽観的予測）</button>
            <button type="button" aria-pressed={chartView==='combinedPessimistic'} onClick={()=>{setChartView('combinedPessimistic');onForecastChange('pessimistic');}}>統合グラフ（悲観的予測）</button>
          </div>
          {chartView==='standard'?<>

          {(mode==='saleProfitInvestment'||mode==='saleProfitAfterTax')&&<p className="deduction-notice">この線は、売却を各年末まで待った場合の比較です。{selected?`${date(selected)}に売却する設定とは別の試算です。`:''}各点には、その年まで保有した場合の家賃収支と譲渡所得税控除後の売却手取りを含みます。「不動産投資のみ」は上の総損益と同じ基準、「本業の税効果込み」は賃貸所得による所得税・住民税の増減を加えた参考値です。指定した売却時期の総損益は上の「売却した場合の総損益」で確認してください。</p>}
          {!saleComparison&&<p className="fine-print">不動産投資のみ：譲渡所得税を必ず費用に含め、本業の税効果を除いた収支です。年間・累計CFは支払年に控除するため、売却時点では未払いの固定資産税や翌年以降の譲渡所得税が残る場合があります。上の総損益と各年末売却の比較は、その未払い分も含めて控除した最終利益です。</p>}
          {saleComparison&&<label className="check-label"><input type="checkbox" aria-label="NISA運用利益をグラフに表示" checked={showNisa} onChange={e=>setShowNisa(e.target.checked)}/>NISA運用利益をグラフに表示</label>}
          <div className="projection-legend">
            <span style={{color:forecastColors.optimistic}}>● 楽観的予測</span>
            <span style={{color:forecastColors.pessimistic}}>┄ 悲観的予測</span>
            {nisa&&<><span style={{color:forecast==='optimistic'?'#596fbc':'#9570a4'}}>━ NISA運用利益（{forecastLabels[forecast]}の資金）</span><span style={{color:forecast==='optimistic'?'#9570a4':'#596fbc'}}>┄ NISA運用利益（{forecastLabels[oppositeForecast(forecast)]}の資金）</span></>}
          </div>
          <p className="fine-print">両予測の条件が同じ場合は線が重なります。試算開始年や期間が異なる場合も、同じ西暦の位置で比較します。下の明細・上のサマリーは選択中の予測です。</p>
          {annualMode&&<label className="check-label annual-axis-toggle"><input type="checkbox" checked={compressAnnualAxis} onChange={e=>setCompressAnnualAxis(e.target.checked)}/>通常年を見やすく拡大（売却ピークとの間の縦軸を省略）</label>}
          {axis.broken&&<p className="fine-print">縦軸の空白区間を省略し、通常年の範囲に高さの約70％を使っています。省略部分をまたぐ線の傾きは、通常部分と同じ縮尺ではありません。金額自体は変更せず、各点と年次一覧で確認できます。</p>}
          <svg
            className="projection-chart"
            data-axis-mode={axis.broken?'broken':'linear'}
            viewBox="0 0 720 270"
            role="img"
            aria-label={`${mode === "saleProfitInvestment" || mode === "saleProfitAfterTax" ? "各年末に売却した場合の総損益" : mode === "afterTaxCashFlow" ? "年間収支（本業の税効果込み）" : mode==="cumulativeAfterTax" ? "累計収支（本業の税効果込み）" : mode === "investmentCashFlow" ? "年間収支" : "累計収支"}の推移。${axis.broken?'縦軸の一部を省略しています。':''}詳細は下の年次表で確認できます。`}
          >
            {axis.ticks.filter(v=>Math.abs(y(v)-y(0))>10).map((v,index) => {
              return (
                <g key={index}>
                  <line x1="65" x2="685" y1={y(v)} y2={y(v)} stroke="#e5ebe8" />
                  <text x="58" y={y(v) + 4} textAnchor="end">
                    {money(v / 10000)}
                  </text>
                </g>
              );
            })}
            <text x="6" y="12">
              万円
            </text>
            <polyline
              data-forecast={oppositeForecast(forecast)}
              points={points(chartPeer)}
              fill="none"
              stroke={forecastColors[oppositeForecast(forecast)]}
              strokeWidth="2"
              strokeDasharray={oppositeForecast(forecast)==='pessimistic'?'6 5':undefined}
            />
            <polyline
              data-forecast={forecast}
              points={points(chartRows)}
              fill="none"
              stroke={forecastColors[forecast]}
              strokeDasharray={forecast==='pessimistic'?'6 5':undefined}
              strokeWidth="3"
            />
            {axis.gap&&<g className="annual-axis-break" aria-label="縦軸の省略区間"><rect x="60" y={axis.gap.top} width="630" height={axis.gap.bottom-axis.gap.top} fill="white"/><path d={`M60 ${axis.gap.top+2} l10 3 M60 ${axis.gap.bottom-5} l10 3`} stroke="#7c8d84" strokeWidth="1.5"/><text x="375" y={(axis.gap.top+axis.gap.bottom)/2+3} textAnchor="middle" style={{fontSize:8,fill:'#667b70'}}>縦軸の間隔を省略</text><title>{money(axis.gap.low/10000)}万円〜{money(axis.gap.high/10000)}万円の間を省略しています</title></g>}
            {nisa&&<><polyline data-nisa-forecast={forecast} points={nisa.years.map((row,i)=>`${x(row.calendarYear)},${y(row.profit)}`).join(' ')} fill="none" stroke={forecast==='optimistic'?'#596fbc':'#9570a4'} strokeDasharray={forecast==='pessimistic'?'6 5':undefined} strokeWidth="3"/>{nisa.years.map((row,i)=><circle key={row.calendarYear} cx={x(row.calendarYear)} cy={y(row.profit)} r="3" fill={forecast==='optimistic'?'#596fbc':'#9570a4'}><title>{row.calendarYear}年末：NISA運用利益 {money(row.profit)}円／用意した自己資金 {money(row.principal)}円／投信評価額 {money(row.balance)}円／待機現金 {money(row.cash)}円</title></circle>)}</>}
            {peerNisa&&<polyline data-nisa-forecast={oppositeForecast(forecast)} points={peerNisa.years.map(row=>`${x(row.calendarYear)},${y(row.profit)}`).join(' ')} fill="none" stroke={forecast==='optimistic'?'#9570a4':'#596fbc'} strokeWidth="2" strokeDasharray={forecast==='optimistic'?'6 5':undefined}/>}
            {chartPeer.map(r=><circle key={r.calendarYear} cx={x(r.calendarYear)} cy={y(r[mode])} r="3" fill={forecastColors[oppositeForecast(forecast)]}><title>{forecastLabels[oppositeForecast(forecast)]} {r.calendarYear}年：{money(r[mode])}円</title></circle>)}
            {chartRows.map((r, i) => (
              <g key={r.year}>
                <circle cx={x(r.calendarYear)} cy={y(r[mode])} r="3" fill={forecastColors[forecast]}>
                  <title>
                    {forecastLabels[forecast]} {r.calendarYear}年：{money(r[mode])}円
                  </title>
                </circle>
              </g>
            ))}
            <g className="projection-zero-line" aria-label="０円の基準線" pointerEvents="none"><line x1="65" x2="685" y1={y(0)} y2={y(0)} stroke="#506d65" strokeWidth="1.6" strokeDasharray="5 4"/><text x="58" y={y(0)+4} textAnchor="end" fill="#36594e" style={{fontWeight:700}}>0</text></g>
            {Array.from({length:Math.max(0,yearRange.max-yearRange.min+1)},(_,i)=>yearRange.min+i).filter(year=>(year-axisBaseYear)%5===0||year===yearRange.min||year===yearRange.max).map(year=><text key={year} x={x(year)} y="254" textAnchor="middle">{year}年</text>)}
          </svg>
          {nisa&&selected&&<><div className="projection-summary"><span>{date(selected)}時点のNISA運用利益<strong>{money(nisa.selected.profit)} 円</strong></span><span>用意した自己資金（運用益に含めない）<strong>{money(nisa.selected.principal)} 円</strong></span><span>投信評価額＋待機現金<strong>{money(nisa.selected.value)} 円</strong></span></div><p className="fine-print">NISAの線は元本込みの評価額ではなく、運用利益（投信評価額＋待機現金−用意した自己資金）です。年間投資枠・非課税保有限度額を超える分には利回りを付けません。利回りは全物件共通ですが、投資額は各物件の初期費用・毎月の不足額で変わります。</p><details className="details"><summary>NISA比較の年ごとの内訳</summary><div className="comparison-scroll annual-table-scroll"><table><thead><tr><th>年末</th><th>用意した自己資金</th><th>NISA投資元本</th><th>投信評価額</th><th>待機現金</th><th>運用利益</th></tr></thead><tbody>{nisa.years.map(row=><tr key={row.calendarYear}><th>{row.calendarYear}年</th>{[row.principal,row.invested,row.balance,row.cash,row.profit].map((value,i)=><td key={i}>{money(value)} 円</td>)}</tr>)}</tbody></table></div></details></>}
          </>:<IntegratedForecastChart key={chartView} forecast={chartView==='combinedOptimistic'?'optimistic':'pessimistic'} rows={(chartView==='combinedOptimistic'?'optimistic':'pessimistic')===forecast?rows:peerRows} holding={(chartView==='combinedOptimistic'?'optimistic':'pessimistic')===forecast?holdingRows:peerHolding}/>}
          <ForecastSwitch value={forecast} onChange={onForecastChange} label="月ごとの家賃収入・支出に表示する予測"/>
          <MonthlyCashFlowChart property={property} rows={rows}/>
          <ForecastSwitch value={forecast} onChange={onForecastChange} label="１年ごとの資産・収支一覧に表示する予測"/>
          <AnnualStatements key={forecast} property={property} rows={rows} birthYear={profile.birthYear}/>
          <p className="fine-print">
            年間・累計収支と年次一覧は、選択した売却月まで家賃・通常運営費・通常返済を計上します。固定資産税の未払分は売却後も５月・６月・12月・翌年３月の指定月へ計上します。売却年には売却代金・諸費用・残債一括返済を１回計上します。税効果後は所得税の納付・還付を翌年、住民税を普通徴収（翌年６・８・10月と翌々年１月に各４分の１）の支払年に反映します。譲渡所得税も同様に所得税分と住民税分を支払年に計上します。物件を持たない場合との差額であり、給与等の税金全額ではありません。試算開始前の税金は不明のため０円です。試算終了後の未払い税額は最終年のCF欄で確認できます。累計は初期自己負担を控除済みです。「各年末に売却した場合」の線だけは、各年まで保有を延長した比較です。登録した共通メンテ対象の故障負担と保証料を反映します。未登録の修繕・修繕単価の物価変動・予定納税・保険の中途解約返戻金は未反映です。
          </p>
          <div className="projection-summary"><span>最終年の税効果後年間収支<strong>{money(rows.at(-1)!.afterTaxCashFlow)} 円</strong></span><span>最終年の税効果後累計収支<strong>{money(rows.at(-1)!.cumulativeAfterTax)} 円</strong></span>
            <span>
              最終年の年間収支（不動産投資のみ）<strong>{money(rows.at(-1)!.investmentCashFlow)} 円</strong>
            </span>
            <span>
              最終年の累計収支（不動産投資のみ）
              <strong>{money(rows.at(-1)!.cumulativeInvestment)} 円</strong>
            </span>
          </div>
          
          <details className="details">
            <summary>月ごとの適用金利を見る</summary>
            <div className="comparison-scroll">
              <table>
                <thead>
                  <tr>
                    <th>年</th>
                    {Array.from({ length: 12 }, (_, i) => (
                      <th key={i}>{i + 1}月</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.year}>
                      <td>{r.calendarYear}年</td>
                      {r.months.map((m) => (
                        <td key={m.month}>{m.rate.toFixed(2)}%</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}















