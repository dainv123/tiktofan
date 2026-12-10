import { t } from "../copy/vi";

export function SourceCite({ href }: { href: string }) {
  return (
    <p>
      {t("result.source")}:{" "}
      <a href={href} target="_blank" rel="noopener noreferrer">
        {href}
      </a>
    </p>
  );
}
