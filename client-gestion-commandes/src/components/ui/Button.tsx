import type { ButtonHTMLAttributes } from "react";

type Variant = "default" | "primary" | "danger" | "ghost";
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  small?: boolean;
}

export function Button({
  variant = "default",
  small = false,
  className = "",
  type = "button",
  ...rest
}: Props) {
  const cls = [
    "btn",
    variant !== "default" && `btn--${variant}`,
    small && "btn--sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={cls} {...rest} />;
}
