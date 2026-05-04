import { workIntro } from "@/content/work";
import { useRevealLines } from "@/lib/reveal";
import WorkScene from "@/scenes/WorkScene";

/**
 * Work section.
 *
 * Phase-2 elevation: replaces the stacked editorial cards with a pinned,
 * scroll-driven 3D camera flythrough (see `WorkScene`). The pre-pin header
 * keeps the same editorial cadence as phase 1 — eyebrow / display headline /
 * caption — then hands off to the cinematic Canvas.
 *
 * On viewports below `lg` or for users with `prefers-reduced-motion`,
 * `WorkScene` falls back to a calm vertical list of the same content.
 */
export default function Work({ className }: { className?: string }) {
  const headerRef = useRevealLines("[data-reveal-lines]", { stagger: 0.1 });

  return (
    <section
      id="work"
      className={["relative bg-ink-900 text-bone", className ?? ""].join(" ")}
    >
      {/* Pre-pin header */}
      <div
        ref={headerRef as React.RefObject<HTMLDivElement>}
        className="container-tight pt-32 md:pt-48 pb-16"
      >
        <p className="font-mono uppercase tracking-[0.18em] text-xs text-bone/60">
          {workIntro.eyebrow}
        </p>
        <h2
          data-reveal-lines
          className="text-display-lg font-display text-bone tracking-tightest mt-4 max-w-[18ch]"
        >
          {workIntro.headline}
        </h2>
        <p className="text-bone/50 text-sm max-w-prose mt-6 leading-relaxed">
          {workIntro.caption}
        </p>
      </div>

      <WorkScene />
    </section>
  );
}
