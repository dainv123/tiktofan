/**
 * Offline smoke checks against installed packages (CDN parity).
 * Run: npm install && npm run smoke
 */
import {
  LichTa,
  getCalendarGrid,
  getAuspiciousHours,
  getSolarTerm,
  getTruc,
} from "@lichta/core";
import vietnameseDays from "vietnamese-days";

const {
  getDayDetail,
  getHolidaysInRange,
  getLunarFestivals,
} = vietnameseDays;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const today = new Date();
const y = today.getFullYear();
const m = today.getMonth() + 1;
const d = today.getDate();

const lunar = LichTa.toLunar(d, m, y);
assert(lunar.day >= 1 && lunar.day <= 30, "lunar day out of range");
assert(typeof lunar.dayCanChi === "string", "missing dayCanChi");

const grid = getCalendarGrid(m, y, today, 1);
assert(grid.length === 42, "calendar grid must be 42 cells");

const hours = getAuspiciousHours(lunar.jd);
assert(hours.length === 6, "expect 6 auspicious hours");

const term = getSolarTerm(d, m, y);
assert(term && term.name, "missing solar term");

const truc = getTruc(lunar.jd);
assert(typeof truc === "string" && truc.length > 0, "missing truc");

const start = `${y}-${String(m).padStart(2, "0")}-01`;
const end = `${y}-${String(m).padStart(2, "0")}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}`;
const holidays = getHolidaysInRange(start, end, false);
assert(Array.isArray(holidays), "holidays range failed");
const festivals = getLunarFestivals("2026-02-01", "2026-02-28");
assert(festivals.some((f) => f.name?.includes?.("Tết Nguyên đán") || f.name?.[0]?.includes("Tết")), "tet festival missing");

const tet = getDayDetail("2026-02-17");
assert(String(tet.name).toLowerCase().includes("tết") || String(tet.name).toLowerCase().includes("tet"), "tet detail missing");

console.log("smoke ok", {
  solar: `${d}/${m}/${y}`,
  lunar: `${lunar.day}/${lunar.month}/${lunar.year}`,
  canChi: lunar.dayCanChi,
  term: term.name,
  truc,
  hours,
  monthHolidayCount: holidays.length,
});
