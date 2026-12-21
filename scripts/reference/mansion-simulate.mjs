const areaBands = [[20, "20㎡未満"], [25, "20–24㎡"], [30, "25–29㎡"], [40, "30–39㎡"]];
const shifts = { "楽観": 0.01, "標準": 0, "悲観": -0.01 };

function ratioAt(series, year) {
  if (!series) return null;
  const years = Object.keys(series).map(Number).sort((a, b) => a - b);
  if (year < years[0] || year > years.at(-1)) return null;
  if (series[year] > 0) return series[year];
  const after = years.findIndex(value => value > year);
  if (after <= 0) return null;
  const left = years[after - 1];
  const right = years[after];
  if (!(series[left] > 0 && series[right] > 0)) return null;
  const weight = (year - left) / (right - left);
  return Math.exp(Math.log(series[left]) * (1 - weight) + Math.log(series[right]) * weight);
}

export function simulate(model, input) {
  if (model.schemaVersion !== 1) throw new Error("Unsupported model schema");
  const { region, purchasePrice, age, area, walkMinutes, years,
    baseYear = 2026, scenario = "標準", cohort = "1R・1K",
    marketMode = "手入力", marketGrowth = 0, demandElasticity,
    scenarioShifts = shifts } = input;

  if (!model.regions.includes(region) || !Number.isFinite(purchasePrice) || purchasePrice <= 0
    || !Number.isInteger(age) || age < 0 || !Number.isFinite(area) || area <= 0
    || !Number.isInteger(years) || years < 0 || !Number.isInteger(baseYear)
    || (walkMinutes != null && (!Number.isFinite(walkMinutes) || walkMinutes < 0))
    || !Object.hasOwn(shifts, scenario)
    || !["1R・1K", "面積帯", "全体"].includes(cohort)
    || !["手入力", "需給感度"].includes(marketMode)) {
    return { status: "invalid_input" };
  }
  const walk = walkMinutes == null || walkMinutes > 20
    ? model.walkGroups[2] : walkMinutes <= 10 ? model.walkGroups[0] : model.walkGroups[1];
  const group = cohort === "面積帯"
    ? areaBands.find(([ceiling]) => area < ceiling)?.[1] ?? "40㎡以上"
    : cohort;
  const profile = model.profiles[[region, group, walk].join("|")];
  const saleAge = age + years;
  const saleYear = baseYear + years;
  if (!profile) return { status: "insufficient_data", saleAge, saleYear, group, walk };
  const { index, nearby, minAge, maxAge, referenceArea, areaAgeCoefficient } = profile;
  if (saleAge >= index.length) return { status: "age_out_of_range", saleAge, saleYear };
  if (!(index[age] > 0 && index[saleAge] > 0)) {
    return { status: "invalid_curve_value", saleAge, saleYear };
  }
  const ageFactor = index[saleAge] / index[age]
    * Math.exp(areaAgeCoefficient * Math.log(area / referenceArea) * years / 10);

  let marketFactor = 1;
  if (years && marketMode === "手入力") {
    const growth = marketGrowth + scenarioShifts[scenario];
    if (!(Number.isFinite(growth) && growth > -1)) return { status: "invalid_market_growth", ageFactor };
    marketFactor = (1 + growth) ** years;
  } else if (years && marketMode === "需給感度") {
    const series = model.marketDemandSupplyRatio[[region, scenario].join("|")];
    const before = ratioAt(series, baseYear);
    const after = ratioAt(series, saleYear);
    if (!Number.isFinite(demandElasticity) || before == null || after == null) {
      return { status: "market_assumptions_missing", saleAge, saleYear, ageFactor };
    }
    marketFactor = (after / before) ** demandElasticity;
  }

  const price = purchasePrice * ageFactor * marketFactor;
  if (!Number.isFinite(price) || price <= 0) return { status: "invalid_result" };
  const retention = price / purchasePrice;
  const [low, high] = profile.errorFactors;
  const support = age < minAge || saleAge > maxAge ? "extrapolation"
    : Math.min(nearby[age], nearby[saleAge]) < model.minNearby ? "low_density" : "supported";
  return {
    status: "ok", modelVersion: model.modelVersion, model: profile.model, support,
    group, walk, saleAge, saleYear, ageFactor, marketFactor, price, retention,
    declineAmount: purchasePrice - price,
    averageAnnualDecline: years ? 1 - retention ** (1 / years) : null,
    referenceLow: years ? price * low : price, referenceHigh: years ? price * high : price,
    trainN: profile.trainN, validationN: profile.validationN,
    nearbyStart: nearby[age], nearbyEnd: nearby[saleAge],
  };
}
