import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useIsTouch } from "@/lib/breakpoints";

type RingMode = "default" | "hover" | "text";

const HOVERABLE_SELECTOR = 'a, button, [data-cursor="hover"]';
const TEXT_SELECTOR = 'p, h1, h2, h3, [data-cursor="text"]';

export default function Cursor() {
  const isTouch = useIsTouch();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const ringX = useSpring(x, { stiffness: 250, damping: 30, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 250, damping: 30, mass: 0.6 });

  const [mode, setMode] = useState<RingMode>("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isTouch) return;

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);
    };
    const leaveWindow = () => setVisible(false);
    const enterWindow = () => setVisible(true);

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || !(target instanceof Element)) return;
      if (target.closest(HOVERABLE_SELECTOR)) {
        setMode("hover");
        return;
      }
      if (target.closest(TEXT_SELECTOR)) {
        setMode("text");
        return;
      }
      setMode("default");
    };

    const onOut = (e: MouseEvent) => {
      const related = e.relatedTarget as Element | null;
      if (!related || !(related instanceof Element)) {
        setMode("default");
        return;
      }
      if (related.closest(HOVERABLE_SELECTOR)) {
        setMode("hover");
        return;
      }
      if (related.closest(TEXT_SELECTOR)) {
        setMode("text");
        return;
      }
      setMode("default");
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseout", onOut, { passive: true });
    document.addEventListener("mouseleave", leaveWindow);
    document.addEventListener("mouseenter", enterWindow);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseout", onOut);
      document.removeEventListener("mouseleave", leaveWindow);
      document.removeEventListener("mouseenter", enterWindow);
    };
  }, [isTouch, visible, x, y]);

  if (isTouch) return null;

  // Ring style per mode
  const ringSizes = {
    default: { width: 36, height: 36, borderRadius: 9999 },
    hover: { width: 56, height: 56, borderRadius: 9999 },
    text: { width: 2, height: 24, borderRadius: 0 },
  } as const;

  const ringTarget = ringSizes[mode];

  return (
    <>
      {/* Dot — exact, no lag */}
      <motion.div
        aria-hidden
        style={{
          translateX: x,
          translateY: y,
          x: "-50%",
          y: "-50%",
          opacity: visible ? 1 : 0,
        }}
        className="pointer-events-none fixed top-0 left-0 z-[100] w-1.5 h-1.5 rounded-full bg-ink-900"
      />
      {/* Ring / I-beam — lerps, mode-aware */}
      <motion.div
        aria-hidden
        animate={{
          width: ringTarget.width,
          height: ringTarget.height,
          borderRadius: ringTarget.borderRadius,
          borderWidth: mode === "text" ? 0 : 1,
          backgroundColor:
            mode === "text" ? "rgba(10,10,11,1)" : "rgba(0,0,0,0)",
          borderColor:
            mode === "hover" ? "rgba(255,75,31,1)" : "rgba(10,10,11,1)",
        }}
        transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
        style={{
          translateX: ringX,
          translateY: ringY,
          x: "-50%",
          y: "-50%",
          opacity: visible ? 1 : 0,
        }}
        className="pointer-events-none fixed top-0 left-0 z-[100] border-solid"
      />
    </>
  );
}
