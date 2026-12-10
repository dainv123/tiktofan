import { useEffect, useMemo, useState } from "react";
import { estimate } from "./engine/estimate";
import {
  emptyAnswers,
  isCompleter,
  onCityChange,
  onHouseTypeChange,
  type Answers,
} from "./engine/formRules";
import { decodeShare, shareUrl } from "./engine/share";
import { ChecklistPage } from "./screens/ChecklistPage";
import { LandingPage } from "./screens/LandingPage";
import { ResultPage } from "./screens/ResultPage";
import type { City, HouseType } from "./data/catalog";

type Screen = "landing" | "checklist" | "result";

function readQ(): string | null {
  const q = new URLSearchParams(window.location.search).get("q");
  return q && q.length > 0 ? q : null;
}

export function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [brokenLink, setBrokenLink] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    const q = readQ();
    if (!q) return;
    const decoded = decodeShare(q);
    if (decoded) {
      setAnswers(decoded);
      setScreen("result");
      return;
    }
    setBrokenLink(true);
    setScreen("landing");
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const result = useMemo(() => {
    if (!isCompleter(answers)) return null;
    return estimate(answers);
  }, [answers]);

  function handleChange(next: Answers) {
    let merged = next;
    if (next.houseType !== answers.houseType && (next.houseType === "apartment" || next.houseType === "townhouse")) {
      merged = onHouseTypeChange(answers, next.houseType as HouseType);
      merged = { ...merged, ...pickKept(next, merged) };
    }
    if (next.city !== answers.city && (next.city === "hn" || next.city === "hcm")) {
      merged = onCityChange(merged, next.city as City);
    }
    setAnswers(merged);
  }

  return screen === "landing" ? (
    <LandingPage
      brokenLink={brokenLink}
      onStart={() => {
        setBrokenLink(false);
        setScreen("checklist");
      }}
    />
  ) : screen === "checklist" ? (
    <ChecklistPage
      answers={answers}
      attempted={attempted}
      onBack={() => setScreen("landing")}
      onChange={handleChange}
      onSubmit={() => {
        setAttempted(true);
        if (isCompleter(answers)) {
          setCopied(false);
          setFallbackUrl(null);
          setScreen("result");
        }
      }}
    />
  ) : result ? (
    <ResultPage
      answers={answers}
      result={result}
      copied={copied}
      fallbackUrl={fallbackUrl}
      onEdit={() => {
        setAttempted(false);
        setScreen("checklist");
      }}
      onCopy={async () => {
        const url = shareUrl(window.location.origin, window.location.pathname, answers);
        if (!url) return;
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setFallbackUrl(null);
        } catch {
          setCopied(false);
          setFallbackUrl(url);
        }
      }}
    />
  ) : (
    <LandingPage brokenLink={false} onStart={() => setScreen("checklist")} />
  );
}

function pickKept(next: Answers, afterType: Answers): Answers {
  return {
    ...afterType,
    areaM2: next.areaM2,
    wcCount: next.wcCount,
    yearBuilt: next.yearBuilt,
    floorCount: next.floorCount,
    city: next.city,
    districtId: next.city === answersCity(afterType) ? next.districtId : afterType.districtId,
    severityByItemId: { ...afterType.severityByItemId, ...visibleSev(next, afterType) },
  };
}

function answersCity(a: Answers): Answers["city"] {
  return a.city;
}

function visibleSev(next: Answers, afterType: Answers): Answers["severityByItemId"] {
  const out: Answers["severityByItemId"] = {};
  for (const [id, sev] of Object.entries(next.severityByItemId)) {
    if (afterType.severityByItemId[id as keyof typeof afterType.severityByItemId] === "na") continue;
    if (sev && sev !== "na") out[id as keyof typeof out] = sev;
  }
  return out;
}
