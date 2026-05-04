import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, LayoutGroup } from "framer-motion";
import { stackIntro, stackCategories } from "@/content/stack";
import { useRevealLines } from "@/lib/reveal";
import { useIsAbove, usePrefersReducedMotion } from "@/lib/breakpoints";

const StackConstellation = lazy(() => import("@/scenes/StackConstellation"));

type Selected = "all" | string;

function deterministicRotate(text: string): number {
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  return (sum % 5) - 2;
}

export default function Stack({ className }: { className?: string }) {
  const headerRef = useRevealLines("[data-reveal-lines]");
  const [selected, setSelected] = useState<Selected>("all");
  const reduceMotion = usePrefersReducedMotion();
  const isMd = useIsAbove("md");

  // IntersectionObserver: pause Canvas frameloop when section is offscreen.
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === node) setVisible(entry.isIntersecting);
        });
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="stack"
      ref={sectionRef}
      className={["relative py-32 md:py-48 bg-cream", className ?? ""].join(" ")}
    >
      <div className="container-tight">
        {/* Header */}
        <div ref={headerRef as React.RefObject<HTMLDivElement>} className="flex flex-col">
          <p className="label">{stackIntro.eyebrow}</p>
          <h2
            data-reveal-lines
            className="text-display-lg font-display text-ink-900 tracking-tightest mt-4"
          >
            {stackIntro.headline}
          </h2>
          <p className="font-mono text-ink-300 text-xs uppercase tracking-[0.18em] mt-4">
            {stackIntro.caption}
          </p>
        </div>

        <hr className="hairline my-16 md:my-24" />

        {/* Filter row */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 mb-10 md:mb-14">
          <FilterButton
            label="All"
            active={selected === "all"}
            onClick={() => setSelected("all")}
          />
          {stackCategories.map((cat) => (
            <FilterButton
              key={cat.id}
              label={cat.label}
              active={selected === cat.id}
              onClick={() => setSelected(cat.id)}
            />
          ))}
        </div>

        {isMd ? (
          <>
            {/* 3D constellation canvas frame */}
            <div className="relative w-full aspect-[16/10] max-w-5xl mx-auto bg-bone rounded-2xl border border-ink-100 overflow-hidden">
              <Suspense fallback={<div className="absolute inset-0 bg-bone" />}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 0, 8], fov: 45 }}
                  frameloop={visible ? "always" : "never"}
                  gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
                  style={{ background: "#EFEAE2" }}
                >
                  <StackConstellation
                    selected={selected}
                    reduceMotion={reduceMotion}
                  />
                </Canvas>
              </Suspense>
            </div>

            <p className="font-mono text-ink-300 text-xs uppercase tracking-[0.18em] mt-6 text-center">
              // drag to rotate · scroll to zoom · click a category to focus
            </p>
          </>
        ) : (
          <MobileFallback selected={selected} />
        )}
      </div>
    </section>
  );
}

/* ---------- Mobile flat fallback ---------- */

function MobileFallback({ selected }: { selected: Selected }) {
  const lists = useMemo(() => stackCategories, []);
  return (
    <LayoutGroup>
      <div className="flex flex-col gap-10 max-w-3xl mx-auto">
        {lists.map((cat) => {
          const inActive = selected === "all" || selected === cat.id;
          const isFocused = selected !== "all" && selected === cat.id;
          return (
            <div
              key={cat.id}
              className={[
                "transition-opacity duration-300",
                inActive ? "opacity-100" : "opacity-30",
              ].join(" ")}
            >
              <p
                className={[
                  "font-mono text-xs uppercase tracking-[0.18em] mb-3",
                  isFocused ? "text-signal" : "text-ink-300",
                ].join(" ")}
              >
                {cat.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {cat.chips.map((chip) => {
                  const rot = deterministicRotate(chip);
                  return (
                    <motion.span
                      key={chip}
                      layout
                      layoutId={`m-${chip}`}
                      whileHover={{ rotate: rot, scale: 1.04 }}
                      transition={{
                        duration: 0.4,
                        ease: [0.22, 0.61, 0.36, 1],
                      }}
                      className={[
                        "inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium select-none bg-bone",
                        isFocused
                          ? "border border-ink-900 text-ink-900"
                          : "border border-ink-100 text-ink-700",
                      ].join(" ")}
                    >
                      {chip}
                    </motion.span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/* ---------- Filter button ---------- */

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "relative font-mono text-xs uppercase tracking-[0.18em] py-2 transition-colors duration-300",
        active ? "text-ink-900" : "text-ink-300 hover:text-ink-500",
      ].join(" ")}
    >
      {label}
      <span
        aria-hidden="true"
        className={[
          "absolute left-0 right-0 -bottom-0.5 h-px bg-signal origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)]",
          active ? "scale-x-100" : "scale-x-0",
        ].join(" ")}
      />
    </button>
  );
}
