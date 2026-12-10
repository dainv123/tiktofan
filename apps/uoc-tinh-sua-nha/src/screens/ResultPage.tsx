import { DISTRICTS } from "../data/catalog";
import { EstimateRange } from "../components/EstimateRange";
import { FlagNotice } from "../components/FlagNotice";
import { Hairline } from "../components/Hairline";
import { InkButton } from "../components/InkButton";
import { Masthead } from "../components/Masthead";
import { PageFooter } from "../components/PageFooter";
import { PageFrame } from "../components/PageFrame";
import { SourceCite } from "../components/SourceCite";
import { t } from "../copy/vi";
import type { EstimateResult } from "../engine/estimate";
import type { Answers } from "../engine/formRules";

export function ResultPage({
  answers,
  result,
  copied,
  fallbackUrl,
  onEdit,
  onCopy,
}: {
  answers: Answers;
  result: EstimateResult;
  copied: boolean;
  fallbackUrl: string | null;
  onEdit: () => void;
  onCopy: () => void;
}) {
  const cityLabel = answers.city === "hcm" ? t("meta.city.hcm") : t("meta.city.hn");
  const typeLabel =
    answers.houseType === "apartment" ? t("meta.houseType.apartment") : t("meta.houseType.townhouse");
  const district =
    answers.city && answers.districtId
      ? DISTRICTS[answers.city].find((d) => d.id === answers.districtId)?.label
      : "";

  return (
    <PageFrame>
      <div className="row-between">
        <Masthead />
        <InkButton type="button" variant="ghost" onClick={onEdit}>
          {t("result.edit")}
        </InkButton>
      </div>
      <Hairline double />
      <main id="main">
        <p className="group-h">{t("result.label")}</p>
        <EstimateRange p25={result.p25Vnd} p75={result.p75Vnd} />
        <p className="muted">
          {typeLabel} {answers.areaM2} {t("meta.area.suffix")}, {district}, {cityLabel} · {answers.wcCount} WC
          {answers.yearBuilt ? ` · ${answers.yearBuilt}` : ""}
        </p>
        <SourceCite href={result.citationUrl} />
        {result.flags.structural ? (
          <FlagNotice title={t("flag.structure.title")} body={t("flag.structure.body")} />
        ) : null}
        {result.flags.uncertain ? (
          <FlagNotice title={t("flag.uncertain.title")} body={t("flag.uncertain.body")} />
        ) : null}
        {result.flags.legal ? (
          <FlagNotice title={t("flag.legal.title")} body={t("flag.legal.body")} />
        ) : null}
        <InkButton type="button" variant="secondary" onClick={onCopy}>
          {t("share.copy")}
        </InkButton>
        {copied ? (
          <p aria-live="polite">{t("share.copied")}</p>
        ) : null}
        {fallbackUrl ? (
          <div className="field">
            <label htmlFor="share-url">{t("share.urlLabel")}</label>
            <p className="field-error">{t("share.copyFail")}</p>
            <input id="share-url" readOnly value={fallbackUrl} onFocus={(e) => e.target.select()} />
          </div>
        ) : null}
      </main>
      <PageFooter text={t("result.disclaimer")} />
    </PageFrame>
  );
}
