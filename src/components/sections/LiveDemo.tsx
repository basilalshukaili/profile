import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { demoIntro, demoSteps } from "@/content/demo";
import { useIsAbove, usePrefersReducedMotion } from "@/lib/breakpoints";
import { useRevealLines } from "@/lib/reveal";
import DemoEmail from "@/components/ui/DemoEmail";
import DemoPipeline from "@/components/ui/DemoPipeline";
import DemoQuote from "@/components/ui/DemoQuote";

type LoopState = {
  stepIdx: number;
  cycle: number;
  /** Is the loop currently advancing (timers running)? */
  running: boolean;
  /** Has the user manually paused (or never been on-screen)? */
  paused: boolean;
};

export default function LiveDemo({ className }: { className?: string }) {
  const headerRef = useRevealLines("[data-reveal-lines]");
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const isMd = useIsAbove("md");

  // Has the user clicked play themselves?
  const [hasInteracted, setHasInteracted] = useState(false);

  // True when at least 25% of the section is on-screen.
  const [onScreen, setOnScreen] = useState(false);

  // Static rest mode: reduced-motion OR (mobile and never interacted).
  const restMode = reduced || (!isMd && !hasInteracted);

  const [loop, setLoop] = useState<LoopState>({
    stepIdx: 0,
    cycle: 0,
    running: false,
    paused: false,
  });

  // IntersectionObserver — pauses timers when offscreen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOnScreen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (!e) return;
        setOnScreen(e.isIntersecting && e.intersectionRatio > 0.15);
      },
      { threshold: [0, 0.15, 0.4, 0.8] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Drive the running flag from rest/onScreen/paused.
  useEffect(() => {
    setLoop((s) => ({
      ...s,
      running: !restMode && onScreen && !s.paused,
    }));
  }, [restMode, onScreen]);

  // Step advancer.
  useEffect(() => {
    if (!loop.running) return;
    const ms = demoSteps[loop.stepIdx]?.ms ?? 1500;
    const id = window.setTimeout(() => {
      setLoop((s) => {
        const nextIdx = (s.stepIdx + 1) % demoSteps.length;
        const nextCycle = nextIdx === 0 ? s.cycle + 1 : s.cycle;
        return { ...s, stepIdx: nextIdx, cycle: nextCycle };
      });
    }, ms);
    return () => window.clearTimeout(id);
  }, [loop.running, loop.stepIdx]);

  const handleToggle = () => {
    setHasInteracted(true);
    setLoop((s) => {
      // If we're in rest mode (reduced motion), still allow play to override
      // by treating "paused" as the source of truth. But reduced-motion users
      // have an OS-level signal we should keep respecting — in that case the
      // toggle simply won't have effect. Mobile users get an opt-in.
      const nextPaused = s.running ? true : false;
      return { ...s, paused: nextPaused };
    });
  };

  // While in rest mode, lock display to last step (everything resolved).
  const displayStepIdx = restMode ? demoSteps.length - 1 : loop.stepIdx;
  const displayStep = demoSteps[displayStepIdx];

  const isPlaying = loop.running;

  return (
    <section
      id="demo"
      ref={sectionRef}
      className={["relative py-32 md:py-48 bg-bone overflow-hidden", className ?? ""].join(" ")}
    >
      <div className="container-tight">
        {/* Header */}
        <div ref={headerRef as React.RefObject<HTMLDivElement>} className="flex flex-col">
          <p className="label">{demoIntro.eyebrow}</p>
          <h2
            data-reveal-lines
            className="font-display text-display-lg text-ink-900 tracking-tightest mt-4 max-w-[18ch]"
          >
            {demoIntro.headline}
          </h2>
          <p className="text-ink-500 text-base md:text-lg leading-relaxed max-w-prose mt-6">
            {demoIntro.caption}
          </p>
        </div>

        <hr className="hairline my-16 md:my-24" />

        {/* 3-panel composition */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-5 lg:gap-6">
          <div className="md:col-span-4">
            <DemoEmail stepIdx={displayStepIdx} reduced={restMode} />
          </div>
          <div className="md:col-span-4">
            <DemoPipeline
              steps={demoSteps}
              stepIdx={displayStepIdx}
              active={isPlaying}
              reduced={restMode}
            />
          </div>
          <div className="md:col-span-4">
            <DemoQuote stepIdx={displayStepIdx} cycle={loop.cycle} reduced={restMode} />
          </div>
        </div>

        {/* Timeline strip + caption + control */}
        <div className="mt-12 md:mt-16">
          <Timeline stepIdx={displayStepIdx} reduced={restMode} />

          <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="md:col-span-9">
              <h3 className="font-display text-display-md text-ink-900 tracking-tightest leading-[0.95]">
                {displayStep.label}
              </h3>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-300 mt-3">
                {displayStep.detail}
              </p>
              {restMode ? (
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300 mt-4">
                  // demo paused — press play to watch
                </p>
              ) : null}
            </div>
            <div className="md:col-span-3 flex md:justify-end">
              <PlayPauseButton
                playing={isPlaying}
                disabled={reduced}
                onClick={handleToggle}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Timeline({ stepIdx, reduced }: { stepIdx: number; reduced: boolean }) {
  const total = demoSteps.length;
  // In reduced-motion / rest mode, all segments are filled.
  const fillThrough = reduced ? total - 1 : stepIdx;

  return (
    <div className="w-full">
      <div className="flex items-center w-full">
        {demoSteps.map((step, i) => {
          const isActive = i === stepIdx;
          const isPast = reduced || i <= stepIdx;
          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className="relative flex flex-col items-center">
                <motion.span
                  animate={{
                    scale: isActive && !reduced ? 1.5 : 1,
                    backgroundColor: isPast ? "#FF4B1F" : "#E7E7E5",
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                  className="block w-2 h-2 rounded-full"
                />
                <span
                  className={[
                    "absolute top-5 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.18em] whitespace-nowrap",
                    isActive ? "text-ink-900" : "text-ink-300",
                  ].join(" ")}
                >
                  {step.id}
                </span>
              </div>
              {i < total - 1 ? (
                <div className="relative flex-1 h-px mx-2 bg-ink-100">
                  <motion.span
                    initial={false}
                    animate={{ scaleX: i < fillThrough ? 1 : 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
                    className="absolute inset-0 bg-signal origin-left"
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {/* Spacer for label row */}
      <div className="h-5" />
    </div>
  );
}

function PlayPauseButton({
  playing,
  disabled,
  onClick,
}: {
  playing: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={playing ? "Pause demo" : "Play demo"}
      className={[
        "group inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]",
        "px-4 py-2.5 border rounded-full transition-colors duration-300",
        disabled
          ? "border-ink-100 text-ink-300 cursor-not-allowed"
          : "border-ink-100 text-ink-700 hover:border-ink-900 hover:text-ink-900",
      ].join(" ")}
    >
      <span className="block w-3 h-3 relative" aria-hidden="true">
        {playing ? (
          <span className="absolute inset-0 flex items-center justify-between">
            <span className="block w-[3px] h-3 bg-current" />
            <span className="block w-[3px] h-3 bg-current" />
          </span>
        ) : (
          <svg viewBox="0 0 12 12" className="w-3 h-3">
            <path d="M2 1L11 6L2 11Z" fill="currentColor" />
          </svg>
        )}
      </span>
      {playing ? "Pause" : "Replay"}
    </button>
  );
}
