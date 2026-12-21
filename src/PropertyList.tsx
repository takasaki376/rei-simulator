import {propertyDisplayOrder} from './propertyDisplayOrder';
import {useEffect,useRef} from 'react';
import {buildingStructures} from "./building";
import {useCalculationCompletion} from './DeferredCalculationPanel';
import {AssessmentBadge} from './PropertyAssessmentEditor';
import {amenityItems,documentItems,normalizeAssessment,riskItems} from './propertyAssessment';
import { buildingAgeAt, buildingAgeText } from "./building";
import {
  compareProperties,
  propertyLink,
  selectedManagementCompany,
  type Portfolio,
} from "./portfolio";
import {
  initialCash,
  type Profile,
  type ProjectionSettings,
} from "./calculator";

const yen = (n: number) => Math.round(n).toLocaleString("ja-JP");
const signed = (n: number) =>
  `${n >= -0.000001 ? "+" : "−"}${yen(Math.abs(n))}`;
export function PropertyList({
  portfolio,
  profile,
  projection,
  onSelect,
  onAdd,
  onDelete,
}: {
  portfolio: Portfolio;
  profile: Profile;
  projection: ProjectionSettings;
  onSelect: (id: string, results: boolean) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
}) {
  const order=new Map(propertyDisplayOrder(portfolio).map((entry,index)=>[entry.id,index]));
  const rows = compareProperties(portfolio, profile, projection).sort((a,b)=>order.get(a.entry.id)!-order.get(b.entry.id)!);
  const scrollRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=scrollRef.current;if(!element)return;
    const resize=()=>{
      const top=Math.max(16,element.getBoundingClientRect().top);
      element.style.setProperty('--property-list-height',`${Math.max(160,Math.min(640,window.innerHeight-top-24))}px`);
    };
    resize();
    const observer=new ResizeObserver(resize);
    if(element.parentElement)observer.observe(element.parentElement);
    window.addEventListener('resize',resize);window.addEventListener('scroll',resize,{passive:true});
    return ()=>{observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('scroll',resize);};
  },[]);
  useCalculationCompletion(rows.every(row=>row.recovery!==null));
  return (
    <section className="comparison-section">
      <div className="comparison-toolbar">
        <div>
          <h2>登録物件一覧</h2>
          <p>
            {rows.length}
            件を物件に紐づく委託会社のローン・空室率と、物件ごとの将来条件で比較しています。
          </p>
        </div>
        <button className="primary-button" onClick={onAdd}>
          ＋ 物件を登録
        </button>
      </div>
      <div className="portfolio-common">
        <span>試算条件・売却条件は各物件の③で設定できます。</span>
      </div>
      {rows.some(row=>!row.recovery) && (
        <p role="alert" className="deduction-notice">
          金利・家賃の期間設定にエラーがある物件があります。該当物件の③で修正すると売却時の総損益を表示します。
        </p>
      )}
      <div className="comparison-scroll property-list-scroll" ref={scrollRef} tabIndex={0} role="region" aria-label="登録物件一覧（縦横にスクロールできます）">
        <table className="property-list-table">
          <thead>
            <tr>
              {[
                "物件名",
                "物件種別／戸数",
                "修繕・管理の比較評価",
                "書類・その他の懸念",
                "設備・入居条件",
                "委託先",
                "ローン・空室率",
                "建築年月／経過期間",
                "最寄り駅",
                "購入価格",
                "月額家賃",
                "表面利回り",
                "実質利回り",
                "毎月CF（初期条件・本業税効果除く）",
                "初期自己負担",
                "試算・売却条件",
                "売却価格",
                "売却時残債",
                "売却時の総損益（譲渡所得税控除後）",
                "売却込み損益分岐点",
                "操作",
              ].map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ entry, property, result, recovery, projection }) => (
              <tr
                key={entry.id}
                className={
                  entry.id === portfolio.selectedId
                    ? "selected-property-row"
                    : ""
                }
              >
                <th scope="row">
                  <button
                    className="property-name-link"
                    onClick={() => onSelect(entry.id, true)}
                  >
                    {property.name || "名称未設定"}
                  </button>
                  {propertyLink(property.url) && (
                    <a
                      className="property-source-link"
                      href={propertyLink(property.url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${property.name || "名称未設定"}の掲載元を開く`}
                    >
                      掲載元を開く ↗
                    </a>
                  )}
                  {entry.id === portfolio.selectedId && (
                    <small className="pill">選択中</small>
                  )}
                </th>
                <td>{property.propertyType==='apartmentBuilding'?`一棟アパート／${property.unitCount??'未登録'}${property.unitCount===undefined?'':'戸'}`:`区分マンション${property.unitCount===undefined?'':`／総${property.unitCount}戸`}`}</td>
                <td><AssessmentBadge value={property.assessment}/></td>
                <td><AssessmentComparison value={property.assessment} kind="risks"/></td>
                <td><AssessmentComparison value={property.assessment} kind="amenities"/></td>
                <td>
                  {selectedManagementCompany(portfolio, entry.id)?.name ||
                    "未選択（従来設定）"}
                </td>
                <td className="company-finance-cell">
                  <span>
                    {selectedManagementCompany(portfolio, entry.id)?.finance
                      ?.bankName || "銀行名未登録"}
                  </span>
                  <span>
                    金利 {property.rate}%／{property.years}年
                  </span>
                  <span>
                    頭金 {yen(property.down)}万円／空室率 {property.vacancy}%
                  </span>
                </td>
                <td>
                  {property.constructionYear === undefined
                    ? "未登録"
                    : `${property.constructionYear}年${property.constructionMonth?property.constructionMonth+"月":"（月未選択）"}／${buildingAgeText(buildingAgeAt(property.constructionYear, projection.startYear ?? 2026,property.constructionMonth))}`}
                </td>
                <td>{property.nearestStation || "未登録"}</td>
                <td>{yen(property.price)}万円</td>
                <td>{yen(property.rent)}円</td>
                <td data-yield="gross">{result.yield.toFixed(2)}%</td>
                <td data-yield="net" className={result.netYield<0?"negative-text":""}>{result.netYield.toFixed(2)}%</td>
                <td className={result.cf >= 0 ? "positive" : "negative-text"}>
                  {signed(result.cf)}円
                </td>
                <td>
                  {(initialCash(property) / 10000).toLocaleString("ja-JP", {
                    maximumFractionDigits: 4,
                  })}
                  万円
                  {(selectedManagementCompany(portfolio, entry.id)?.finance
                    ?.down ?? portfolio.finance.down) > property.price && (
                    <small className="down-limit-note">
                      頭金は購入価格まで
                    </small>
                  )}
                </td>
                <td>
                  <span>{projection.startYear??2026}年開始／{projection.horizon}年間</span><br/>
                  <span>売却：{recovery?`${recovery.selected.calendarYear}年${recovery.selected.month}月末`:'未計算'}</span><br/>
                  <span>購入価格の{projection.salePriceRatio??100}%／諸費用{yen(projection.saleCosts??0)}万円</span>
                </td>
                <td>
                  {recovery
                    ? `${yen(recovery.selected.salePrice / 10000)}万円`
                    : "—"}
                </td>
                <td>
                  {recovery
                    ? `${yen(recovery.selected.balance / 10000)}万円`
                    : "—"}
                </td>
                <td
                  className={
                    recovery && recovery.selected.saleProfitAfterTransferTax >= -0.000001
                      ? "positive"
                      : "negative-text"
                  }
                >
                  {recovery ? `${signed(recovery.selected.saleProfitAfterTransferTax)}円` : "—"}
                </td>
                <td>
                  {recovery
                    ? recovery.saleBreakEven
                      ? `${recovery.saleBreakEven.calendarYear}年${recovery.saleBreakEven.month}月`
                      : "期間内は未回収"
                    : "—"}
                </td>
                <td>
                  <div className="property-row-actions">
                    <button
                      className="text-link"
                      onClick={() => onSelect(entry.id, false)}
                    >
                      編集
                    </button>
                    <button
                      className="text-link"
                      onClick={() => onSelect(entry.id, true)}
                    >
                      結果
                    </button>
                    <button
                      className="text-link"
                      disabled={rows.length <= 1}
                      onClick={() => onDelete(entry.id)}
                      aria-label={`${property.name || "名称未設定"}を削除`}
                    >
                      削除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fine-print">
        表面利回り・実質利回りは①と同じ登録条件の計算値です。実質利回りは空室反映後の年間家賃から年間運営費を引き、販売価格・購入諸費用・不動産取得税の合計で割ります。ローン返済・減価償却・本業税効果・更新料・臨時メンテ費は含めません。毎月のCFは初期の借入金利・家賃による収支です。売却時の総損益は各物件に設定した売却時期
        までの金利・家賃変動、初期自己負担、残債精算を含みます。各物件を単独で購入する場合の比較で、全物件を同時保有した合算ではありません。
      </p>
      <p className="fine-print">
        物件情報と物件ごとの試算条件を、このブラウザに自動保存します。委託会社の頭金設定が購入価格を超える物件では、実際の頭金を購入価格までとして計算します。
      </p>
    </section>
  );
}

function AssessmentComparison({value,kind}:{value:unknown;kind:'risks'|'amenities'}){
 const a=normalizeAssessment(value)??{};
 if(kind==='amenities'){
  const known=amenityItems.filter(([id])=>a.amenities?.[id]&&a.amenities[id]!=='unknown');
  return <details className="assessment-comparison"><summary>設備確認 {known.length}/{amenityItems.length}{a.stationMinutes!==undefined?`／徒歩${a.stationMinutes}分`:''}</summary>{known.length?known.map(([id,label])=><div key={id}>{label}：{a.amenities?.[id]==='yes'?'あり・可':a.amenities?.[id]==='some'?'一部・条件付き':'なし・不可'}</div>):<p>未登録</p>}</details>;
 }
 const docs=documentItems.filter(([id])=>a.documents?.[id]==='verified');
 const concerns=riskItems.filter(([id])=>['partial','issue'].includes(a.risks?.[id]?.status??''));
 const missing=documentItems.filter(([id])=>['lost','notIssued','unseen','pending'].includes(a.documents?.[id]??''));
 return <details className="assessment-comparison"><summary>書類確認 {docs.length}/{documentItems.length}／要確認 {concerns.length+missing.length}件</summary>{missing.map(([id,label])=><div key={id}>{label}：{{lost:'紛失',notIssued:'未発行',unseen:'未閲覧',pending:'取得予定'}[a.documents![id]]}</div>)}{concerns.map(([id,label])=><div key={id}>{label}：{a.risks?.[id]?.note||'要確認'}</div>)}<small>未入力の書類・リスクも①で確認してください。</small></details>;
}


