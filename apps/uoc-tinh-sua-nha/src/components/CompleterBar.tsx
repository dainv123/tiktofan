import { t } from "../copy/vi";
import { InkButton } from "./InkButton";

export function CompleterBar({
  remaining,
  onSubmit,
}: {
  remaining: number;
  onSubmit: () => void;
}) {
  const text =
    remaining === 0 ? t("checklist.remainingZero") : t("checklist.remaining", { n: remaining });
  return (
    <div className="completer">
      <p aria-live="polite" style={{ margin: 0 }}>
        {text}
      </p>
      <InkButton type="button" onClick={onSubmit} aria-label={remaining === 0 ? t("checklist.cta") : t("checklist.ctaBlocked")}>
        {t("checklist.cta")}
      </InkButton>
    </div>
  );
}
