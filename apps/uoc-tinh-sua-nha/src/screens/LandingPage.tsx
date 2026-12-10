import { Hairline } from "../components/Hairline";
import { InkButton } from "../components/InkButton";
import { Masthead } from "../components/Masthead";
import { PageFooter } from "../components/PageFooter";
import { PageFrame } from "../components/PageFrame";
import { FlagNotice } from "../components/FlagNotice";
import { t } from "../copy/vi";

export function LandingPage({
  brokenLink,
  onStart,
}: {
  brokenLink: boolean;
  onStart: () => void;
}) {
  return (
    <PageFrame>
      <Masthead />
      <Hairline double />
      <main id="main">
        {brokenLink ? (
          <FlagNotice tone="warn" title={t("share.linkBroken")} body="" />
        ) : null}
        <h1 className="display">{t("landing.headline")}</h1>
        <p>{t("landing.subhead")}</p>
        <p className="muted">{t("landing.trust")}</p>
        <InkButton type="button" onClick={onStart}>
          {t("landing.cta")}
        </InkButton>
        <p className="muted" aria-label="ví dụ">
          {t("landing.sample")}
        </p>
      </main>
      <PageFooter text={t("landing.footer")} />
    </PageFrame>
  );
}
