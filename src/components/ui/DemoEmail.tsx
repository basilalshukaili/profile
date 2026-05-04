import { motion, AnimatePresence } from "framer-motion";

type Props = {
  stepIdx: number;
  reduced: boolean;
};

const senderName = "Acme Procurement";
const senderAddr = "ops@acme.example";
const subject = "RFQ — 14 line items, urgent";
const time = "9:41";

export default function DemoEmail({ stepIdx, reduced }: Props) {
  // Stage gating: ingest = 0; remaining steps settle the card (read state).
  const isIngest = stepIdx === 0;
  const settled = stepIdx >= 1;

  return (
    <div className="relative h-full">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-300 mb-3">
        ── inbox / unread
      </div>
      <AnimatePresence mode="wait">
        <motion.article
          key={reduced ? "static" : "card"}
          initial={reduced ? false : { y: 36, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
            filter: settled ? "saturate(0.85)" : "saturate(1)",
          }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
          className="relative bg-cream rounded-lg p-5 md:p-6 shadow-[0_20px_60px_-30px_rgba(10,10,11,0.25)] border border-ink-100/60 overflow-hidden"
        >
          {/* Header row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="block w-8 h-8 rounded-full bg-ink-900 text-bone flex items-center justify-center font-display text-sm shrink-0"
              >
                A
              </span>
              <div className="min-w-0">
                <div className="text-ink-900 text-sm font-medium truncate">
                  {senderName}
                </div>
                <div className="font-mono text-[10px] text-ink-300 truncate">
                  &lt;{senderAddr}&gt;
                </div>
              </div>
            </div>
            <span className="font-mono text-[10px] text-ink-300 shrink-0">{time}</span>
          </div>

          {/* Subject */}
          <h4 className="text-ink-900 text-base md:text-lg font-medium mt-5 leading-snug">
            {subject}
          </h4>

          {/* Body — placeholder lines */}
          <div className="mt-5 space-y-2.5">
            <div className="h-2 rounded-full bg-ink-100" style={{ width: "92%" }} />
            <div className="h-2 rounded-full bg-ink-100" style={{ width: "78%" }} />
            <div className="h-2 rounded-full bg-ink-100" style={{ width: "85%" }} />
            <div className="h-2 rounded-full bg-ink-100" style={{ width: "44%" }} />
          </div>

          {/* Attachment chip */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduced ? 0 : 0.45, duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
            className="mt-6"
          >
            <motion.span
              animate={
                isIngest && !reduced
                  ? { boxShadow: ["0 0 0 0 rgba(255,75,31,0.0)", "0 0 0 6px rgba(255,75,31,0.18)", "0 0 0 0 rgba(255,75,31,0.0)"] }
                  : { boxShadow: "0 0 0 0 rgba(255,75,31,0.0)" }
              }
              transition={{ duration: 1.2, ease: "easeOut", repeat: isIngest && !reduced ? 1 : 0 }}
              className={[
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-mono",
                isIngest
                  ? "border-signal/60 text-ink-900 bg-bone"
                  : "border-ink-100 text-ink-500 bg-bone",
              ].join(" ")}
            >
              <svg width="10" height="12" viewBox="0 0 10 12" fill="none" aria-hidden="true">
                <path d="M7 1H1V11H9V3L7 1Z" stroke="currentColor" strokeWidth="1" />
                <path d="M7 1V3H9" stroke="currentColor" strokeWidth="1" />
              </svg>
              attachment.pdf · 1.4MB
            </motion.span>
          </motion.div>

          {/* "New" tag pulses at ingest */}
          <AnimatePresence>
            {isIngest && !reduced ? (
              <motion.span
                key="new-tag"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute top-5 right-5 font-mono text-[9px] uppercase tracking-[0.2em] text-signal"
              >
                new
              </motion.span>
            ) : null}
          </AnimatePresence>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
