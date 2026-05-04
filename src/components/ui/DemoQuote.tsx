import { motion, AnimatePresence } from "framer-motion";

type Props = {
  stepIdx: number;
  cycle: number;
  reduced: boolean;
};

/**
 * Quote PDF that assembles itself field by field, synced to the pipeline step.
 * `cycle` is incremented every time the loop wraps, used to fade the card on
 * restart so AnimatePresence can replay the assembly.
 */

const ITEMS = [
  "Spec sheet rev 2.4",
  "M8 fasteners — 04mm",
  "Steel bracket Q-12",
  "Polymer gasket A2",
  "Adapter kit B-Series",
  "Cable harness 2m",
  "Bracket reinforcement",
  "Pin locator (qty 4)",
  "Sleeve, CNC anodized",
  "Cap, sealed Ø22",
  "Clip set, EU-spec",
  "Heatsink module",
  "Thermal paste, 4g",
  "Wash & finish",
];

export default function DemoQuote({ stepIdx, cycle, reduced }: Props) {
  // Field gating
  const showHeader = reduced || stepIdx >= 0;
  const showTo = reduced || stepIdx >= 0;
  const showDate = reduced || stepIdx >= 1;
  const showItems = reduced || stepIdx >= 1;
  const showSubtotal = reduced || stepIdx >= 2;
  const showTotal = reduced || stepIdx >= 3;
  const showSig = reduced || stepIdx >= 4;
  const showStamp = reduced || stepIdx >= 5;

  return (
    <div className="relative h-full">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300 mb-3">
        ── output / quote.pdf
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={`quote-${cycle}`}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          className="relative bg-cream rounded-lg p-5 md:p-6 shadow-[0_20px_60px_-30px_rgba(10,10,11,0.25)] border border-ink-100/60 overflow-hidden grain"
        >
          {/* Header */}
          <Field show={showHeader} reduced={reduced}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M8 1L9.5 6L15 8L9.5 10L8 15L6.5 10L1 8L6.5 6L8 1Z"
                    fill="#0A0A0B"
                  />
                </svg>
                <span className="font-display text-base text-ink-900">Quill</span>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-300">
                  RFQ-2026-04812
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div className="font-display text-display-md text-ink-900 tracking-tightest leading-none">
                QUOTATION
              </div>
            </div>
            <FieldRule />
          </Field>

          {/* To */}
          <Field show={showTo} reduced={reduced} delay={0.05}>
            <Row k="To" v="Acme Procurement" />
          </Field>

          {/* Date */}
          <Field show={showDate} reduced={reduced} delay={0.1}>
            <Row k="Date" v="2026-05-04" />
          </Field>

          {/* Items */}
          <Field show={showItems} reduced={reduced} delay={0.15}>
            <div className="mt-3">
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-300 mb-2">
                Items · 14
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                {ITEMS.map((label, i) => (
                  <motion.li
                    key={`${cycle}-${i}`}
                    initial={reduced ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 0.55, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: reduced ? 0 : 0.18 + i * 0.025,
                      ease: [0.22, 0.61, 0.36, 1],
                    }}
                    className="text-[10px] text-ink-500 truncate font-mono"
                  >
                    · {label}
                  </motion.li>
                ))}
              </ul>
            </div>
          </Field>

          {/* Subtotal */}
          <Field show={showSubtotal} reduced={reduced} delay={0.05}>
            <Row k="Subtotal" v="$18,420.00" mono />
          </Field>

          {/* Total */}
          <Field show={showTotal} reduced={reduced} delay={0.1}>
            <div className="flex items-baseline justify-between mt-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                Total
              </span>
              <span className="font-display text-2xl md:text-3xl text-signal tracking-tightest tabular-nums">
                $20,261.00
              </span>
            </div>
            <FieldRule />
          </Field>

          {/* Signature */}
          <Field show={showSig} reduced={reduced} delay={0.05}>
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-300">
                Authorized
              </span>
              <span className="block h-px flex-1 bg-ink-300" />
              <span className="font-display italic text-ink-900 text-sm">B. Alshukaili</span>
            </div>
          </Field>

          {/* Sent stamp */}
          <AnimatePresence>
            {showStamp ? (
              <motion.div
                key="stamp"
                initial={reduced ? false : { rotate: 16, opacity: 0, scale: 1.2 }}
                animate={{ rotate: -8, opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
                className="absolute right-5 bottom-5 md:right-6 md:bottom-6 pointer-events-none"
              >
                <div className="border-2 border-signal text-signal font-display tracking-[0.18em] text-sm md:text-base px-3 py-1 rounded-sm">
                  SENT
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Field({
  children,
  show,
  reduced,
  delay = 0,
}: {
  children: React.ReactNode;
  show: boolean;
  reduced: boolean;
  delay?: number;
}) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay, ease: [0.22, 0.61, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Row({ k, v, mono = false }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 mt-2.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300">{k}</span>
      <span
        className={[
          "text-ink-900 text-sm",
          mono ? "font-mono tabular-nums" : "",
        ].join(" ")}
      >
        {v}
      </span>
    </div>
  );
}

function FieldRule() {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="h-px bg-ink-100 my-3 origin-left"
    />
  );
}
