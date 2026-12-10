import { DISTRICTS, GROUP_ORDER, ITEMS, type HouseType, type ItemId, type Severity } from "../data/catalog";
import { ChoiceRow } from "../components/ChoiceRow";
import { CompleterBar } from "../components/CompleterBar";
import { Field, TextField } from "../components/Field";
import { Hairline } from "../components/Hairline";
import { Masthead } from "../components/Masthead";
import { PageFrame } from "../components/PageFrame";
import { SeverityRow } from "../components/SeverityRow";
import { t, type CopyKey } from "../copy/vi";
import {
  isCompleter,
  metadataErrors,
  remainingCount,
  unansweredItemIds,
  type Answers,
} from "../engine/formRules";

export function ChecklistPage({
  answers,
  attempted,
  onBack,
  onChange,
  onSubmit,
}: {
  answers: Answers;
  attempted: boolean;
  onBack: () => void;
  onChange: (next: Answers) => void;
  onSubmit: () => void;
}) {
  const errors = metadataErrors(answers);
  const remaining = remainingCount(answers);
  const districts = answers.city ? DISTRICTS[answers.city] : [];
  const showAlley = answers.houseType === "townhouse";
  const floorLabel =
    answers.houseType === "apartment" ? t("meta.floor.apartment") : t("meta.floor.townhouse");

  function set<K extends keyof Answers>(key: K, value: Answers[K]) {
    onChange({ ...answers, [key]: value });
  }

  const groups = GROUP_ORDER.map((g) => ({
    g,
    items: ITEMS.filter((i) => i.group === g).filter((i) => {
      if (answers.houseType === "apartment") return !i.hideIfApartment;
      if (answers.houseType === "townhouse") return !i.apartmentOnly;
      return !i.apartmentOnly && !i.hideIfApartment;
    }),
  })).filter((row) => row.items.length > 0);

  return (
    <PageFrame>
      <div className="row-between">
        <Masthead />
        <button type="button" className="ink-btn ghost" onClick={onBack}>
          {t("checklist.back")}
        </button>
      </div>
      <Hairline double />
      <main id="main">
        <h1 className="title">{t("checklist.title")}</h1>
        {attempted && !isCompleter(answers) ? (
          <p className="field-error" role="alert">
            {t("checklist.incomplete", { n: remaining })}
          </p>
        ) : null}

        <h2 className="group-h">{t("meta.section")}</h2>
        <ChoiceRow
          legend={t("meta.houseType")}
          name="houseType"
          value={answers.houseType}
          options={[
            { value: "apartment", label: t("meta.houseType.apartment") },
            { value: "townhouse", label: t("meta.houseType.townhouse") },
          ]}
          onChange={(v) => onChange({ ...answers, houseType: v as HouseType })}
        />
        {attempted && errors.houseType ? <p className="field-error">{t("meta.required", { field: t("meta.houseType") })}</p> : null}

        <div className="meta-grid">
          <Field label={t("meta.city")} htmlFor="city" error={attempted && errors.city ? t("meta.required", { field: t("meta.city") }) : undefined}>
            <select
              id="city"
              value={answers.city}
              onChange={(e) => set("city", e.target.value as Answers["city"])}
            >
              <option value="">{t("city.placeholder")}</option>
              <option value="hn">{t("meta.city.hn")}</option>
              <option value="hcm">{t("meta.city.hcm")}</option>
            </select>
          </Field>
          <Field
            label={t("meta.district")}
            htmlFor="district"
            error={attempted && errors.districtId ? t("meta.required", { field: t("meta.district") }) : undefined}
          >
            <select
              id="district"
              value={answers.districtId}
              onChange={(e) => set("districtId", e.target.value)}
            >
              <option value="">{t("meta.district.placeholder")}</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </Field>
          <TextField
            id="area"
            label={t("meta.area")}
            hint={t("meta.area.suffix")}
            inputMode="decimal"
            value={answers.areaM2}
            onChange={(e) => set("areaM2", e.target.value)}
            error={attempted && errors.areaM2 ? t("meta.area.invalid") : undefined}
          />
          <TextField
            id="wc"
            label={t("meta.wc")}
            inputMode="numeric"
            value={answers.wcCount}
            onChange={(e) => set("wcCount", e.target.value)}
            error={attempted && errors.wcCount ? t("meta.wc.invalid") : undefined}
          />
          <TextField
            id="year"
            label={t("meta.year")}
            hint={t("meta.year.optional")}
            inputMode="numeric"
            value={answers.yearBuilt}
            onChange={(e) => set("yearBuilt", e.target.value)}
            error={attempted && errors.yearBuilt ? t("meta.year.invalid") : undefined}
          />
          <TextField
            id="floor"
            label={floorLabel}
            inputMode="numeric"
            value={answers.floorCount}
            onChange={(e) => set("floorCount", e.target.value)}
            error={attempted && errors.floorCount ? t("meta.floor.invalid") : undefined}
          />
        </div>
        {showAlley ? (
          <label className="choice-row">
            <input
              type="checkbox"
              checked={answers.alleyUnder3m}
              onChange={(e) => set("alleyUnder3m", e.target.checked)}
            />
            {t("meta.alley")} — {t("meta.alley.yes")}
          </label>
        ) : null}

        <h2 className="group-h">{t("items.section")}</h2>
        <p className="muted">{t("items.hint")}</p>
        {groups.map((row) => (
          <section key={row.g}>
            <h3 className="group-h">{t(`group.${row.g}` as CopyKey)}</h3>
            {row.items.map((item) => (
              <SeverityRow
                key={item.id}
                id={item.id}
                legal={!item.money}
                value={answers.severityByItemId[item.id]}
                onChange={(id, s) =>
                  onChange({
                    ...answers,
                    severityByItemId: { ...answers.severityByItemId, [id]: s as Severity },
                  })
                }
              />
            ))}
          </section>
        ))}
      </main>
      <CompleterBar
        remaining={remaining}
        onSubmit={() => {
          if (!isCompleter(answers)) {
            const first = unansweredItemIds(answers)[0] as ItemId | undefined;
            const el = first
              ? document.querySelector<HTMLInputElement>(`input[name="sev-${first}"]`)
              : document.querySelector<HTMLInputElement>("select, input");
            el?.focus();
          }
          onSubmit();
        }}
      />
    </PageFrame>
  );
}
