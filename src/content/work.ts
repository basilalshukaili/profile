export type WorkItem = {
  id: string;
  index: string;
  codename: string;
  oneLiner: string;
  outcome: string;
  metric: { value: string; label: string };
  stack: string[];
  tags: string[];
  /** Deterministic seed for the per-card sparkline */
  seed: number;
};

export const workIntro = {
  eyebrow: "[ 03 — Selected work ]",
  headline: "Six systems, one shape of value.",
  caption:
    "All work shown is anonymised; metrics are illustrative of the kind of value the engagements produced.",
};

export const work: WorkItem[] = [
  {
    id: "nephele",
    index: "01",
    codename: "Project Nephele",
    oneLiner: "Predictive autoscaler for a research-grid scheduler.",
    outcome:
      "Replaced a static scheduler with a forecast-aware autoscaler that learns the cluster's daily personality.",
    metric: { value: "+38%", label: "cluster utilization" },
    stack: ["Go", "eBPF", "Prometheus", "Kubernetes"],
    tags: ["SYSTEMS", "INFRASTRUCTURE", "SCHEDULING"],
    seed: 17,
  },
  {
    id: "argos",
    index: "02",
    codename: "Argos / Spectral",
    oneLiner: "Defect-detection pipeline for a PCB assembly line.",
    outcome:
      "Real-time edge inference at 60 FPS on the line's existing cameras. Pulled false-negatives down by an order of magnitude.",
    metric: { value: "0.3%", label: "false-negative rate" },
    stack: ["ONNX", "Rust", "TensorRT", "Custom CNN"],
    tags: ["COMPUTER VISION", "MANUFACTURING"],
    seed: 42,
  },
  {
    id: "lex",
    index: "03",
    codename: "Lex.",
    oneLiner: "Document-intake AI for a maritime legal practice.",
    outcome:
      "Reads bills of lading, charter parties, classification surveys; flags clauses against precedent. Lawyers review, don't read.",
    metric: { value: "6h → 22m", label: "per-case review time" },
    stack: ["Claude", "Hybrid retrieval", "OCR", "Postgres"],
    tags: ["NLP", "LEGAL", "RAG"],
    seed: 73,
  },
  {
    id: "tideline",
    index: "04",
    codename: "Tideline",
    oneLiner: "Tide-and-load forecasting for a port operator's berth schedule.",
    outcome:
      "Hybrid ARIMA + transformer model that integrates vessel ETAs and tide tables. Operations now plan a day out, not an hour.",
    metric: { value: "−31%", label: "demurrage claims" },
    stack: ["PyTorch", "DuckDB", "FastAPI"],
    tags: ["TIME SERIES", "LOGISTICS"],
    seed: 91,
  },
  {
    id: "helix",
    index: "05",
    codename: "Helix Notes",
    oneLiner: "Lab-notebook automation for a synthetic biology startup.",
    outcome:
      "Voice → structured assay log → LIMS sync. Researchers stop writing about experiments, write more experiments.",
    metric: { value: "3.4 h", label: "reclaimed per researcher / week" },
    stack: ["Whisper-large", "Pydantic", "Notion API"],
    tags: ["SCIENCE", "SPEECH", "LIMS"],
    seed: 128,
  },
  {
    id: "quill",
    index: "06",
    codename: "Quill Engine",
    oneLiner: "Procurement automation for a regional contractor.",
    outcome:
      "Watches inboxes, parses RFQs, generates priced responses, gets one human review, sends. Single human in the loop, not five.",
    metric: { value: "2 days → 11 min", label: "quote turnaround" },
    stack: ["TypeScript", "Playwright", "Claude", "Postgres"],
    tags: ["AUTOMATION", "B2B", "OPS"],
    seed: 256,
  },
];
