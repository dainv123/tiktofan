import type { ItemId, Severity } from "../data/catalog";
import { t, type CopyKey } from "../copy/vi";

const SEVS: Exclude<Severity, "na">[] = ["none", "light", "heavy"];

export function SeverityRow({
  id,
  value,
  legal,
  onChange,
}: {
  id: ItemId;
  value: Severity | undefined;
  legal?: boolean;
  onChange: (id: ItemId, s: Exclude<Severity, "na">) => void;
}) {
  const label = t(`item.${id}` as CopyKey);
  return (
    <div className="severity">
      <div>
        {label}
        {legal ? <div className="muted">{t("legal.note")}</div> : null}
      </div>
      <div className="opts" role="radiogroup" aria-label={label}>
        {SEVS.map((s) => (
          <label key={s}>
            <input
              type="radio"
              name={`sev-${id}`}
              checked={value === s}
              onChange={() => onChange(id, s)}
            />
            {t(`severity.${s}`)}
          </label>
        ))}
      </div>
    </div>
  );
}
