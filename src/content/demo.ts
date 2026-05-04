export const demoIntro = {
  eyebrow: "[ 01 — See it run ]",
  headline: "An automation, in real time.",
  caption:
    "Quill Engine — a procurement automation. Watches inboxes, parses RFQs, prices, sends. Loops every 12 seconds.",
};

/** Each step in the visible demo loop. Total = ~12s. */
export type DemoStep = {
  id: string;
  /** Caption shown next to the live diagram while the step is active. */
  label: string;
  /** Short technical aside (mono caption underneath). */
  detail: string;
  /** Duration in ms. */
  ms: number;
};

export const demoSteps: DemoStep[] = [
  { id: "ingest", label: "Email arrives", detail: "imap · attachment.pdf · 1.4MB", ms: 1500 },
  { id: "parse", label: "Parse RFQ", detail: "ocr · 14 line-items · 3 alternates", ms: 2400 },
  { id: "price", label: "Price out", detail: "vendor api · margin policy · live fx", ms: 2200 },
  { id: "compose", label: "Draft response", detail: "llm · template · attachment", ms: 1800 },
  { id: "review", label: "Human review", detail: "1 click · 4s median", ms: 1500 },
  { id: "send", label: "Send & log", detail: "smtp · audit row · webhook", ms: 1600 },
];
