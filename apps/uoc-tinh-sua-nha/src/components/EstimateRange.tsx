import { t } from "../copy/vi";

function trieu(vnd: number): string {
  const n = vnd / 1_000_000;
  return n.toLocaleString("vi-VN", { maximumFractionDigits: 1, minimumFractionDigits: n < 10 ? 1 : 0 });
}

export function EstimateRange({ p25, p75 }: { p25: number; p75: number }) {
  return (
    <p className="range">
      {trieu(p25)} – {trieu(p75)}
      <span className="unit">{t("result.unit")}</span>
    </p>
  );
}
