export const stackIntro = {
  eyebrow: "[ 05 — Tools ]",
  headline: "Whatever the system needs.",
  caption: "No fixed stack. Whatever survives the diagnostic.",
};

export type StackCategory = {
  id: string;
  label: string;
  chips: string[];
};

export const stackCategories: StackCategory[] = [
  {
    id: "languages",
    label: "Languages",
    chips: ["TypeScript", "Python", "Go", "Rust", "SQL", "GLSL", "Bash", "Lua"],
  },
  {
    id: "ai",
    label: "AI",
    chips: [
      "PyTorch",
      "OpenAI",
      "Anthropic",
      "Hugging Face",
      "LangChain",
      "LlamaIndex",
      "Triton",
      "ONNX",
      "vLLM",
    ],
  },
  {
    id: "backend",
    label: "Backend",
    chips: ["Node", "FastAPI", "Postgres", "Redis", "Kafka", "Temporal", "gRPC", "S3"],
  },
  {
    id: "cloud",
    label: "Cloud",
    chips: ["AWS", "GCP", "Cloudflare", "Fly", "Supabase", "Vercel", "Hetzner"],
  },
  {
    id: "frontend",
    label: "Frontend",
    chips: ["React", "Three.js", "WebGL", "D3", "Tailwind", "Framer Motion", "GSAP"],
  },
  {
    id: "automation",
    label: "Automation",
    chips: ["Playwright", "Puppeteer", "n8n", "Zapier", "Cron", "Custom engines"],
  },
];
