import { t } from "../copy/vi";

export function Masthead() {
  return (
    <header className="masthead">
      <span>{t("brand")}</span>
      <span className="place">{t("brand.place")}</span>
    </header>
  );
}
