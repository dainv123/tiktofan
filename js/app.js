import {
  LichTa,
  getCalendarGrid,
  getAuspiciousHours,
  getAuspiciousHourIndices,
  getSolarTerm,
  getTruc,
  getMonthName,
  getDayName,
  formatTraditional,
} from "https://cdn.jsdelivr.net/npm/@lichta/core/+esm";

import {
  getDayDetail,
  getHolidaysInRange,
  getLunarFestivals,
  isHoliday,
} from "https://cdn.jsdelivr.net/npm/vietnamese-days/+esm";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const HOUR_RANGES = [
  "23:00–01:00",
  "01:00–03:00",
  "03:00–05:00",
  "05:00–07:00",
  "07:00–09:00",
  "09:00–11:00",
  "11:00–13:00",
  "13:00–15:00",
  "15:00–17:00",
  "17:00–19:00",
  "19:00–21:00",
  "21:00–23:00",
];

const WEEKDAY_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];

const LUNAR_OFFICIAL_HINTS = [
  "tết nguyên đán",
  "tet holiday",
  "giỗ tổ hùng vương",
  "hung kings",
];

const els = {
  weekdayRow: document.getElementById("weekday-row"),
  dayGrid: document.getElementById("day-grid"),
  monthLabel: document.getElementById("month-label"),
  prevMonth: document.getElementById("prev-month"),
  nextMonth: document.getElementById("next-month"),
  todayBtn: document.getElementById("today-btn"),
  holidayList: document.getElementById("holiday-list"),
  detailPanel: document.getElementById("detail-panel"),
  sheetBackdrop: document.getElementById("sheet-backdrop"),
  sheetClose: document.getElementById("sheet-close"),
  detailWeekday: document.getElementById("detail-weekday"),
  detailSolar: document.getElementById("detail-solar"),
  detailSolarYear: document.getElementById("detail-solar-year"),
  detailLunar: document.getElementById("detail-lunar"),
  detailCanChi: document.getElementById("detail-canchi"),
  detailTietKhi: document.getElementById("detail-tietkhi"),
  detailTruc: document.getElementById("detail-truc"),
  hourGrid: document.getElementById("hour-grid"),
  detailHolidays: document.getElementById("detail-holidays"),
};

const state = {
  viewYear: 0,
  viewMonth: 0, // 1-12
  selected: null, // Date local midnight
};

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isMobileSheet() {
  return window.matchMedia("(max-width: 959px)").matches;
}

function parseOfficialName(raw) {
  if (!raw || typeof raw !== "string") return null;
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  // Prefer Vietnamese segment when present
  const vi = parts.find((p) => /[àáạảãâăèéẹẻẽêìíịỉĩòóọỏõôơùúụủũưỳýỵỷỹđ]/i.test(p));
  const candidate = vi || parts[0];
  if (/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(candidate)) {
    return null;
  }
  return candidate;
}

function classifyHoliday(name, source) {
  const hay = `${name}`.toLowerCase();
  if (source === "lunar") return "lunar";
  if (LUNAR_OFFICIAL_HINTS.some((h) => hay.includes(h))) return "lunar";
  return "solar";
}

function monthBounds(year, month) {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const last = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { start, end, last };
}

function collectMonthHolidays(year, month) {
  const { start, end } = monthBounds(year, month);
  const byDate = new Map();

  const add = (dateKey, name, source) => {
    if (!name) return;
    if (!byDate.has(dateKey)) byDate.set(dateKey, []);
    const list = byDate.get(dateKey);
    if (list.some((item) => item.name === name)) return;
    list.push({
      name,
      source,
      kind: classifyHoliday(name, source),
    });
  };

  // Official holidays (exclude weekends-only noise)
  try {
    const officialKeys = getHolidaysInRange(start, end, false);
    for (const key of officialKeys) {
      const detail = getDayDetail(key);
      const name = parseOfficialName(detail?.name);
      if (name) add(key, name, "official");
    }
  } catch {
    // vietnamese-days may lack coverage for some years
  }

  // Lunar traditional festivals
  try {
    const festivals = getLunarFestivals(start, end);
    for (const fest of festivals) {
      for (const name of fest.name || []) {
        add(fest.date, name, "lunar");
      }
    }
  } catch {
    // ignore missing lunar festival data
  }

  return byDate;
}

function dayHasHolidayMarker(dateKey, holidayMap) {
  if (holidayMap.has(dateKey)) return true;
  try {
    // Fallback marker for official holiday days when range APIs are sparse
    const detail = getDayDetail(dateKey);
    return Boolean(parseOfficialName(detail?.name)) && isHoliday(dateKey);
  } catch {
    return false;
  }
}

function renderWeekdays() {
  els.weekdayRow.innerHTML = WEEKDAYS.map(
    (label) => `<div class="weekday">${label}</div>`,
  ).join("");
}

function renderMonthLabel() {
  els.monthLabel.textContent = `Tháng ${state.viewMonth}, ${state.viewYear}`;
}

function openSheet() {
  if (!isMobileSheet()) return;
  els.detailPanel.classList.add("is-open");
  els.sheetBackdrop.hidden = false;
  requestAnimationFrame(() => els.sheetBackdrop.classList.add("is-open"));
}

function closeSheet() {
  els.detailPanel.classList.remove("is-open");
  els.sheetBackdrop.classList.remove("is-open");
  window.setTimeout(() => {
    if (!els.detailPanel.classList.contains("is-open")) {
      els.sheetBackdrop.hidden = true;
    }
  }, 320);
}

function renderDetail(date, holidayMap) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const lunar = LichTa.toLunar(d, m, y);
  const term = getSolarTerm(d, m, y);
  const truc = getTruc(lunar.jd);
  const hours = getAuspiciousHours(lunar.jd);
  const hourIndices = getAuspiciousHourIndices(lunar.jd);
  const key = toKey(date);

  els.detailWeekday.textContent = WEEKDAY_VI[date.getDay()];
  els.detailSolar.textContent = `${String(d).padStart(2, "0")} / ${String(m).padStart(2, "0")}`;
  els.detailSolarYear.textContent = String(y);

  const leap = lunar.isLeap ? " (nhuận)" : "";
  els.detailLunar.textContent = `${getDayName(lunar.day)} tháng ${getMonthName(lunar.month)}${leap} · ${lunar.yearCanChi}`;
  els.detailLunar.title = formatTraditional(lunar);

  els.detailCanChi.textContent = [
    lunar.dayCanChi,
    lunar.monthCanChi,
    lunar.yearCanChi,
  ]
    .filter(Boolean)
    .join(" · ");

  els.detailTietKhi.textContent = term?.name || "—";
  els.detailTruc.textContent = truc || "—";

  els.hourGrid.innerHTML = hours
    .map((name, i) => {
      const idx = hourIndices[i] ?? i;
      return `
        <div class="hour-chip">
          <strong>${name}</strong>
          <span>${HOUR_RANGES[idx] || ""}</span>
        </div>
      `;
    })
    .join("");

  const holidays = holidayMap.get(key) || [];
  if (holidays.length === 0) {
    els.detailHolidays.innerHTML = `<li class="empty-note">Không có ngày lễ ghi nhận.</li>`;
  } else {
    els.detailHolidays.innerHTML = holidays
      .map((h) => {
        const badge =
          h.kind === "lunar"
            ? `<span class="badge badge-lunar">Âm lịch</span>`
            : `<span class="badge badge-solar">Dương lịch</span>`;
        return `
          <li class="detail-holiday">
            <div class="detail-holiday-copy">
              <strong>${h.name}</strong>
              <div class="badge-row">${badge}</div>
            </div>
          </li>
        `;
      })
      .join("");
  }
}

function renderHolidayList(holidayMap) {
  const entries = [...holidayMap.entries()].sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) {
    els.holidayList.innerHTML = `<li class="empty-note">Tháng này không có ngày lễ trong dữ liệu.</li>`;
    return;
  }

  const selectedKey = toKey(state.selected);
  els.holidayList.innerHTML = entries
    .map(([key, items]) => {
      const date = parseKey(key);
      const label = items.map((i) => i.name).join(", ");
      const badges = [...new Set(items.map((i) => i.kind))]
        .map((kind) =>
          kind === "lunar"
            ? `<span class="badge badge-lunar">Âm lịch</span>`
            : `<span class="badge badge-solar">Dương lịch</span>`,
        )
        .join("");
      return `
        <li>
          <button
            type="button"
            class="holiday-item ${key === selectedKey ? "is-active" : ""}"
            data-date="${key}"
          >
            <div class="holiday-item-copy">
              <strong>${label}</strong>
              <span class="body-6">${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}</span>
              <div class="badge-row">${badges}</div>
            </div>
          </button>
        </li>
      `;
    })
    .join("");
}

function renderCalendar({ animate = false } = {}) {
  const holidayMap = collectMonthHolidays(state.viewYear, state.viewMonth);
  const grid = getCalendarGrid(
    state.viewMonth,
    state.viewYear,
    state.selected,
    1,
  );

  renderMonthLabel();

  if (animate) {
    els.dayGrid.classList.remove("is-animating");
    // restart animation
    void els.dayGrid.offsetWidth;
    els.dayGrid.classList.add("is-animating");
  }

  els.dayGrid.innerHTML = grid
    .map((cell) => {
      const date = cell.solar;
      const key = toKey(date);
      const lunarDay = cell.lunar.day;
      const isMung1 = lunarDay === 1;
      const lunarLabel =
        isMung1
          ? `1/${cell.lunar.month}${cell.lunar.isLeap ? "n" : ""}`
          : String(lunarDay);
      const classes = [
        "day-cell",
        cell.isCurrentMonth ? "" : "is-outside",
        cell.isToday ? "is-today" : "",
        cell.isSelected ? "is-selected" : "",
        dayHasHolidayMarker(key, holidayMap) ? "has-holiday" : "",
      ]
        .filter(Boolean)
        .join(" ");

      return `
        <button
          type="button"
          class="${classes}"
          role="gridcell"
          data-date="${key}"
          aria-label="${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}, âm ${lunarLabel}"
          aria-current="${cell.isSelected ? "date" : "false"}"
        >
          <span class="solar-num">${date.getDate()}</span>
          <span class="lunar-num ${isMung1 ? "is-mung-1" : ""}">${lunarLabel}</span>
        </button>
      `;
    })
    .join("");

  renderDetail(state.selected, holidayMap);
  renderHolidayList(holidayMap);
}

function selectDate(date, { openMobile = true } = {}) {
  state.selected = startOfDay(date);
  const y = state.selected.getFullYear();
  const m = state.selected.getMonth() + 1;
  const monthChanged = y !== state.viewYear || m !== state.viewMonth;
  if (monthChanged) {
    state.viewYear = y;
    state.viewMonth = m;
  }
  renderCalendar({ animate: monthChanged });
  if (openMobile) openSheet();
}

function shiftMonth(delta) {
  const cursor = new Date(state.viewYear, state.viewMonth - 1 + delta, 1);
  state.viewYear = cursor.getFullYear();
  state.viewMonth = cursor.getMonth() + 1;
  // Keep selected day when possible, else clamp
  const last = new Date(state.viewYear, state.viewMonth, 0).getDate();
  const day = Math.min(state.selected.getDate(), last);
  state.selected = new Date(state.viewYear, state.viewMonth - 1, day);
  renderCalendar({ animate: true });
  closeSheet();
}

function goToday() {
  selectDate(new Date(), { openMobile: true });
}

function bindEvents() {
  els.prevMonth.addEventListener("click", () => shiftMonth(-1));
  els.nextMonth.addEventListener("click", () => shiftMonth(1));
  els.todayBtn.addEventListener("click", goToday);
  els.monthLabel.addEventListener("click", goToday);

  els.dayGrid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-date]");
    if (!btn) return;
    selectDate(parseKey(btn.dataset.date));
  });

  els.holidayList.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-date]");
    if (!btn) return;
    selectDate(parseKey(btn.dataset.date));
  });

  els.sheetClose.addEventListener("click", closeSheet);
  els.sheetBackdrop.addEventListener("click", closeSheet);

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSheet();
  });

  let wasMobile = isMobileSheet();
  window.addEventListener("resize", () => {
    const mobile = isMobileSheet();
    if (!mobile) {
      els.detailPanel.classList.add("is-open");
      els.sheetBackdrop.classList.remove("is-open");
      els.sheetBackdrop.hidden = true;
    } else if (!wasMobile && mobile) {
      // Crossing into the sheet breakpoint: keep the calendar usable until a day is tapped.
      closeSheet();
    }
    wasMobile = mobile;
  });
}

function init() {
  const today = startOfDay(new Date());
  state.selected = today;
  state.viewYear = today.getFullYear();
  state.viewMonth = today.getMonth() + 1;

  renderWeekdays();
  bindEvents();
  renderCalendar({ animate: true });

  if (!isMobileSheet()) {
    els.detailPanel.classList.add("is-open");
  }
}

init();
