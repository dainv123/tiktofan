import type { InputHTMLAttributes, ReactNode } from "react";
import { FieldError } from "./FieldError";

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>
        {label}
        {hint ? <span className="muted"> · {hint}</span> : null}
      </label>
      {children}
      {error ? <FieldError id={`${htmlFor}-err`}>{error}</FieldError> : null}
    </div>
  );
}

export function TextField(
  props: InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    hint?: string;
    error?: string;
  },
) {
  const { label, hint, error, id, ...rest } = props;
  const fieldId = id ?? String(rest.name);
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId}>
      <input id={fieldId} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId}-err` : undefined} {...rest} />
    </Field>
  );
}
