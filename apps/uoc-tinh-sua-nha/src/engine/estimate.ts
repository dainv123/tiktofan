import {
  CITATION,
  ITEMS,
  SEVERITY_FACTOR,
  WC_M2,
  type City,
  type ItemId,
  type Severity,
} from "../data/catalog";
import {
  parseArea,
  parseFloor,
  parseWc,
  parseYear,
  type Answers,
} from "./formRules";

const CAP_RATIO = 2.5;

export type LineRange = { id: ItemId; p25: number; p75: number };

export type EstimateResult = {
  p25Vnd: number;
  p75Vnd: number;
  ratioBeforeCap: number;
  capped: boolean;
  citationUrl: string;
  flags: { structural: boolean; uncertain: boolean; legal: boolean };
  lines: LineRange[];
};

function yearCoeff(year: number | "empty"): number {
  if (year === "empty") return 1;
  if (year < 1980) return 1.12;
  if (year <= 1999) return 1.06;
  if (year <= 2015) return 1.02;
  return 1;
}

function alleyCoeff(answers: Answers): number {
  if (answers.houseType === "townhouse" && answers.alleyUnder3m) return 1.08;
  return 1;
}

function floorCoeff(answers: Answers, itemId: ItemId): number {
  const floor = parseFloor(answers.floorCount);
  if (answers.houseType === "apartment" && floor !== null && floor >= 8) {
    if (["9", "10", "11", "12", "17", "18", "19", "20", "21"].includes(itemId)) {
      return 1.04;
    }
  }
  return 1;
}

function qtyFor(itemId: ItemId, answers: Answers): number {
  const item = ITEMS.find((row) => row.id === itemId);
  if (!item) return 0;
  const area = parseArea(answers.areaM2) ?? 0;
  const wc = parseWc(answers.wcCount) ?? 0;
  switch (item.qty) {
    case "area":
      return area;
    case "wc":
      return wc * WC_M2;
    case "none":
      return 0;
    default: {
      const _never: never = item.qty;
      return _never;
    }
  }
}

export function estimate(answers: Answers): EstimateResult {
  const city = answers.city as City;
  const y = parseYear(answers.yearBuilt) ?? "empty";
  const lines: LineRange[] = [];

  for (const item of ITEMS) {
    const sev = answers.severityByItemId[item.id];
    if (sev === undefined || sev === "na" || sev === "none") continue;
    if (!item.money) continue;
    const factor = SEVERITY_FACTOR[sev];
    const qty = qtyFor(item.id, answers);
    const rate = item.rates[city];
    const light =
      yearCoeff(y) * alleyCoeff(answers) * floorCoeff(answers, item.id);
    lines.push({
      id: item.id,
      p25: qty * rate.p25 * factor * light,
      p75: qty * rate.p75 * factor * light,
    });
  }

  const mid = lines.reduce((s, l) => s + (l.p25 + l.p75) / 2, 0);
  const halfRms = Math.sqrt(lines.reduce((s, l) => {
    const half = (l.p75 - l.p25) / 2;
    return s + half * half;
  }, 0));
  let p25 = mid - halfRms;
  let p75 = mid + halfRms;
  if (p25 < 0) p25 = 0;
  const ratioBeforeCap = p25 === 0 ? (p75 > 0 ? Infinity : 1) : p75 / p25;
  let capped = false;
  if (p25 > 0 && p75 / p25 > CAP_RATIO) {
    const m = (p25 + p75) / 2;
    const half = (m * (CAP_RATIO - 1)) / (CAP_RATIO + 1);
    p25 = m - half;
    p75 = m + half;
    capped = true;
  }

  const structural = (["1", "2", "3"] as const).some(
    (id) => answers.severityByItemId[id] === "heavy",
  );
  const legal = (["24", "25"] as const).some((id) => {
    const s = answers.severityByItemId[id];
    return s === "light" || s === "heavy";
  });

  return {
    p25Vnd: Math.round(p25),
    p75Vnd: Math.round(p75),
    ratioBeforeCap: Number.isFinite(ratioBeforeCap) ? ratioBeforeCap : 99,
    capped: capped || ratioBeforeCap > CAP_RATIO,
    citationUrl: city === "hcm" ? CITATION.hcm : CITATION.hn,
    flags: {
      structural,
      uncertain: ratioBeforeCap > CAP_RATIO,
      legal,
    },
    lines,
  };
}

export function naiveSumWouldDiffer(lines: LineRange[]): boolean {
  const naiveP25 = lines.reduce((s, l) => s + l.p25, 0);
  const naiveP75 = lines.reduce((s, l) => s + l.p75, 0);
  const mid = lines.reduce((s, l) => s + (l.p25 + l.p75) / 2, 0);
  const halfRms = Math.sqrt(lines.reduce((s, l) => {
    const half = (l.p75 - l.p25) / 2;
    return s + half * half;
  }, 0));
  return Math.abs(naiveP25 - (mid - halfRms)) > 1 || Math.abs(naiveP75 - (mid + halfRms)) > 1;
}

export function legalMoney(lines: LineRange[]): number {
  return lines
    .filter((l) => l.id === "24" || l.id === "25")
    .reduce((s, l) => s + l.p25 + l.p75, 0);
}

export function usesLlm(): false {
  return false;
}

export type { Severity };
