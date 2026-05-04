import { useEffect, useRef, useState } from "react";
import { process } from "@/content/copy";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { useRevealLines } from "@/lib/reveal";

type Step = (typeof process.steps)[number];

function ProgressDots({
  total,
  active,
}: {
  total: number;
  active: number;
}) {
  return (
    <div className="flex items-center gap-3">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={[
            "block h-1.5 w-1.5 rounded-full transition-colors duration-500",
            i === active ? "bg-signal" : "bg-ink-100",
          ].join(" ")}
        />
      ))}
    </div>
  );
}

function DesktopProcess() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = process.steps.length;

  useEffect(() => {
    registerGsap();
    if (!sectionRef.current || !pinRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const panels = gsap.utils.toArray<HTMLElement>(".process-panel");
      if (panels.length === 0) return;

      const getTotalScroll = () => (panels.length - 1) * window.innerWidth;

      const tween = gsap.to(track, {
        x: () => -getTotalScroll(),
        ease: "none",
        scrollTrigger: {
          trigger: pinRef.current!,
          start: "top top",
          end: () => `+=${getTotalScroll()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.round(self.progress * (panels.length - 1));
            setActiveIndex((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="hidden lg:block">
      <div ref={pinRef} className="relative h-screen overflow-hidden">
        <div
          ref={trackRef}
          className="absolute top-0 left-0 h-screen flex will-change-transform"
          style={{ width: `${total * 100}vw` }}
        >
          {process.steps.map((step: Step, i: number) => (
            <article
              key={step.n}
              className="process-panel relative w-screen h-screen flex items-center overflow-hidden"
            >
              {/* Decorative giant numeral */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -left-[2vw] top-1/2 -translate-y-1/2 font-display leading-none text-ink-100"
                style={{ fontSize: "44vw" }}
              >
                {step.n}
              </span>

              <div className="container-tight w-full relative z-10">
                <div className="grid grid-cols-12 gap-8 items-center">
                  <div className="col-span-7 col-start-6">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">
                      {`Step ${step.n} of 0${total}`}
                    </p>
                    <h3 className="font-display text-display-lg text-ink-900 tracking-tightest leading-[0.95] mt-6">
                      {step.title}
                    </h3>
                    <p className="text-ink-500 text-lg leading-relaxed max-w-prose mt-6">
                      {step.body}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step counter top-right */}
              <div className="absolute top-10 right-10 font-mono text-xs uppercase tracking-[0.18em] text-ink-300">
                {`${String(i + 1).padStart(2, "0")} / 0${total}`}
              </div>
            </article>
          ))}
        </div>

        {/* Bottom dot indicator (fixed within pinned region) */}
        <div className="absolute bottom-12 left-0 right-0 z-20 pointer-events-none">
          <div className="container-tight flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink-400">
              Process
            </span>
            <ProgressDots total={total} active={activeIndex} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileProcess() {
  const total = process.steps.length;
  return (
    <div className="lg:hidden container-tight">
      <hr className="hairline mb-12" />
      {process.steps.map((step: Step) => (
        <article
          key={step.n}
          className="grid grid-cols-12 gap-4 py-16 border-t border-ink-100 first:border-t-0"
        >
          <div className="col-span-4 sticky top-24 self-start">
            <span className="block font-display text-display-md text-ink-300 leading-none">
              {step.n}
            </span>
          </div>
          <div className="col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">
              {`Step ${step.n} of 0${total}`}
            </p>
            <h3 className="font-display text-display-md text-ink-900 tracking-tightest leading-[0.95] mt-4">
              {step.title}
            </h3>
            <p className="text-ink-500 text-base leading-relaxed mt-4">
              {step.body}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Process({ className }: { className?: string }) {
  const headerRef = useRevealLines("[data-reveal-lines]");

  return (
    <section
      id="process"
      className={["relative bg-bone", className ?? ""].join(" ")}
    >
      {/* Pre-pin header */}
      <div
        ref={headerRef as React.RefObject<HTMLDivElement>}
        className="container-tight pt-32 md:pt-48 pb-24"
      >
        <p className="label">{process.eyebrow}</p>
        <h2
          data-reveal-lines
          className="font-display text-display-lg text-ink-900 tracking-tightest mt-6 max-w-[16ch]"
        >
          {process.headline}
        </h2>
      </div>

      <DesktopProcess />
      <MobileProcess />
    </section>
  );
}
