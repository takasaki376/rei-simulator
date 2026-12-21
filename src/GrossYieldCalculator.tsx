import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {useCalculationCompletion} from './DeferredCalculationPanel';
import type { Property } from "./calculator";
import {
  linkedYieldPrice,
  priceAtYield,
  rentAtYield,
  yieldBounds,
  yieldPriceRows,
  type YieldPreview,
} from "./grossYield";

const yen = (n: number) => Math.round(n).toLocaleString("ja-JP");
const priceLabel = (n: number) =>
  `${(n / 10000).toLocaleString("ja-JP", { maximumFractionDigits: 4 })} 万円`;
export function GrossYield({
  property,
  targetYield,
  onYieldChange,
  onPreview,
}: {
  property: Property;
  targetYield: number | undefined;
  onYieldChange: (v: number) => void;
  onPreview?:(preview:YieldPreview)=>void;
}) {
  const listedPrice = property.price * 10000,
    listedRent = property.rent;
  const target =
    targetYield ?? (listedRent > 0 ? (listedRent * 1200) / listedPrice : 5);
  const [price, setPrice] = useState(listedPrice);
  const [draft, setDraft] = useState(String(Number(target.toFixed(4))));
  useEffect(() => setDraft(String(Number(target.toFixed(4)))), [target]);
  const rent = rentAtYield(price, target);
  useEffect(()=>onPreview?.({price,rent,target,listedPrice,listedRent}),[price,rent,target,listedPrice,listedRent,onPreview]);
  const priceRows=useMemo(()=>yieldPriceRows(listedPrice,target),[listedPrice,target]);
  const [pricePage,setPricePage]=useState(0);
  const pageSize=100;
  const pages=Math.max(1,Math.ceil(priceRows.length/pageSize));
  const shownPage=Math.min(pricePage,pages-1);
  useCalculationCompletion(Number.isFinite(price)&&Number.isFinite(rent)&&target>0);
  const bounds = yieldBounds(listedPrice, listedRent, target);
  const outside =
    price < bounds.priceMin - 1e-5 ||
    price > bounds.priceMax + 1e-5 ||
    rent < bounds.rentMin - 1e-5 ||
    rent > bounds.rentMax + 1e-5;
  const movePrice = (candidate: number) => {
    const next = linkedYieldPrice(candidate, listedPrice, listedRent, target);
    if (next !== null) setPrice(next);
  };
  const sliderStyle = (value: number, min: number, max: number) =>
    ({
      "--progress": `${Math.max(0, Math.min(100, ((value - min) / (max - min || 1)) * 100))}%`,
    }) as CSSProperties;
  return (
    <section className="card gross-yield-card">
      <div className="section-title">
        <h2>表面利回りから価格・賃料を計算</h2>
        <span className="pill">目標利回りは全物件共通</span>
      </div>
      <p className="section-description">
        選択中：{property.name || "名称未設定"}
        。①の登録額を掲載額として使用します。ここで動かした計算値は、登録済みの価格・賃料を書き換えません。
      </p>
      <div className="gross-yield-listed">
        <span>
          掲載販売価格<strong>{priceLabel(listedPrice)}</strong>
        </span>
        <span>
          掲載月額賃料<strong>{yen(listedRent)} 円／月</strong>
        </span>
        <span>
          掲載額の表面利回り
          <strong>{((listedRent * 1200) / listedPrice).toFixed(2)} %</strong>
        </span>
      </div>
      <label className="field gross-yield-target">
        <span>目標の表面利回り</span>
        <div className="input-wrap">
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            max="1000"
            step="0.01"
            value={draft}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setDraft(e.target.value);
              const v = e.target.valueAsNumber;
              if (Number.isFinite(v) && v >= 0.01 && v <= 1000)
                onYieldChange(v);
            }}
            onBlur={() => setDraft(String(Number(target.toFixed(4))))}
          />
          <em>%</em>
        </div>
        <small>入力時は現在の販売価格を据え置き、月額賃料を計算します。</small>
      </label>
      <div className="gross-yield-controls">
        <div className="gross-yield-control">
          <div className="slider-group">
            <div className="slider-label">
              <label htmlFor="yield-price">計算上の販売価格</label>
              <strong>{priceLabel(price)}</strong>
            </div>
            <input
              id="yield-price"
              type="range"
              min={bounds.priceMin}
              max={bounds.priceMax}
              step="any"
              value={Math.max(
                bounds.priceMin,
                Math.min(bounds.priceMax, price),
              )}
              disabled={!bounds.feasible}
              style={sliderStyle(price, bounds.priceMin, bounds.priceMax)}
              aria-valuetext={priceLabel(price)}
              onChange={(e) => movePrice(Number(e.target.value))}
            />
            <div className="range-ends">
              <span>{priceLabel(bounds.priceMin)}（掲載額の½）</span>
              <span>{priceLabel(bounds.priceMax)}（掲載額の２倍）</span>
            </div>
          </div>
          <button
            className="outline-button"
            onClick={() => setPrice(listedPrice)}
          >
            販売価格を掲載額にリセット
          </button>
        </div>
        <div className="gross-yield-control">
          <div className="slider-group">
            <div className="slider-label">
              <label htmlFor="yield-rent">計算上の月額賃料</label>
              <strong>{yen(rent)} 円／月</strong>
            </div>
            <input
              id="yield-rent"
              type="range"
              min={bounds.rentMin}
              max={bounds.rentMax}
              step="any"
              value={Math.max(bounds.rentMin, Math.min(bounds.rentMax, rent))}
              disabled={!bounds.feasible}
              style={sliderStyle(rent, bounds.rentMin, bounds.rentMax)}
              aria-valuetext={`${yen(rent)}円／月`}
              onChange={(e) =>
                movePrice(priceAtYield(Number(e.target.value), target))
              }
            />
            <div className="range-ends">
              <span>{yen(bounds.rentMin)}円（掲載額の½）</span>
              <span>{yen(bounds.rentMax)}円（掲載額の２倍）</span>
            </div>
          </div>
          <button
            className="outline-button"
            onClick={() => setPrice(priceAtYield(listedRent, target))}
          >
            賃料を掲載額にリセット
          </button>
        </div>
      </div>
      {!bounds.feasible ? (
        <p className="deduction-notice" role="status">
          この利回りでは、価格・賃料の両方を掲載額の½～２倍に収められません。利回りを見直すとスライダーを操作できます。掲載賃料が０円の場合は①に掲載賃料を入力してください。
        </p>
      ) : outside ? (
        <p className="deduction-notice" role="status">
          据え置き・リセットを優先したため、連動する金額がスライダー範囲外になっています。表示金額は目標利回りの計算値です。スライダーを動かすと、両方が範囲内になる金額に調整します。
        </p>
      ) : null}
      <div className="projection-summary">
        <span>
          維持する表面利回り
          <strong>
            {target.toLocaleString("ja-JP", { maximumFractionDigits: 4 })} %
          </strong>
        </span>
        <span>
          年間満室賃料<strong>{yen(rent * 12)} 円</strong>
        </span>
      </div>
      <section className="gross-yield-price-list" aria-labelledby="yield-price-list-heading">
        <div className="section-title"><h3 id="yield-price-list-heading">目標利回りを固定した販売価格・賃料一覧</h3><span className="pill">目標 {target.toLocaleString('ja-JP',{maximumFractionDigits:4})}%</span></div>
        <p className="fine-print">掲載販売価格の半額以上〜２倍以下で、100万円単位の価格を高い順に表示します。半額は100万円単位で切り上げ、２倍は切り下げます。月額賃料＝各行の販売価格×目標利回り÷100÷12。賃料は表示時に１円単位へ丸めています。</p>
        {priceRows.length?<><div className="gross-yield-table-scroll" tabIndex={0} role="region" aria-label="販売価格別の目標月額賃料"><table><thead><tr><th scope="col">販売価格（万円）</th><th scope="col">目標利回りになる月額賃料（円／月）</th></tr></thead><tbody>{priceRows.slice(shownPage*pageSize,(shownPage+1)*pageSize).map(row=><tr key={row.price} className={Math.abs(row.price-listedPrice)<.01?'gross-yield-listed-row':undefined}><th scope="row">{(row.price/10000).toLocaleString('ja-JP')} 万円{Math.abs(row.price-listedPrice)<.01&&<small>掲載価格</small>}</th><td>{yen(row.rent)} 円／月</td></tr>)}</tbody></table></div>{pages>1&&<div className="gross-yield-pagination"><button type="button" className="outline-button" disabled={shownPage===0} onClick={()=>setPricePage(shownPage-1)}>前の100件</button><span>{shownPage+1} / {pages}ページ（全{priceRows.length.toLocaleString('ja-JP')}件）</span><button type="button" className="outline-button" disabled={shownPage===pages-1} onClick={()=>setPricePage(shownPage+1)}>次の100件</button></div>}</>:<p>この価格帯には、半額〜２倍の範囲に収まる100万円単位の価格がありません。</p>}
      </section>
      <p className="fine-print">
        表面利回り＝月額賃料×12÷販売価格×100。空室・運営費・税金・諸費用は含みません。スライダー操作では利回りを保ち、価格・賃料とも掲載額の½～２倍に収まる範囲で連動します。片方のリセット時も利回りを保ち、もう片方を再計算します。金額は表示時に丸めています。
      </p>
    </section>
  );
}
