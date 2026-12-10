import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "secondary";

export function InkButton({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`ink-btn ${variant} ${className}`.trim()} {...props} />;
}
