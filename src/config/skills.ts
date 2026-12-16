export type SkillTier = "Core" | "Comfortable" | "Learning";

export type SkillItem = {
  name: string;
  tier?: SkillTier;
  core?: boolean;
};

export type SkillGroup = {
  id: string;
  category: string;
  index: string;
  items: SkillItem[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    index: "01",
    category: "Frontend",
    items: [
      { name: "React", tier: "Core", core: true },
      { name: "TypeScript", tier: "Core", core: true },
      { name: "Vite", tier: "Comfortable" },
      { name: "Tailwind CSS", tier: "Core", core: true },
      { name: "HTML/CSS/JS", tier: "Core" },
      { name: "GSAP", tier: "Core", core: true },
      { name: "Framer Motion", tier: "Comfortable" },
    ],
  },
  {
    id: "backend",
    index: "02",
    category: "Backend & Data",
    items: [
      { name: "Python", tier: "Core", core: true },
      { name: "FastAPI", tier: "Comfortable" },
      { name: "REST APIs", tier: "Comfortable" },
    ],
  },
  {
    id: "ai",
    index: "03",
    category: "AI & Machine Learning",
    items: [
      { name: "RAG", tier: "Core", core: true },
      { name: "Sentiment analysis", tier: "Comfortable" },
      { name: "Prompt engineering", tier: "Core", core: true },
      { name: "Ollama (local LLMs)", tier: "Learning" },
    ],
  },
  {
    id: "embedded",
    index: "04",
    category: "Embedded / IoT",
    items: [
      { name: "ESP32-S3", tier: "Core", core: true },
      { name: "ESP32-P4", tier: "Comfortable" },
      { name: "Sensors & servos", tier: "Comfortable" },
    ],
  },
  {
    id: "workflow",
    index: "05",
    category: "Workflow & Cloud",
    items: [
      { name: "Google Antigravity", tier: "Core", core: true },
      { name: "Git & GitHub", tier: "Comfortable" },
      { name: "Cloudflare Pages", tier: "Comfortable" },
      { name: "Excel", tier: "Comfortable" },
    ],
  },
  {
    id: "languages",
    index: "06",
    category: "Spoken Languages",
    items: [
      { name: "English", tier: "Comfortable" },
      { name: "Hindi", tier: "Core" },
      { name: "Japanese", tier: "Learning" },
      { name: "Spanish", tier: "Learning" },
    ],
  },
];

export interface ConstellationNode {
  id: string;
  name: string;
  x: number; // 0 to 100 percentage
  y: number; // 0 to 100 percentage
  core: boolean;
  connections: string[];
}

export const constellationNodes: ConstellationNode[] = [
  { id: "react", name: "React", x: 48, y: 44, core: true, connections: ["typescript", "tailwind", "gsap", "vite", "python"] },
  { id: "typescript", name: "TypeScript", x: 26, y: 32, core: true, connections: ["react", "vite", "fastapi"] },
  { id: "tailwind", name: "Tailwind CSS", x: 74, y: 32, core: true, connections: ["react", "html"] },
  { id: "gsap", name: "GSAP", x: 68, y: 64, core: true, connections: ["react", "framer"] },
  { id: "vite", name: "Vite", x: 38, y: 18, core: false, connections: ["react", "typescript"] },
  { id: "html", name: "HTML/CSS/JS", x: 86, y: 22, core: false, connections: ["tailwind"] },
  { id: "framer", name: "Framer Motion", x: 80, y: 78, core: false, connections: ["gsap"] },
  { id: "python", name: "Python", x: 32, y: 62, core: true, connections: ["react", "fastapi", "rag", "ollama"] },
  { id: "fastapi", name: "FastAPI", x: 16, y: 50, core: false, connections: ["python", "typescript"] },
  { id: "rag", name: "RAG", x: 42, y: 80, core: true, connections: ["python", "prompt"] },
  { id: "prompt", name: "Prompt Eng.", x: 20, y: 78, core: true, connections: ["rag", "ollama"] },
  { id: "ollama", name: "Ollama", x: 12, y: 92, core: false, connections: ["prompt", "esp32"] },
  { id: "esp32", name: "ESP32-S3", x: 54, y: 92, core: true, connections: ["python", "ollama"] },
];
