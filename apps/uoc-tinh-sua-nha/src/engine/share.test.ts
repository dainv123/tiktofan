import { describe, expect, it } from "vitest";
import { ITEMS } from "../data/catalog";
import { applyNaForHidden, emptyAnswers, isCompleter, itemVisible, type Answers } from "./formRules";
import { decodeShare, encodeShare, payloadHasPii } from "./share";

function complete(): Answers {
  let a: Answers = {
    ...emptyAnswers(),
    houseType: "apartment",
    city: "hcm",
    districtId: "q1",
    areaM2: "68",
    wcCount: "1",
    yearBuilt: "",
    alleyUnder3m: false,
    floorCount: "12",
  };
  a = applyNaForHidden(a);
  for (const item of ITEMS) {
    if (itemVisible(item, "apartment")) a.severityByItemId[item.id] = "light";
  }
  return a;
}

describe("share", () => {
  it("round-trips a completer payload", () => {
    const a = complete();
    expect(isCompleter(a)).toBe(true);
    const q = encodeShare(a);
    expect(q).toBeTruthy();
    const back = decodeShare(q!);
    expect(back?.city).toBe("hcm");
    expect(back?.houseType).toBe("apartment");
    expect(back?.severityByItemId["1"]).toBe("light");
    expect(isCompleter(back!)).toBe(true);
  });

  it("rejects garbage q", () => {
    expect(decodeShare("%%%")).toBeNull();
    expect(decodeShare("abc")).toBeNull();
  });

  it("rejects objects with PII keys", () => {
    expect(payloadHasPii({ v: 1, email: "a@b.c" })).toBe(true);
    expect(payloadHasPii({ v: 1, city: "hn" })).toBe(false);
  });
});
