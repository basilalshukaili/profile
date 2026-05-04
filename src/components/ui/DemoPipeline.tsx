import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DemoStep } from "@/content/demo";

type Props = {
  steps: DemoStep[];
  stepIdx: number;
  active: boolean;
  reduced: boolean;
};

/**
 * Centerpiece pipeline: 6 nodes, connectors, a packet sliding through them.
 * Sub-progress within the current step animates packet from one node to the
 * next while the active node pulses. Pure SVG so it scales fluidly via viewBox.
 */
export default function DemoPipeline({ steps, stepIdx, active, reduced }: Props) {
  // Sub-progress 0..1 within current step. Drives packet position between
  // node[stepIdx] and node[stepIdx+1] (wrap to 0).
  const [sub, setSub] = useState(0);

  useEffect(() => {
    if (reduced || !active) {
      setSub(0);
      return;
    }
    setSub(0);
    const totalMs = steps[stepIdx]?.ms ?? 1500;
    const startedAt = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const t = Math.min(1, elapsed / totalMs);
      setSub(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stepIdx, active, reduced, steps]);

  const W = 400;
  const H = 220;
  const padX = 28;
  const cy = 110;
  const n = steps.length;
  const usable = W - padX * 2;
  const nodeXs = Array.from({ length: n }, (_, i) =>
    n === 1 ? W / 2 : padX + (i * usable) / (n - 1)
  );

  // Packet x: linear interpolate between current and next node (or last → first on wrap).
  const fromX = nodeXs[stepIdx];
  const toX = stepIdx < n - 1 ? nodeXs[stepIdx + 1] : nodeXs[stepIdx];
  const packetX = reduced ? nodeXs[n - 1] : fromX + (toX - fromX) * sub;

  // Connector fill: connector i goes from node i to node i+1.
  // Filled fully when stepIdx > i; partially filled when stepIdx === i.
  const connectorFill = (i: number): number => {
    if (reduced) return 1;
    if (stepIdx > i) return 1;
    if (stepIdx === i) return sub;
    return 0;
  };

  return (
    <div className="relative h-full flex flex-col">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300 mb-3">
        ── pipeline / live
      </div>
      <div className="relative flex-1 bg-cream rounded-lg p-5 md:p-6 shadow-[0_20px_60px_-30px_rgba(10,10,11,0.25)] border border-ink-100/60 overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full h-auto"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Base connectors */}
          {nodeXs.slice(0, -1).map((x, i) => {
            const x2 = nodeXs[i + 1];
            return (
              <g key={`conn-${i}`}>
                {/* Inert background */}
                <line
                  x1={x}
                  y1={cy}
                  x2={x2}
                  y2={cy}
                  stroke="#E7E7E5"
                  strokeWidth="1"
                />
                {/* Active fill */}
                <line
                  x1={x}
                  y1={cy}
                  x2={x + (x2 - x) * connectorFill(i)}
                  y2={cy}
                  stroke="#FF4B1F"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Nodes */}
          {nodeXs.map((x, i) => {
            const isActive = i === stepIdx || (reduced && i === n - 1);
            const isPast = i < stepIdx || reduced;
            const r = isActive ? 7 : 4.5;
            const fill = isActive ? "#FF4B1F" : isPast ? "#FF4B1F" : "#FFFFFF";
            const stroke = isActive ? "#FF4B1F" : isPast ? "#FF4B1F" : "#9A9994";
            return (
              <g key={`node-${i}`}>
                <circle
                  cx={x}
                  cy={cy}
                  r={r}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.25"
                  style={{ transition: "r 320ms cubic-bezier(0.22,0.61,0.36,1)" }}
                />
                {/* Active pulse ring */}
                {isActive && !reduced ? (
                  <circle
                    cx={x}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke="#FF4B1F"
                    strokeWidth="1"
                    opacity="0.5"
                  >
                    <animate
                      attributeName="r"
                      from={r}
                      to={r + 8}
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.5"
                      to="0"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </circle>
                ) : null}

                {/* Step ID label */}
                <text
                  x={x}
                  y={cy + 28}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8.5"
                  letterSpacing="0.16em"
                  fill={isActive ? "#0A0A0B" : "#9A9994"}
                  style={{ textTransform: "uppercase" }}
                >
                  {steps[i].id}
                </text>
                {/* Index above */}
                <text
                  x={x}
                  y={cy - 18}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  fill={isActive ? "#FF4B1F" : "#C9C8C5"}
                >
                  {String(i + 1).padStart(2, "0")}
                </text>
              </g>
            );
          })}

          {/* Packet */}
          {!reduced ? (
            <g>
              <circle cx={packetX} cy={cy} r="3.5" fill="#F5B33D" />
              <circle
                cx={packetX}
                cy={cy}
                r="6"
                fill="none"
                stroke="#F5B33D"
                strokeWidth="0.75"
                opacity="0.55"
              />
            </g>
          ) : null}
        </svg>

        {/* Per-step micro-graphics */}
        <div className="absolute left-5 right-5 bottom-5 md:left-6 md:right-6 md:bottom-6 h-14 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <MicroGraphic key={`mg-${stepIdx}`} stepId={steps[stepIdx]?.id ?? ""} />
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MicroGraphic({ stepId }: { stepId: string }) {
  const wrap = (children: React.ReactNode) => (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
      className="font-mono text-[10px] text-ink-500 flex items-center gap-3"
    >
      {children}
    </motion.div>
  );

  switch (stepId) {
    case "ingest":
      return wrap(
        <>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
            imap.fetch()
          </span>
          <span>→ 1 new</span>
        </>
      );
    case "parse":
      // Tiny histogram
      return wrap(
        <div className="flex items-end gap-0.5 h-8">
          {[3, 7, 5, 9, 6, 8, 4, 10, 7, 6, 8, 5, 9, 7].map((h, i) => (
            <motion.span
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.4, delay: i * 0.04, ease: [0.22, 0.61, 0.36, 1] }}
              style={{ height: `${h * 3}px`, transformOrigin: "bottom" }}
              className="w-1 bg-ink-500 rounded-sm"
            />
          ))}
        </div>
      );
    case "price":
      return <PriceTicker />;
    case "compose":
      return wrap(
        <div className="flex flex-col gap-1.5">
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: 140 }}
            transition={{ duration: 0.5 }}
            className="block h-1.5 bg-ink-300 rounded-full"
          />
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: 96 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="block h-1.5 bg-ink-300 rounded-full"
          />
        </div>
      );
    case "review":
      return wrap(
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 border border-ink-500 rounded-sm relative">
            <motion.span
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="block absolute inset-0"
            >
              <svg viewBox="0 0 12 12" className="w-3 h-3">
                <motion.path
                  d="M2.5 6.5L5 9L9.5 3.5"
                  stroke="#FF4B1F"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.15 }}
                />
              </svg>
            </motion.span>
          </span>
          approved · 3.2s
        </span>
      );
    case "send":
      return wrap(
        <span className="inline-flex items-center gap-2">
          <motion.svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            initial={{ x: -4, opacity: 0.6 }}
            animate={{ x: 4, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <path d="M1 7L13 1L9 13L7 8L1 7Z" stroke="#FF4B1F" strokeWidth="1" fill="none" />
          </motion.svg>
          smtp.send() ✓
        </span>
      );
    default:
      return null;
  }
}

function PriceTicker() {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const target = 18420;
    const start = performance.now();
    const dur = 1600;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="font-mono text-sm tabular-nums text-ink-900"
    >
      $<span className="text-signal">{val.toLocaleString("en-US")}</span>
      <span className="text-ink-300">.00</span>
    </motion.div>
  );
}
