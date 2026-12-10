import {
  DISTRICTS,
  ITEMS,
  type City,
  type HouseType,
  type ItemId,
  type Severity,
} from "../data/catalog";

export type Answers = {
  houseType: HouseType | "";
  city: City | "";
  districtId: string;
  areaM2: string;
  wcCount: string;
  yearBuilt: string;
  alleyUnder3m: boolean;
  floorCount: string;
  severityByItemId: Partial<Record<ItemId, Severity>>;
};

export const emptyAnswers = (): Answers => ({
  houseType: "",
  city: "",
  districtId: "",
  areaM2: "",
  wcCount: "",
  yearBuilt: "",
  alleyUnder3m: false,
  floorCount: "",
  severityByItemId: {},
});

export function itemVisible(item: (typeof ITEMS)[number], houseType: HouseType | ""): boolean {
  if (!houseType) {
    return !item.apartmentOnly && !item.hideIfApartment;
  }
  if (houseType === "apartment") {
    return !item.hideIfApartment;
  }
  return !item.apartmentOnly;
}

export function visibleItems(houseType: HouseType | ""): typeof ITEMS {
  return ITEMS.filter((item) => itemVisible(item, houseType));
}

export function applyNaForHidden(answers: Answers): Answers {
  const next = { ...answers, severityByItemId: { ...answers.severityByItemId } };
  for (const item of ITEMS) {
    if (itemVisible(item, answers.houseType)) {
      if (next.severityByItemId[item.id] === "na") {
        delete next.severityByItemId[item.id];
      }
    } else {
      next.severityByItemId[item.id] = "na";
    }
  }
  return next;
}

export function onHouseTypeChange(answers: Answers, houseType: HouseType): Answers {
  const next: Answers = {
    ...answers,
    houseType,
    alleyUnder3m: houseType === "apartment" ? false : answers.alleyUnder3m,
  };
  return applyNaForHidden(next);
}

export function onCityChange(answers: Answers, city: City): Answers {
  return { ...answers, city, districtId: "" };
}

export type FieldErrors = Partial<
  Record<"houseType" | "city" | "districtId" | "areaM2" | "wcCount" | "yearBuilt" | "floorCount", string>
>;

const AREA_MAX = 500;
const YEAR_MIN = 1950;
const YEAR_MAX = 2026;

export function parseArea(raw: string): number | null {
  const n = Number(raw.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0 || n > AREA_MAX) return null;
  return n;
}

export function parseWc(raw: string): number | null {
  if (!/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw);
  if (n < 1 || n > 6) return null;
  return n;
}

export function parseYear(raw: string): number | null | "empty" {
  if (raw.trim() === "") return "empty";
  if (!/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw);
  if (n < YEAR_MIN || n > YEAR_MAX) return null;
  return n;
}

export function parseFloor(raw: string): number | null {
  if (!/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw);
  if (n < 1) return null;
  return n;
}

export function metadataErrors(answers: Answers): FieldErrors {
  const errors: FieldErrors = {};
  if (!answers.houseType) errors.houseType = "required";
  if (!answers.city) errors.city = "required";
  if (answers.city) {
    const ok = DISTRICTS[answers.city].some((d) => d.id === answers.districtId);
    if (!ok) errors.districtId = "required";
  }
  if (parseArea(answers.areaM2) === null) errors.areaM2 = "invalid";
  if (parseWc(answers.wcCount) === null) errors.wcCount = "invalid";
  if (parseYear(answers.yearBuilt) === null) errors.yearBuilt = "invalid";
  if (parseFloor(answers.floorCount) === null) errors.floorCount = "invalid";
  return errors;
}

export function unansweredItemIds(answers: Answers): ItemId[] {
  return visibleItems(answers.houseType)
    .filter((item) => {
      const sev = answers.severityByItemId[item.id];
      return sev === undefined || sev === "na";
    })
    .map((item) => item.id);
}

export function remainingCount(answers: Answers): number {
  const meta = metadataErrors(answers);
  const metaMissing = Object.keys(meta).length;
  return metaMissing + unansweredItemIds(answers).length;
}

export function isCompleter(answers: Answers): boolean {
  return remainingCount(answers) === 0;
}

export const hasPhotoInputs = false;
