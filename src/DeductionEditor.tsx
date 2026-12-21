import {
  deductionFields,
  deductionTotals,
  emptyDeductions,
  type Profile,
  type DeductionKey,
} from "./calculator";
const yen = (n: number) => Math.round(n).toLocaleString("ja-JP");
export function DeductionEditor({
  profile,
  onChange,
}: {
  profile: Profile;
  onChange: (p: Profile) => void;
}) {
  const items = profile.deductionItems ?? emptyDeductions(),
    totals = deductionTotals(profile);
  function update(
    key: DeductionKey,
    kind: "income" | "resident",
    amount: number,
    shared: boolean,
  ) {
    if (!Number.isFinite(amount) || amount < 0 || amount > 100000000) return;
    const row = shared
      ? { income: amount, resident: amount }
      : { ...items[key], [kind]: amount };
    onChange({ ...profile, deductionItems: { ...items, [key]: row } });
  }
  return (
    <section className="deduction-editor" aria-labelledby="deduction-title">
      <h3 id="deduction-title">所得から差し引かれる金額</h3>
      <p>
        確定申告書第一表の各欄から「控除額」を円単位で転記してください。該当しない項目は0円です。基礎控除と給与所得控除は別途自動計算するため、ここには含めません。
      </p>
      <p>
        住民税欄は納税通知書の所得控除欄等から入力してください。所得税から一律換算できない項目は個別入力です。過去年の申告額を使う場合は2026年分の見込みに合わせて修正してください。
      </p>
      {!profile.saved && (
        <div className="deduction-notice">
          社会保険料110万円はサンプルです。申告書の実額に置き換えてください。
        </div>
      )}
      {(items.legacy.income > 0 || items.legacy.resident > 0) && (
        <div className="deduction-notice">
          以前の控除合計は「未分類」に保持しています。各項目へ振り分ける際は、二重計上を避けるため未分類を0円にしてください。
        </div>
      )}
      <div className="deduction-table">
        <div className="deduction-table-head">
          <span>申告書の項目</span>
          <span>所得税（円）</span>
          <span>住民税（円）</span>
        </div>
        {deductionFields
          .filter(
            (f) =>
              f.key !== "legacy" ||
              items.legacy.income > 0 ||
              items.legacy.resident > 0,
          )
          .map((f) => (
            <div className="deduction-entry" key={f.key}>
              <div className="deduction-description">
                <strong>{f.label}</strong>
                <small>{f.hint}</small>
              </div>
              <label>
                <span className="sr-only">{f.label} 所得税</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000000}
                  step={1}
                  value={items[f.key].income}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    if (e.target.value === "")
                      update(f.key, "income", 0, f.shared);
                    else
                      update(f.key, "income", e.target.valueAsNumber, f.shared);
                  }}
                />
              </label>
              <label>
                <span className="sr-only">{f.label} 住民税</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000000}
                  step={1}
                  value={items[f.key].resident}
                  readOnly={f.shared || f.key === "donation"}
                  aria-readonly={f.shared || f.key === "donation"}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    if (e.target.value === "")
                      update(f.key, "resident", 0, false);
                    else
                      update(f.key, "resident", e.target.valueAsNumber, false);
                  }}
                />
                {f.shared && <small>所得税と共通</small>}
                {f.key === "donation" && <small>税額控除は対象外</small>}
              </label>
            </div>
          ))}
        <div className="deduction-table-total">
          <span>
            控除合計<small>基礎控除を除く</small>
          </span>
          <strong data-tax-label="所得税">
            {yen(totals.income)}
            <small> 円</small>
          </strong>
          <strong data-tax-label="住民税">
            {yen(totals.resident)}
            <small> 円</small>
          </strong>
        </div>
      </div>
      <p>
        この試算では入力した控除額を投資前後で共通使用します。所得や扶養状況の変化による各控除の再判定は行いません。医療費・雑損・寄附金の所得連動部分も再計算しません。
      </p>
      <div className="deduction-references">
        <a
          href="https://www.keisan.nta.go.jp/r7yokuaru_sp/cat2/cat22/scid1575.html"
          target="_blank"
          rel="noreferrer"
        >
          国税庁：各所得控除の概要 ↗
        </a>
        <a
          href="https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/y-shizei/kojin-shiminzei-kenminzei/kojin-shiminzei-shosai/shotokukoujoR8.html"
          target="_blank"
          rel="noreferrer"
        >
          住民税の控除額の参考（横浜市） ↗
        </a>
      </div>
    </section>
  );
}
