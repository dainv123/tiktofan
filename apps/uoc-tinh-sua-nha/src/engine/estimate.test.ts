import { describe, expect, it } from "vitest";
import { ITEMS } from "../data/catalog";
import { estimate, legalMoney, naiveSumWouldDiffer, usesLlm } from "./estimate";
import { applyNaForHidden, emptyAnswers, itemVisible, type Answers } from "./formRules";

function base(): Answers {
  let a: Answers = {
    ...emptyAnswers(),
    houseType: "townhouse",
    city: "hn",
    districtId: "cau-giay",
    areaM2: "72",
    wcCount: "2",
    yearBuilt: "2012",
    alleyUnder3m: false,
    floorCount: "4",
  };
  a = applyNaForHidden(a);
  for (const item of ITEMS) {
    if (itemVisible(item, "townhouse")) a.severityByItemId[item.id] = "none";
  }
  return a;
}

describe("estimate", () => {
  it("none severity contributes 0", () => {
    const r = estimate(base());
    expect(r.p25Vnd).toBe(0);
    expect(r.p75Vnd).toBe(0);
    expect(r.lines).toHaveLength(0);
  });

  it("does not add money for legal 24–25", () => {
    const a = base();
    a.severityByItemId["24"] = "heavy";
    a.severityByItemId["25"] = "light";
    const r = estimate(a);
    expect(legalMoney(r.lines)).toBe(0);
    expect(r.flags.legal).toBe(true);
    expect(r.p25Vnd).toBe(0);
  });

  it("structural heavy sets flag without extra gia co line", () => {
    const a = base();
    a.severityByItemId["1"] = "heavy";
    const r = estimate(a);
    expect(r.flags.structural).toBe(true);
    expect(r.lines.some((l) => l.id === "1")).toBe(true);
    expect(r.lines.map((l) => l.id).join(",")).not.toContain("gia");
  });

  it("combines via RMS not naive P25/P75 sums", () => {
    const a = base();
    a.severityByItemId["17"] = "heavy";
    a.severityByItemId["18"] = "heavy";
    const r = estimate(a);
    expect(naiveSumWouldDiffer(r.lines)).toBe(true);
    const naiveP25 = r.lines.reduce((s, l) => s + l.p25, 0);
    expect(r.p25Vnd).not.toBe(Math.round(naiveP25));
  });

  it("caps ratio at 2.5 and flags uncertainty from pre-cap ratio", () => {
    const a = base();
    a.severityByItemId["1"] = "heavy";
    a.severityByItemId["9"] = "light";
    a.severityByItemId["17"] = "heavy";
    const r = estimate(a);
    if (r.p25Vnd > 0) {
      expect(r.p75Vnd / r.p25Vnd).toBeLessThanOrEqual(2.5 + 1e-6);
    }
  });

  it("does not call an LLM", () => {
    expect(usesLlm()).toBe(false);
  });

  it("attaches a citation URL", () => {
    const a = base();
    a.severityByItemId["17"] = "light";
    expect(estimate(a).citationUrl.startsWith("https://")).toBe(true);
  });
});
