import { describe, expect, it } from "vitest";
import { ITEMS } from "../data/catalog";
import {
  applyNaForHidden,
  emptyAnswers,
  hasPhotoInputs,
  isCompleter,
  itemVisible,
  metadataErrors,
  onCityChange,
  onHouseTypeChange,
  remainingCount,
  unansweredItemIds,
  type Answers,
} from "./formRules";

function fillMeta(partial: Partial<Answers> = {}): Answers {
  return {
    ...emptyAnswers(),
    houseType: "townhouse",
    city: "hn",
    districtId: "cau-giay",
    areaM2: "72",
    wcCount: "2",
    yearBuilt: "2012",
    alleyUnder3m: false,
    floorCount: "4",
    ...partial,
  };
}

function complete(houseType: "apartment" | "townhouse"): Answers {
  let a = fillMeta({ houseType, alleyUnder3m: houseType === "townhouse" });
  a = applyNaForHidden(a);
  for (const item of ITEMS) {
    if (itemVisible(item, houseType)) {
      a.severityByItemId[item.id] = "none";
    }
  }
  return a;
}

describe("metadata", () => {
  it("rejects area outside (0, 500]", () => {
    expect(metadataErrors(fillMeta({ areaM2: "0" })).areaM2).toBe("invalid");
    expect(metadataErrors(fillMeta({ areaM2: "501" })).areaM2).toBe("invalid");
    expect(metadataErrors(fillMeta({ areaM2: "72" })).areaM2).toBeUndefined();
  });

  it("rejects wc outside 1–6", () => {
    expect(metadataErrors(fillMeta({ wcCount: "0" })).wcCount).toBe("invalid");
    expect(metadataErrors(fillMeta({ wcCount: "7" })).wcCount).toBe("invalid");
  });

  it("allows empty year and rejects out of range", () => {
    expect(metadataErrors(fillMeta({ yearBuilt: "" })).yearBuilt).toBeUndefined();
    expect(metadataErrors(fillMeta({ yearBuilt: "1949" })).yearBuilt).toBe("invalid");
  });

  it("resets district on city change", () => {
    const next = onCityChange(fillMeta(), "hcm");
    expect(next.city).toBe("hcm");
    expect(next.districtId).toBe("");
  });

  it("hides alley and roof for apartment", () => {
    const apt = onHouseTypeChange(fillMeta(), "apartment");
    expect(apt.alleyUnder3m).toBe(false);
    expect(apt.severityByItemId["8"]).toBe("na");
    expect(apt.severityByItemId["22"]).toBe("na");
    expect(itemVisible(ITEMS.find((i) => i.id === "cc1")!, "apartment")).toBe(true);
    expect(itemVisible(ITEMS.find((i) => i.id === "cc1")!, "townhouse")).toBe(false);
  });
});

describe("completer", () => {
  it("blocks until severities filled", () => {
    const a = fillMeta();
    expect(isCompleter(a)).toBe(false);
    expect(remainingCount(a)).toBeGreaterThan(0);
  });

  it("townhouse completer does not require CC", () => {
    const a = complete("townhouse");
    expect(unansweredItemIds(a)).toEqual([]);
    expect(isCompleter(a)).toBe(true);
    expect(a.severityByItemId.cc1).toBe("na");
  });

  it("apartment completer requires CC and N/A roof", () => {
    const a = complete("apartment");
    expect(isCompleter(a)).toBe(true);
    expect(a.severityByItemId["8"]).toBe("na");
    expect(a.severityByItemId.cc1).toBe("none");
  });

  it("does not render photos", () => {
    expect(hasPhotoInputs).toBe(false);
    expect(ITEMS.map((i) => i.id)).not.toContain("26");
  });
});
