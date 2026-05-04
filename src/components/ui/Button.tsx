import { forwardRef, ReactNode } from "react";

type Props = {
  variant?: "primary" | "ghost";
  href?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  "aria-label"?: string;
};

type Ref = HTMLButtonElement | HTMLAnchorElement;

const baseClasses =
  "group inline-flex items-center gap-3 transition-colors duration-300 text-sm font-medium tracking-wide rounded-full";

const variantClasses: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-ink-900 text-bone hover:bg-signal px-6 py-3",
  ghost:
    "border border-ink-200 text-ink-900 hover:border-ink-900 px-5 py-2.5 bg-transparent",
};

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-300 ease-out group-hover:translate-x-1"
    >
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const Button = forwardRef<Ref, Props>(function Button(
  {
    variant = "primary",
    href,
    className,
    children,
    onClick,
    type = "button",
    "aria-label": ariaLabel,
  },
  ref
) {
  const cls = [baseClasses, variantClasses[variant], className ?? ""]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        data-cursor="hover"
        className={cls}
      >
        <span>{children}</span>
        <Arrow />
      </a>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      data-cursor="hover"
      className={cls}
    >
      <span>{children}</span>
      <Arrow />
    </button>
  );
});

export default Button;
