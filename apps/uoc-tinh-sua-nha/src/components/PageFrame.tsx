import type { ReactNode } from "react";
import { t } from "../copy/vi";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <a className="skip" href="#main">
        {t("skip")}
      </a>
      {children}
    </div>
  );
}
