import {
  CSSProperties,
  ElementType,
  useEffect,
  useMemo,
  useRef,
} from "react";

type Props = {
  text: string;
  className?: string;
  reduceMotion?: boolean;
  as?: ElementType;
};

// Lightweight deterministic 2D value-noise.
// Hash (i, j) into a pseudo-random float in [-1, 1], then bilinear interp.
function hash2(i: number, j: number): number {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}
function valueNoise2(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const a = hash2(x0, y0);
  const b = hash2(x0 + 1, y0);
  const c = hash2(x0, y0 + 1);
  const d = hash2(x0 + 1, y0 + 1);
  const u = smooth(fx);
  const v = smooth(fy);
  return (
    a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
  );
}

type Token =
  | { kind: "word"; chars: string[]; baseIndex: number }
  | { kind: "space" };

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const parts = text.split(/(\s+)/);
  let charIndex = 0;
  for (const part of parts) {
    if (part.length === 0) continue;
    if (/^\s+$/.test(part)) {
      tokens.push({ kind: "space" });
    } else {
      const chars = Array.from(part);
      tokens.push({ kind: "word", chars, baseIndex: charIndex });
      charIndex += chars.length;
    }
  }
  return tokens;
}

const baseLetterStyle: CSSProperties = {
  display: "inline-block",
  willChange: "transform, font-variation-settings",
  // Subtle initial weight to avoid font flicker before the rAF loop kicks in.
  fontVariationSettings: '"wght" 500, "opsz" 144',
  transform: "translate3d(0,0,0)",
};

export default function KineticHeadline({
  text,
  className,
  reduceMotion,
  as,
}: Props) {
  const Tag = (as ?? "h1") as ElementType;
  const rootRef = useRef<HTMLElement | null>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);
  letterRefs.current = [];

  const tokens = useMemo(() => tokenize(text), [text]);

  const collect = (el: HTMLSpanElement | null) => {
    if (el && !letterRefs.current.includes(el)) {
      letterRefs.current.push(el);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced =
      reduceMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      // Static rendering — no listeners, no rAF. Reset any inline transforms.
      for (const el of letterRefs.current) {
        el.style.transform = "translate3d(0,0,0)";
        el.style.fontVariationSettings = '"wght" 500, "opsz" 144';
      }
      return;
    }

    const letters = letterRefs.current;
    if (letters.length === 0) return;

    // Mouse position — refs to avoid React re-renders.
    let mouseX = -9999;
    let mouseY = -9999;
    let hasMouse = false;

    const handleMouse = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouse = true;
    };
    const handleLeave = () => {
      hasMouse = false;
      mouseX = -9999;
      mouseY = -9999;
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("mouseleave", handleLeave, { passive: true });
    window.addEventListener("blur", handleLeave);

    // Scroll velocity tracking.
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let scrollVel = 0; // px/ms, smoothed
    const handleScroll = () => {
      const now = performance.now();
      const dt = Math.max(1, now - lastScrollT);
      const dy = window.scrollY - lastScrollY;
      const inst = dy / dt;
      // Low-pass filter
      scrollVel = scrollVel * 0.7 + inst * 0.3;
      lastScrollY = window.scrollY;
      lastScrollT = now;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const PUSH_RADIUS = 120;
    const SAMPLE_RADIUS = 220;
    const NOISE_SPEED = 0.00018; // time scale
    const NOISE_FREQ = 0.012; // spatial scale
    const NOISE_AMP = 4.5; // px

    // Per-letter stable offsets so letters don't all phase together.
    const letterPhases = letters.map((_, i) => i * 13.37);

    let rafId = 0;
    const start = performance.now();

    const tick = () => {
      const t = performance.now() - start;
      // Decay scroll velocity over time so it settles when scroll stops.
      scrollVel *= 0.92;
      const absVel = Math.abs(scrollVel);
      // Map velocity (px/ms) to a vertical stretch.
      // Typical fast scroll ~3 px/ms; cap at 1.04.
      const stretch = 1 + Math.min(0.04, absVel * 0.013);

      // For each letter, compute target transform & weight.
      for (let i = 0; i < letters.length; i++) {
        const el = letters[i];
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        let dx = 0;
        let dy = 0;
        let weight = 400;

        // Mouse interaction.
        let pushDist = Number.POSITIVE_INFINITY;
        if (hasMouse) {
          const mdx = cx - mouseX;
          const mdy = cy - mouseY;
          pushDist = Math.hypot(mdx, mdy);

          // Variable weight: closer = heavier.
          // 0..PUSH_RADIUS → weight 800..400; > PUSH_RADIUS → linear taper to 320 at 360px.
          if (pushDist < PUSH_RADIUS) {
            const k = 1 - pushDist / PUSH_RADIUS;
            weight = 400 + k * 400; // 400 → 800
          } else {
            const k = Math.max(0, 1 - (pushDist - PUSH_RADIUS) / 240);
            weight = 320 + k * 80; // 320 → 400
          }

          // Push vector — letters near cursor pushed away with smooth falloff.
          if (pushDist < PUSH_RADIUS && pushDist > 0.001) {
            const f = 1 - pushDist / PUSH_RADIUS;
            const falloff = f * f; // smooth
            const force = falloff * 26; // max ~26px
            dx += (mdx / pushDist) * force;
            dy += (mdy / pushDist) * force;
          }
        } else {
          weight = 380;
        }

        // Ambient flow-field drift — skip if far from cursor and scroll quiet.
        const skipNoise = pushDist > SAMPLE_RADIUS && absVel < 0.05;
        if (!skipNoise) {
          const phase = letterPhases[i];
          const nx = valueNoise2(
            i * NOISE_FREQ * 7 + phase,
            t * NOISE_SPEED
          );
          const ny = valueNoise2(
            t * NOISE_SPEED + 99.7,
            i * NOISE_FREQ * 7 + phase
          );
          dx += nx * NOISE_AMP;
          dy += ny * NOISE_AMP;
        }

        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(
          2
        )}px, 0) scaleY(${stretch.toFixed(3)})`;
        el.style.fontVariationSettings = `"wght" ${weight.toFixed(
          0
        )}, "opsz" 144`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [reduceMotion, text]);

  // Build the visual letter spans. Each word wraps in a non-breaking span
  // so words never split across lines.
  const visual: React.ReactNode[] = [];
  let runningKey = 0;
  for (const tok of tokens) {
    if (tok.kind === "space") {
      visual.push(
        <span key={`s${runningKey++}`} aria-hidden="true">
          {" "}
        </span>
      );
      continue;
    }
    const wordKey = `w${runningKey++}`;
    visual.push(
      <span
        key={wordKey}
        aria-hidden="true"
        style={{ display: "inline-block", whiteSpace: "nowrap" }}
      >
        {tok.chars.map((ch, ci) => (
          <span
            key={`${wordKey}-${ci}`}
            ref={collect}
            aria-hidden="true"
            style={{
              ...baseLetterStyle,
              animation:
                "kinetic-letter-in 0.6s cubic-bezier(0.16,1,0.3,1) both",
              animationDelay: `${(tok.baseIndex + ci) * 0.018}s`,
            }}
          >
            {ch}
          </span>
        ))}
      </span>
    );
  }

  const composedClass = [
    "font-display tracking-tightest",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <style>{`
        @keyframes kinetic-letter-in {
          0% { opacity: 0; transform: translate3d(0, 0.5em, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
      `}</style>
      <Tag
        ref={rootRef as React.Ref<HTMLHeadingElement>}
        className={composedClass}
        aria-label={text}
      >
        {visual}
      </Tag>
    </>
  );
}
