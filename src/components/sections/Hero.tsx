import { motion } from "framer-motion";
import { hero } from "@/content/copy";
import { useFadeUp } from "@/lib/reveal";
import { scrollTo } from "@/lib/scroll";
import KineticHeadline from "@/components/ui/KineticHeadline";

export default function Hero({ className }: { className?: string }) {
  const fadeRef = useFadeUp("[data-reveal]");

  const handleCta = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    scrollTo("#contact", -64);
  };

  return (
    <section
      id="hero"
      ref={fadeRef as React.RefObject<HTMLElement>}
      className={[
        "relative min-h-screen flex flex-col justify-between",
        "pt-32 pb-24 md:pt-44 md:pb-16",
        className ?? "",
      ].join(" ")}
    >
      {/* Top: eyebrow */}
      <div className="container-tight">
        <p className="label" data-reveal>
          {hero.eyebrow}
        </p>
      </div>

      {/* Center: headline + subhead */}
      <div className="container-tight flex-1 flex flex-col justify-center gap-8 md:gap-12 py-12 md:py-20">
        <KineticHeadline
          text={hero.headline}
          className="font-display text-display-xl text-ink-900 tracking-tightest"
        />
        <p
          data-reveal
          className="max-w-prose text-lg md:text-xl text-ink-500 leading-relaxed"
        >
          {hero.body}
        </p>
      </div>

      {/* Bottom: CTA + meta */}
      <div className="container-tight">
        <div className="flex items-end justify-between gap-8">
          <button
            type="button"
            onClick={handleCta}
            data-reveal
            className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-ink-900 text-bone text-sm font-medium tracking-wide hover:bg-signal transition-colors duration-300"
            aria-label={hero.cta}
          >
            <span>{hero.cta}</span>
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
          </button>

          {/* Meta block — desktop only */}
          <dl
            data-reveal
            className="hidden md:flex gap-10 pl-10 border-l border-ink-100"
          >
            {hero.meta.map((item) => (
              <div key={item.k} className="flex flex-col gap-1.5">
                <dt className="label">{item.k}</dt>
                <dd className="text-ink-900 text-sm">{item.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Scroll indicator (desktop only) */}
        <div className="hidden md:flex flex-col items-center gap-3 mt-16 pointer-events-none">
          <motion.span
            aria-hidden="true"
            className="block w-px h-10 bg-ink-300 origin-top"
            initial={{ scaleY: 0.2 }}
            animate={{ scaleY: [0.2, 1, 0.2] }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <span className="label">scroll</span>
        </div>
      </div>
    </section>
  );
}
