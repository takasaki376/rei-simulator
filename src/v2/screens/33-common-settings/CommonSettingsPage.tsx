"use client";
import { useEffect, useId, useState } from "react";
import { deductionFields, type DeductionKey } from "../../../calculator";
import { Button, Card, Field, Note, Select } from "../../common/ui/components";
import { Footer, PageIntro } from "../../common/ui/PreviewParts";

import {CommonCostSchedule} from "../../common/forms/ScheduleEditor";

type PreviewState = "filled" | "initial" | "legacy" | "error";
type Amounts = Record<DeductionKey, { income: string; resident: string }>;
const states: Record<PreviewState, string> = {
  filled: "入力済み",
  initial: "初期状態",
  legacy: "未分類の引継ぎ額あり",
  error: "入力エラー状態",
};
const amount = (s: string) => Number(s.replaceAll(",", ""));
const error = (s: string) =>
  s !== "" && !/^-?\d+(?:,\d{3})*$/.test(s)
    ? "数値で入力してください。"
    : s !== "" && amount(s) < 0
      ? "0以上の数値を入力してください。"
      : "";
const display = (n: number) => n.toLocaleString("ja-JP");
function seed(state: PreviewState): Amounts {
  const rows = Object.fromEntries(
    deductionFields.map((f) => [f.key, { income: "0", resident: "0" }]),
  ) as Amounts;
  if (state === "filled" || state === "error")
    Object.assign(rows, {
      social: {
        income: state === "error" ? "-1" : "600,000",
        resident: "600,000",
      },
      mutual: { income: "240,000", resident: "240,000" },
      life: {
        income: state === "error" ? "abc" : "50,000",
        resident: "35,000",
      },
      earthquake: { income: "10,000", resident: "5,000" },
      medical: { income: "100,000", resident: "100,000" },
    });
  if (state === "legacy") rows.legacy = { income: "1,000,000", resident: "" };
  return rows;
}
function MoneyInput({
  label,
  value,
  onChange,
  readOnly = false,
  unit = "円",
  hint = "",
  pending = false,
}: {
  label: string;
  value: string;
  onChange?: (s: string) => void;
  readOnly?: boolean;
  unit?: string;
  hint?: string;
  pending?: boolean;
}) {
  const id = useId(),
    message = readOnly ? "" : error(value);
  return (
    <label className="v2-field">
      <span className="v2-tax-mobile-label">{label}</span>
      <div
        className={`v2-input-wrap ${readOnly ? "readonly" : ""} ${message ? "v2-invalid" : ""} ${pending ? "v2-tax-excluded" : ""}`}
      >
        <input
          aria-label={label}
          inputMode={readOnly ? undefined : "numeric"}
          value={value}
          placeholder="未入力"
          readOnly={readOnly}
          aria-invalid={!!message}
          aria-describedby={message || hint ? id : undefined}
          onChange={(e) => onChange?.(e.target.value)}
        />
        <em>{unit}</em>
      </div>
      {(message || hint) && (
        <small id={id} className={message ? "v2-tax-error" : "v2-muted"}>
          {message || hint}
        </small>
      )}
    </label>
  );
}
export function CommonSettingsPage() {
  const [state, setState] = useState<PreviewState>("filled"),
    [rows, setRows] = useState<Amounts>(() => seed("filled"));
  const [scheduleInvalid,setScheduleInvalid]=useState(false);
  const [salary, setSalary] = useState("6,500,000"),
    [revenue, setRevenue] = useState("600,000"),
    [costs, setCosts] = useState("360,000"),
    [birth, setBirth] = useState("1988"),
    [withheld, setWithheld] = useState("0");
  function changeState(next: PreviewState) {
    setState(next);
    setRows(seed(next));
    setSalary(next === "initial" ? "" : "6,500,000");
    setBirth(next === "initial" ? "" : "1988");
    setRevenue(next === "initial" ? "0" : "600,000");
    setCosts(
      next === "initial" ? "0" : next === "error" ? "-10,000" : "360,000",
    );
    setWithheld("0");
  }
  useEffect(() => {
    const value = new URLSearchParams(location.search).get("state");
    if (value && value in states) changeState(value as PreviewState);
  }, []);
  const showLegacy =
    state === "legacy" ||
    amount(rows.legacy.income) > 0 ||
    amount(rows.legacy.resident) > 0;
  const visible = deductionFields.filter(
    (f) => f.key !== "legacy" || showLegacy,
  );
  const invalid = [
    salary,
    revenue,
    costs,
    withheld,
    birth,
    ...visible.flatMap((f) => [
      rows[f.key].income,
      ...(!f.shared && f.key !== "donation" ? [rows[f.key].resident] : []),
    ]),
  ].filter((s) => error(s)).length;
  const total = (kind: "income" | "resident") => {
    if (
      visible.some(
        (f) =>
          error(rows[f.key].income) ||
          (!f.shared && f.key !== "donation" && error(rows[f.key][kind])),
      )
    )
      return "集計できません";
    if (kind === "resident" && showLegacy && rows.legacy.resident === "")
      return "確認待ち";
    return display(
      visible.reduce(
        (sum, f) =>
          sum +
          (kind === "resident" && f.key === "donation"
            ? 0
            : amount(rows[f.key][f.shared ? "income" : kind])),
        0,
      ),
    );
  };
  const update = (
    key: DeductionKey,
    kind: "income" | "resident",
    value: string,
  ) =>
    setRows((previous) => ({
      ...previous,
      [key]: { ...previous[key], [kind]: value },
    }));
  return (
    <>
      <PageIntro
        crumb="ワークスペース / 共通設定"
        title="共通設定"
        description="収入と所得控除を税別に入力し、すべての物件で共通の条件として使用します。"
      />
      <Note>
        <b>全物件共通 / 保存時に3物件を再計算</b>
        <p>
          給与・副業・控除・源泉徴収税額は税効果へ、共通インフレは費用予測へ、NISA利回りは比較画面へ反映します。
        </p>
      </Note>
      <div className="v2-settings-state">
        <Select
          key={state}
          label="デザイン確認用の状態"
          value={states[state]}
          options={Object.values(states)}
          onChange={(s) =>
            changeState(
              (Object.keys(states) as PreviewState[]).find(
                (k) => states[k] === s,
              )!,
            )
          }
        />
        <p className="v2-muted">
          入力例の切替です。実データの読込み・保存・税額計算には接続していません。
        </p>
      </div>
      <div
        className={`v2-settings-banner ${invalid ? "error" : showLegacy ? "warning" : ""}`}
        role={invalid ? "alert" : "status"}
      >
        {invalid ? (
          <>
            <b>入力内容を{invalid}か所確認してください</b>
            　負数・数値以外は入力できません。エラーのある欄の近くに修正内容を表示します。
          </>
        ) : showLegacy ? (
          <>
            <b>未分類の引継ぎ額あり</b>
            　旧合計を保持。住民税の引継ぎ額は所得税から自動換算しません。
          </>
        ) : (
          <>
            <b>{states[state]}</b>　
            {state === "initial"
              ? "収入は未入力、該当しない控除は0円から入力します。"
              : "金額は画面表示用の入力例です。"}
          </>
        )}
      </div>
      <Card title="収入・税務情報 / 年額">
        <div className="v2-grid two">
          <div>
            <MoneyInput
              label="給与収入"
              value={salary}
              onChange={setSalary}
              unit="円 / 年"
            />
          </div>
          <div>
            <MoneyInput
              label="源泉徴収税額"
              value={withheld}
              onChange={setWithheld}
              unit="円 / 年"
              hint="源泉徴収票の「源泉徴収税額」を入力"
            />
          </div>
        </div>
        <div className="v2-settings-income">
          <MoneyInput
            label="副業の年間売上"
            value={revenue}
            onChange={setRevenue}
            unit="円 / 年"
          />
          <MoneyInput
            label="副業の年間経費"
            value={costs}
            onChange={setCosts}
            unit="円 / 年"
          />
          <MoneyInput
            label="副業所得 自動計算"
            value={
              error(revenue) || error(costs)
                ? "—"
                : display(amount(revenue) - amount(costs))
            }
            readOnly
            unit="円 / 年"
            hint={
              error(revenue) || error(costs)
                ? "年間売上・年間経費の入力を確認してください。"
                : "年間売上 − 年間経費"
            }
          />
        </div>
        <div className="v2-settings-income">
          <MoneyInput
            label="生まれ年"
            value={birth}
            onChange={setBirth}
            unit="年"
          />
          <div className="v2-settings-basis">
            <b>給与所得控除・基礎控除は別途自動計算</b>
            <p>
              項目別の所得控除には含めません。既存の計算仕様を引き継ぎます。
            </p>
          </div>
        </div>
      </Card>
      <Card title="所得から差し引かれる金額">
        <p className="v2-muted">
          確定申告書第一表などに記載された控除額を円単位で入力してください。該当しない項目は0円です。基礎控除と給与所得控除は別途自動計算するため、ここには含めません。
        </p>
        <Note>
          <b>住民税欄の確認方法</b>
          <p>
            納税通知書などの所得控除欄を確認してください。所得税の控除額から一律には換算しません。
          </p>
        </Note>
        <p className="v2-muted">
          白：編集可能　　淡いグリーン：自動計算・同額参照（読み取り専用）　　グレー：試算対象外
        </p>
        {showLegacy && (
          <Note warning>
            <b>未分類は、引継ぎ額があるときだけ表示</b>
            <p>
              住民税の額を所得税から一律に換算せず、元の設定を確認して入力します。
            </p>
          </Note>
        )}
        <div className="v2-tax-head">
          <b>申告書の項目</b>
          <b>所得税（円／年）</b>
          <b>住民税（円／年）</b>
        </div>
        {visible.map((f) => (
          <div
            className={`v2-tax-row ${f.key === "legacy" ? "legacy" : ""}`}
            key={f.key}
          >
            <div>
              <b>{f.label}</b>
              {f.key === "mutual" && (
                <p>iDeCoを含む合計額。別途二重に加算しないでください。</p>
              )}
              {["life", "medical"].includes(f.key) && (
                <p>支払額ではなく、控除額を入力してください。</p>
              )}
              {f.key === "dependent" && (
                <p>人数ではなく控除額を入力してください。</p>
              )}
              {f.key === "legacy" && (
                <p>
                  以前の控除合計を保持しています。各項目へ振り分けた金額は未分類から減らし、二重計上を避けてください。
                </p>
              )}
            </div>
            <MoneyInput
              label={`${f.label} 所得税`}
              value={rows[f.key].income}
              onChange={(v) => update(f.key, "income", v)}
            />
            <MoneyInput
              label={`${f.label} 住民税`}
              value={
                f.key === "donation"
                  ? "—"
                  : f.shared
                    ? error(rows[f.key].income)
                      ? "—"
                      : rows[f.key].income
                    : rows[f.key].resident
              }
              readOnly={f.shared || f.key === "donation"}
              pending={f.key === "donation"}
              onChange={(v) => update(f.key, "resident", v)}
              hint={
                f.shared
                  ? error(rows[f.key].income)
                    ? "所得税と共通。所得税側の入力を確認"
                    : "所得税と共通"
                  : f.key === "donation"
                    ? "住民税の寄附金税額控除は試算対象外"
                    : f.key === "legacy" && rows.legacy.resident === ""
                      ? "住民税の引継ぎ額を確認してください。0円なら0を入力します。"
                      : ""
              }
            />
          </div>
        ))}
        <div className="v2-tax-row v2-tax-total">
          <div>
            <b>控除合計</b>
            <p>基礎控除を除く</p>
          </div>
          <MoneyInput
            label="所得税の控除合計"
            value={total("income")}
            readOnly
            unit="円 / 年"
          />
          <MoneyInput
            label="住民税の控除合計"
            value={total("resident")}
            readOnly
            unit="円 / 年"
            hint={
              total("resident") === "確認待ち"
                ? "未分類が未確認のため合計は未確定"
                : ""
            }
          />
        </div>
        <p className="v2-muted">
          未分類の引継ぎ額がある場合は、その金額も各税の控除合計に含みます。エラーを修正すると集計します。
        </p>
        <div className="v2-settings-basis">
          <b>不動産以外の課税所得は、所得税と住民税を分けて確認</b>
          <p>
            所得税：給与収入 − 給与所得控除 ＋ 副業所得 − 所得税の控除合計 −
            所得税の基礎控除
          </p>
          <p>
            住民税：給与収入 − 給与所得控除 ＋ 副業所得 − 住民税の控除合計 −
            住民税の基礎控除
          </p>
          <p>
            給与所得控除・基礎控除は既存のルールで別途自動計算します。この画面で新しい税制判断や控除額の算定は追加しません。
          </p>
        </div>
      </Card>
      <section id="cost-schedule"><CommonCostSchedule profileState={state} onValidityChange={setScheduleInvalid}/></section>
      <Card title="共通の投資比較条件"><div className="v2-grid two"><Field label="NISAの想定利回り" value="4.0" unit="% / 年"/></div></Card>
      <Card title="共通メンテ対象">
        <p className="v2-muted">
          エアコン・給湯器等の基準費用を管理。台数・保証・内部積立は物件ごとの設定です。
        </p>
        <Button href="/v2/settings/maintenance-master">
          共通メンテ対象マスターを開く
        </Button>
      </Card>
      <Note><b>保存前に確認</b><p>全物件・楽観／悲観・全購入プランで共通です。管理組合へ支払う管理費・修繕積立金の改定条件を保存すると、対象の費用予測へ反映されます。</p></Note>
      <div className="v2-actions">
        <Button href="/v2">変更を破棄</Button>
        <Button primary disabled={invalid > 0||scheduleInvalid}>
          3物件への影響を確認して保存
        </Button>
      </div>
      {invalid > 0 && (
        <p className="v2-tax-error">エラーを修正するまで保存できません。</p>
      )}
      <p className="v2-muted">
        画面表示用の入力例です。保存・再計算は未接続です。
      </p>
      <Footer />
    </>
  );
}
