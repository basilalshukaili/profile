import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { work } from "@/content/work";
import type { WorkItem } from "@/content/work";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { useIsAbove, usePrefersReducedMotion } from "@/lib/breakpoints";

import CardObject, { CARD_X_OFFSET, CARD_Z_SPACING, cardCenter } from "./work/CardObject";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ──────────────────────────────────────────────────────────────
 * Camera rig
 *
 * Reads a shared progress ref each frame (driven externally by
 * GSAP ScrollTrigger) and translates that 0..1 number into a
 * dolly along Z, a soft Y oscillation, and an interpolated
 * lookAt that hops between adjacent card centers.
 * ────────────────────────────────────────────────────────────── */
type CameraRigProps = {
  progressRef: React.MutableRefObject<number>;
  activeIndexRef: React.MutableRefObject<number>;
  total: number;
};

function CameraRig({ progressRef, activeIndexRef, total }: CameraRigProps) {
  const { camera } = useThree();

  // Pre-compute card centers once — the math only depends on the count.
  const centers = useMemo(
    () => Array.from({ length: total }, (_, i) => cardCenter(i)),
    [total],
  );

  const startZ = 8;
  const endZ = -((total - 1) * CARD_Z_SPACING + 4);

  useFrame(() => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);

    // Dolly along Z — flat lerp; ScrollTrigger already provides the easing
    // through `scrub`.
    const z = lerp(startZ, endZ, p);

    // Subtle Y oscillation between cards so the camera dips and rises.
    const yOsc = Math.sin(p * Math.PI * (total - 1)) * 0.4;

    camera.position.set(0, yOsc, z);

    // Interpolated lookAt between adjacent card centers.
    const idxF = p * (total - 1);
    const fromIdx = Math.floor(idxF);
    const toIdx = Math.min(fromIdx + 1, total - 1);
    const t = idxF - fromIdx;

    const from = centers[fromIdx];
    const to = centers[toIdx];
    const targetX = lerp(from.x, to.x, t);
    const targetY = lerp(from.y, to.y, t);
    const targetZ = lerp(from.z, to.z, t);
    camera.lookAt(targetX, targetY, targetZ);

    // Active card = nearest center along the path.
    activeIndexRef.current = Math.round(idxF);
  });

  return null;
}

/* ──────────────────────────────────────────────────────────────
 * Mobile / reduced-motion fallback
 *
 * Same content, no 3D — a calm vertical list of cards.
 * ────────────────────────────────────────────────────────────── */
function FallbackCard({ item, total }: { item: WorkItem; total: number }) {
  return (
    <article className="border-t border-bone/15 first:border-t-0 py-12">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-xs text-bone/40 tabular-nums">
          {`${item.index} / ${String(total).padStart(2, "0")}`}
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-bone/40">
          {item.tags[0]}
        </span>
      </div>
      <h3 className="font-display text-display-md text-bone tracking-tightest leading-[0.95] mt-6">
        {item.codename}
      </h3>
      <p className="text-bone text-base leading-snug mt-3 max-w-prose">
        {item.oneLiner}
      </p>
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-6 border-y border-bone/15 py-5 mt-6">
        <div className="font-display text-display-md text-signal tracking-tightest leading-none">
          {item.metric.value}
        </div>
        <div className="font-mono text-xs uppercase tracking-[0.18em] text-bone/60 self-end pb-1">
          {item.metric.label}
        </div>
      </div>
      <p className="text-bone/40 text-xs uppercase tracking-[0.18em] mt-5 font-mono">
        {item.tags.join("  ·  ")}
      </p>
    </article>
  );
}

function WorkSceneFallback() {
  return (
    <div className="container-tight pb-32">
      {work.map((item) => (
        <FallbackCard key={item.id} item={item} total={work.length} />
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
 * Desktop pinned cinematic
 * ────────────────────────────────────────────────────────────── */
function WorkSceneDesktop() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Mutable refs read inside R3F's render loop.
  const progressRef = useRef(0);
  const activeIndexRef = useRef(0);

  // HUD state — debounced from the activeIndexRef during ScrollTrigger updates.
  const [hudIndex, setHudIndex] = useState(0);
  // Visibility gate — hides Canvas + HUD when the pinned region scrolls
  // past, so neither bleeds into adjacent sections during boundary frames.
  const [visible, setVisible] = useState(true);
  const total = work.length;

  useEffect(() => {
    registerGsap();
    if (!sectionRef.current || !pinRef.current) return;

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: pinRef.current!,
        start: "top top",
        // Tighter pin — 4 viewports of scroll travels through 6 cards. Faster
        // pace + leaves clean space before the next pinned section (Process).
        end: () => `+=${window.innerHeight * (total - 2)}`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => setVisible(true),
        onLeave: () => setVisible(false),
        onEnterBack: () => setVisible(true),
        onLeaveBack: () => setVisible(false),
        onUpdate: (self) => {
          progressRef.current = self.progress;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }

          const idx = Math.min(
            total - 1,
            Math.max(0, Math.round(self.progress * (total - 1))),
          );
          setHudIndex((prev) => (prev === idx ? prev : idx));
        },
      });

      return () => {
        trigger.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [total]);

  return (
    <div ref={sectionRef} className="hidden lg:block">
      <div ref={pinRef} className="relative">
        <div
          ref={stickyRef}
          className="relative h-screen w-full overflow-hidden bg-ink-900"
          style={{ visibility: visible ? "visible" : "hidden" }}
        >
          {/* 3D canvas */}
          <Canvas
            dpr={[1, 2]}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance",
            }}
            camera={{ position: [0, 0, 8], fov: 38, near: 0.1, far: 200 }}
            onCreated={({ gl }) => {
              gl.setClearColor(new THREE.Color("#0A0A0B"), 1);
            }}
            frameloop="always"
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.65} />
              <directionalLight position={[3, 4, 6]} intensity={0.6} />
              <directionalLight position={[-4, -2, 2]} intensity={0.25} />

              {work.map((item, i) => (
                <CardObject
                  key={item.id}
                  item={item}
                  index={i}
                  total={total}
                  activeIndexRef={activeIndexRef}
                />
              ))}

              <CameraRig
                progressRef={progressRef}
                activeIndexRef={activeIndexRef}
                total={total}
              />
            </Suspense>
          </Canvas>

          {/* Edge vignette — pure CSS, sits over the canvas. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
            }}
          />

          {/* HUD: top-right card counter */}
          <div className="pointer-events-none absolute top-10 right-10 font-mono text-xs uppercase tracking-[0.18em] text-bone/60 tabular-nums">
            {`${String(hudIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}
          </div>

          {/* HUD: top-left section label */}
          <div className="pointer-events-none absolute top-10 left-10 font-mono text-xs uppercase tracking-[0.18em] text-bone/40">
            Selected work
          </div>

          {/* HUD: bottom-left scroll progress bar */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-bone/10">
            <div
              ref={progressBarRef}
              className="h-full bg-signal origin-left"
              style={{ transform: "scaleX(0)", willChange: "transform" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
 * Public component
 * ────────────────────────────────────────────────────────────── */
export default function WorkScene() {
  const isDesktop = useIsAbove("lg");
  const reduce = usePrefersReducedMotion();

  // Avoid SSR / hydration mismatch — first render shows the static fallback,
  // and we swap to the cinematic on the client after layout has settled.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isDesktop || reduce) {
    return <WorkSceneFallback />;
  }

  return <WorkSceneDesktop />;
}

// Re-export shared layout constants for any future tooling. Keeps the
// scene-internal numbers discoverable without a separate constants file.
export { CARD_X_OFFSET, CARD_Z_SPACING };
