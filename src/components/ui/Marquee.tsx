import { ReactNode } from "react";

type MarqueeProps = {
  children: ReactNode;
  className?: string;
  speed?: number;
};

export default function Marquee({
  children,
  className,
  speed = 38,
}: MarqueeProps) {
  const cls = ["overflow-hidden", className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={cls} aria-hidden={false}>
      <div
        className="flex w-max animate-marquee"
        style={{ animationDuration: `${speed}s` }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
