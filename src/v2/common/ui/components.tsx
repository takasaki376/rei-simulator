"use client";
import {PropertyActions} from "../navigation/PropertyActions";
import Link from "next/link";
import {CalendarDays} from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { usePreview } from "../layout/V2Shell";

export function Button({
  children,
  onClick,
  primary = false,
  href,
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  href?: string;
  disabled?: boolean;
  className?: string;
}) {
  const { notify } = usePreview();
  const path = usePathname();
  const target =
    href === "/v2/export" ? href + "?from=" + encodeURIComponent(path) : href;
  const cls = `v2-button ${primary ? "primary" : ""} ${className}`;
  return target ? (
    <Link className={cls} href={target}>
      {children}
    </Link>
  ) : (
    <button
      type="button"
      disabled={disabled}
      className={cls}
      onClick={
        onClick ??
        (() =>
          notify(
            "デザインプレビューです。この操作の実データ処理は、後から接続します。",
          ))
      }
    >
      {children}
    </button>
  );
}
export function TextLink({
  children,
  href,
  onClick,
  ariaCurrent,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  ariaCurrent?: "page";
}) {
  const { notify } = usePreview();
  return href ? (
    <Link className="v2-textlink" href={href} aria-current={ariaCurrent}>
      {children}
    </Link>
  ) : (
    <button
      type="button"
      className="v2-textlink"
      onClick={onClick ?? (() => notify("この詳細画面はデザイン準備中です。"))}
    >
      {children}
    </button>
  );
}
export function Card({
  children,
  title,
  action,
  className = "",
}: {
  children: ReactNode;
  title?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`v2-card ${className}`}>
      {title && (
        <div className="v2-card-heading">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Heading({
  title,
  description,
  crumb,
  actions,
  tag,
}: {
  title: string;
  description?: string;
  crumb?: string;
  actions?: ReactNode;
  tag?: string;
}) {
  return (
    <div className="v2-page-heading">
      <div>
        {crumb && <p className="v2-crumb">{crumb}</p>}
        <h1>
          {title}
          {tag && <span className="v2-badge">{tag}</span>}
        </h1>
        {description && <p className="v2-muted">{description}</p>}
      </div>
      {actions && <div className="v2-actions">{actions}</div>}
    </div>
  );
}
export function PropertyTabs({
  active = "results",
}: {
  active?: "results" | "conditions" | "assessment";
}) {
  return (
    <div className="v2-property-tabs"><nav className="v2-property-tab-links" aria-label="物件の画面">
      <Link href="/v2" aria-current={active === "results" ? "page" : undefined}>
        シミュレーション結果
      </Link>
      <Link
        href="/v2/conditions"
        aria-current={active === "conditions" ? "page" : undefined}
      >
        条件を入力
      </Link>
      <Link
        href="/v2/assessment"
        aria-current={active === "assessment" ? "page" : undefined}
      >
        物件評価・書類
      </Link>
    </nav><PropertyActions/></div>
  );
}
export function Steps({ active = 1 }: { active?: number }) {
  return (
    <nav className="v2-steps" aria-label="条件入力のステップ">
      <Link href="/v2/conditions" className={active === 1 ? "active" : ""}>
        物件情報・費用
      </Link>
      <Link href="/v2/depreciation" className={active === 4 ? "active" : ""}>土地・建物評価・減価償却</Link>
      <Link
        href="/v2/finance-conditions"
        className={active === 2 ? "active" : ""}
      >
        委託先・融資
      </Link>
      <Link href="/v2/maintenance" className={active === 3 ? "active" : ""}>
        メンテ計画
      </Link>
        <Link href="/v2/purchase-conditions" className={active === 5 ? "active" : ""}>購入時の条件</Link>
    </nav>
  );
}
export function Metric({
  label,
  value,
  detail,
  green = false,
}: {
  label: string;
  value: string;
  detail: ReactNode;
  green?: boolean;
}) {
  return (
    <div className={`v2-metric ${green ? "green" : ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
export function Field({
  label,
  displayLabel,
  value,
  unit = "",
  placeholder,
  readOnly = false,
  type = "text",
  onChange,
  min, max, step, maxLength,
}: {
  label: string;
  displayLabel?: string;
  value?: string;
  unit?: string;
  placeholder?: string;
  readOnly?: boolean;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
  maxLength?: number;
  onChange?: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isMonth = !readOnly && (type === "month" || (type === "text" && (unit === "年月" || label.endsWith("年月"))));
  const inputType = isMonth ? "month" : type;
  const monthValue = value?.replace(/^(\d{4})\s*[\/年-]\s*(\d{1,2})(?:月)?$/, (_,year,month) => year + "-" + month.padStart(2,"0"));
  return (
    <label className="v2-field">
        <span>{displayLabel ?? label}</span>
      <div className={`v2-input-wrap ${readOnly ? "readonly" : ""}`}>
        <input
          ref={inputRef}
          type={inputType}
          aria-label={label}
          defaultValue={isMonth ? monthValue : value}
          min={isMonth ? "1000-01" : min}
          max={isMonth ? "9999-12" : max}
          step={step}
          maxLength={maxLength}
          inputMode={inputType === "number" ? (step === 1 ? "numeric" : "decimal") : undefined}
          placeholder={placeholder}
          readOnly={readOnly}
          onChange={(e) => onChange?.(e.target.value)}
        />
        {unit && !isMonth && <em>{unit}</em>}
        {isMonth && <button type="button" className="v2-month-picker" aria-label={`${label}をカレンダーで選択`} onClick={() => {const input=inputRef.current;if(!input)return;try{input.showPicker();}catch{input.focus();}}}><CalendarDays size={18} aria-hidden="true"/></button>}
      </div>
    </label>
  );
}
export function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (string | {value:string;label:string})[];
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="v2-field">
      <span>{label}</span>
      <select
        aria-label={label}
        defaultValue={value ?? (typeof options[0] === "string" ? options[0] : options[0]?.value)}
        onChange={(e) => onChange?.(e.target.value)}
      >
        {options.map((o) => (
          <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>{typeof o === "string" ? o : o.label}</option>
        ))}
      </select>
    </label>
  );
}
export function Rows({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="v2-rows">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Note({
  children,
  warning = false,
}: {
  children: ReactNode;
  warning?: boolean;
}) {
  return (
    <div className={`v2-note ${warning ? "warning" : ""}`}>{children}</div>
  );
}
export function Footer() {
  return (
    <footer className="v2-footer">
      試算は将来の収益を保証しません。サンプルデータ・デザイン確認用 ／
      計算・実データ保存は未接続です。
    </footer>
  );
}
export function LineChart({
  label = "累計CF",
  value = "+96万円",
}: {
  label?: string;
  value?: string;
}) {
  return (
    <div className="v2-chart">
      <svg
        viewBox="0 0 740 218"
        role="img"
        aria-label={`${label}のサンプルグラフ`}
      >
        <g stroke="#d7e2db">
          {[25, 100, 175].map((y) => (
            <line key={y} x1="48" y1={y} x2="735" y2={y} />
          ))}
        </g>
        <g fill="#71817a" fontSize="11">
          <text x="0" y="30">
            100万
          </text>
          <text x="6" y="105">
            50万
          </text>
          <text x="6" y="180">
            0万
          </text>
          {[2026, 2028, 2030, 2032, 2034, 2036].map((year, i) => (
            <text
              key={year}
              textAnchor={i === 5 ? "end" : "start"}
              x={i === 5 ? 735 : 43 + i * 136}
              y="205"
            >
              {year}
            </text>
          ))}
        </g>
        <path d="M48 175 L735 29 L735 175 Z" fill="#ecf4ef" />
        <path d="M48 175 L735 29" stroke="#185f4c" strokeWidth="3" />
        <circle cx="735" cy="29" r="4" fill="#185f4c" />
        <g>
          <rect x="550" y="39" width="162" height="62" rx="6" fill="#195e4b" />
          <text x="564" y="61" fontSize="11" fill="#cbded6">
            2036年12月
          </text>
          <text x="564" y="84" fontSize="14" fontWeight="700" fill="white">
            {label} {value}
          </text>
        </g>
      </svg>
    </div>
  );
}
export function Bars() {
  return (
    <div
      className="v2-bars"
      role="img"
      aria-label="全物件の年間キャッシュフローのサンプル"
    >
      <div>
        {["+9.6", "+4.8", "+69.6", "+69.6", "+69.6", "+69.6", "+60"].map(
          (v, i) => (
            <span key={i}>
              <small>{v}</small>
              <i
                style={{
                  height: i === 0 ? 15 : i === 1 ? 8 : i === 6 ? 90 : 104,
                  background: i === 6 ? "#195e4b" : "#9abca9",
                }}
              />
              <small>{[2026, 2028, 2030, 2032, 2034, 2036, 2037][i]}</small>
            </span>
          ),
        )}
      </div>
    </div>
  );
}
