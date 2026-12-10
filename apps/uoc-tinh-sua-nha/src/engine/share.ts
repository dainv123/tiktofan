import { DISTRICTS, type City, type HouseType, type ItemId, type Severity } from "../data/catalog";
import { isCompleter, type Answers } from "./formRules";

const PII_KEYS = ["name", "email", "phone", "sdt", "cccd", "address", "diachi", "photos"];

export type SharePayload = {
  v: 1;
  houseType: HouseType;
  city: City;
  districtId: string;
  areaM2: number;
  wcCount: number;
  yearBuilt: number | null;
  alleyUnder3m: boolean;
  floorCount: number;
  severityByItemId: Partial<Record<ItemId, Severity>>;
};

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(q: string): string {
  const pad = q.length % 4 === 0 ? "" : "=".repeat(4 - (q.length % 4));
  const b64 = q.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function answersToPayload(answers: Answers): SharePayload | null {
  if (!isCompleter(answers) || !answers.houseType || !answers.city) return null;
  const areaM2 = Number(answers.areaM2.replace(",", "."));
  const wcCount = Number(answers.wcCount);
  const floorCount = Number(answers.floorCount);
  const yearRaw = answers.yearBuilt.trim();
  return {
    v: 1,
    houseType: answers.houseType,
    city: answers.city,
    districtId: answers.districtId,
    areaM2,
    wcCount,
    yearBuilt: yearRaw === "" ? null : Number(yearRaw),
    alleyUnder3m: answers.houseType === "apartment" ? false : answers.alleyUnder3m,
    floorCount,
    severityByItemId: { ...answers.severityByItemId },
  };
}

export function encodeShare(answers: Answers): string | null {
  const payload = answersToPayload(answers);
  if (!payload) return null;
  return toBase64Url(JSON.stringify(payload));
}

export function payloadHasPii(obj: unknown): boolean {
  if (!obj || typeof obj !== "object") return false;
  const keys = Object.keys(obj as object).map((k) => k.toLowerCase().replace(/[^a-z]/g, ""));
  return PII_KEYS.some((p) => keys.includes(p));
}

export function decodeShare(q: string): Answers | null {
  try {
    const parsed: unknown = JSON.parse(fromBase64Url(q));
    if (!parsed || typeof parsed !== "object") return null;
    if (payloadHasPii(parsed)) return null;
    const p = parsed as Partial<SharePayload>;
    if (p.v !== 1) return null;
    if (p.houseType !== "apartment" && p.houseType !== "townhouse") return null;
    if (p.city !== "hn" && p.city !== "hcm") return null;
    if (typeof p.districtId !== "string") return null;
    if (!DISTRICTS[p.city].some((d) => d.id === p.districtId)) return null;
    if (typeof p.areaM2 !== "number" || p.areaM2 <= 0 || p.areaM2 > 500) return null;
    const wcCount = p.wcCount;
    if (wcCount === undefined || !Number.isInteger(wcCount) || wcCount < 1 || wcCount > 6) return null;
    if (p.yearBuilt !== null && p.yearBuilt !== undefined) {
      if (!Number.isInteger(p.yearBuilt) || p.yearBuilt < 1950 || p.yearBuilt > 2026) return null;
    }
    if (typeof p.alleyUnder3m !== "boolean") return null;
    const floorCount = p.floorCount;
    if (floorCount === undefined || !Number.isInteger(floorCount) || floorCount < 1) return null;
    if (!p.severityByItemId || typeof p.severityByItemId !== "object") return null;
    const answers: Answers = {
      houseType: p.houseType,
      city: p.city,
      districtId: p.districtId,
      areaM2: String(p.areaM2),
      wcCount: String(wcCount),
      yearBuilt: p.yearBuilt == null ? "" : String(p.yearBuilt),
      alleyUnder3m: p.houseType === "apartment" ? false : p.alleyUnder3m,
      floorCount: String(floorCount),
      severityByItemId: p.severityByItemId,
    };
    return isCompleter(answers) ? answers : null;
  } catch {
    return null;
  }
}

export function shareUrl(origin: string, pathname: string, answers: Answers): string | null {
  const q = encodeShare(answers);
  if (!q) return null;
  return `${origin}${pathname}?q=${q}`;
}
