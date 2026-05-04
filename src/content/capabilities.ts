export type Capability = {
  id: string;
  index: string;
  title: string;
  pitch: string;
  body: string;
  /** SVG path data for the line-draw glyph. viewBox 0 0 64 64. */
  glyphPaths: string[];
};

export const capabilitiesIntro = {
  eyebrow: "[ 02 — What I build ]",
  headline: "Three depths. One outcome.",
};

export const capabilities: Capability[] = [
  {
    id: "programming",
    index: "01",
    title: "Programming",
    pitch: "Production systems.",
    body: "Backend services, internal tools, integrations across whatever stack you already live in.",
    glyphPaths: [
      "M8 18 L26 18 L26 46 L8 46 Z",
      "M30 18 L48 18 L48 46 L30 46 Z",
      "M52 18 L60 18 L60 46 L52 46 Z",
      "M8 24 L60 24",
      "M14 30 L20 30",
      "M14 36 L22 36",
    ],
  },
  {
    id: "ai",
    index: "02",
    title: "AI",
    pitch: "Models that earn their keep.",
    body: "RAG, agentic workflows, fine-tunes. Built around evals, not vibes.",
    glyphPaths: [
      "M32 6 L32 14",
      "M32 50 L32 58",
      "M6 32 L14 32",
      "M50 32 L58 32",
      "M14 14 L20 20",
      "M44 44 L50 50",
      "M14 50 L20 44",
      "M44 20 L50 14",
      "M32 22 a10 10 0 0 1 10 10 a10 10 0 0 1 -10 10 a10 10 0 0 1 -10 -10 a10 10 0 0 1 10 -10 Z",
    ],
  },
  {
    id: "automation",
    index: "03",
    title: "Automation",
    pitch: "Eliminate the meeting that explains the spreadsheet.",
    body: "Workflow engines, scheduled jobs, browser automation, document pipelines.",
    glyphPaths: [
      "M10 16 L30 16 L30 28 L50 28 L50 48 L30 48",
      "M30 28 L30 48",
      "M10 16 L4 22 L10 28",
      "M50 28 L56 22 L50 16",
      "M50 16 L60 16",
    ],
  },
];
