/**
 * All of the site's copy lives here. Anything marked PLACEHOLDER is invented
 * filler — replace it with the real thing.
 */

export const site = {
  name: "Jonathan J. Thomas",
  firstName: "Jonathan",
  title: "ML Engineer",
  location: "Dubai, UAE",
  // PLACEHOLDER — one-line intro under the hero heading
  intro:
    "I build machine-learning systems that help millions of people find a home, a car, or their next great deal — and I write about what I learn along the way.",
  links: {
    // PLACEHOLDER links
    email: "hello@example.com",
    linkedin: "#",
    github: "https://github.com/jonathanjthomas",
    blog: "#",
  },
};

/** Tweak these to make the 3D avatar look more like you. */
export const avatar = {
  skin: 0xd8a47c,
  skinShade: 0xc48d66,
  hair: 0x1d1613,
  eyes: 0x3a2416,
  shirtLight: 0xc2552d,
  shirtDark: 0x2a3fa8,
};

export const sections = [
  { id: "hello", label: "Hello" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "publications", label: "Publications" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

export type Role = {
  id: string;
  company: string;
  role: string;
  period: string;
  place: string;
  current?: boolean;
  lead: string;
  points: string[];
  skills: string[];
};

/** Oldest first — the pathway is drawn in this order. */
export const roles: Role[] = [
  {
    id: "ust",
    company: "UST Global",
    role: "AI & Data Science Intern",
    period: "Summer 2024", // PLACEHOLDER
    place: "Trivandrum, India", // PLACEHOLDER
    lead: "I was an AI and Data Science Intern at UST Global, where I got my first taste of shipping models outside a notebook.",
    // PLACEHOLDER
    points: [
      "Prototyped agentic workflows that chained LLM tools to automate internal analytics requests.",
      "Built evaluation harnesses to compare retrieval strategies on real enterprise documents.",
      "Presented findings to the data science practice and handed over a production-ready pipeline.",
    ],
    skills: ["Agentic AI", "LLM Evaluation", "RAG", "Python", "Data Pipelines"],
  },
  {
    id: "bayut-dubizzle",
    company: "Bayut & dubizzle",
    role: "ML Engineer",
    period: "2025 — Present", // PLACEHOLDER
    place: "Dubai, UAE",
    current: true,
    lead: "I am an ML Engineer at Bayut and dubizzle, building the models behind the region's largest property and classifieds marketplaces.",
    // PLACEHOLDER
    points: [
      "Design and deploy ranking and recommendation models that serve millions of listings.",
      "Ship agentic, LLM-powered features from experiment to production with robust evaluation.",
      "Own the full lifecycle: data, training, serving, monitoring, and iteration.",
    ],
    skills: [
      "Agentic AI",
      "Recommender Systems",
      "Search Ranking",
      "PyTorch",
      "MLOps",
      "LLM Serving",
    ],
  },
];

export const education = {
  university: "Heriot-Watt University",
  campus: "Dubai Campus",
  degree: "BSc (Hons) Computer Science",
  specialism: "Artificial Intelligence",
  period: "2021 — 2025", // PLACEHOLDER
  // PLACEHOLDER
  blurb:
    "Four years of algorithms, statistics and far too much coffee — with a focus on machine learning, intelligent agents and data science.",
  achievements: [
    {
      title: "University Prize",
      meta: "Year 2", // PLACEHOLDER
      // PLACEHOLDER
      description:
        "Awarded by the University to the student with the best overall academic performance in their programme for the year.",
    },
    {
      title: "University Prize",
      meta: "Year 3", // PLACEHOLDER
      // PLACEHOLDER
      description:
        "Awarded for a second consecutive year for the highest overall academic performance in the programme.",
    },
    {
      title: "Systems Consultants Ltd. Prize",
      meta: "Final Year", // PLACEHOLDER
      // PLACEHOLDER
      description:
        "An industry-sponsored prize presented for outstanding achievement in Computer Science, recognising the best final-year performance.",
    },
  ],
};

export type Publication = {
  title: string;
  authors: string[];
  venue: string;
  date: string;
  year: number;
  doi: string;
  summary: string;
};

/** PLACEHOLDER — oldest first. `authors` entries equal to `site.name` are highlighted. */
export const publications: Publication[] = [
  {
    title:
      "Evaluating Retrieval-Augmented Agents on Long-Horizon Enterprise Tasks",
    authors: ["Jonathan J. Thomas", "A. Researcher", "B. Supervisor"],
    venue: "Proceedings of the International Conference on Placeholder Intelligence",
    date: "March 2024",
    year: 2024,
    doi: "10.0000/placeholder.2024.001",
    summary:
      "We introduce a benchmark of multi-step enterprise tasks and show that retrieval quality, not model size, dominates agent success beyond ten tool calls.",
  },
  {
    title:
      "Learning to Rank Listings with Sparse Feedback in Two-Sided Marketplaces",
    authors: ["Jonathan J. Thomas", "C. Colleague"],
    venue: "Workshop on Recommender Systems in Practice",
    date: "November 2024",
    year: 2024,
    doi: "10.0000/placeholder.2024.014",
    summary:
      "A counterfactual training recipe that corrects for position bias in listing search, improving lead conversion in offline replay and online tests.",
  },
  {
    title:
      "Small Models, Long Memories: Efficient Context Compression for Agentic Systems",
    authors: ["A. Researcher", "Jonathan J. Thomas", "B. Supervisor"],
    venue: "Journal of Placeholder Machine Learning Research, 12(3)",
    date: "June 2025",
    year: 2025,
    doi: "10.0000/placeholder.2025.007",
    summary:
      "We compress agent trajectories into structured memories, cutting token usage by an order of magnitude while preserving task accuracy.",
  },
];

export type Project = {
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  github: string;
};

/** PLACEHOLDER — each project becomes a world in the 3D universe (max 6 shapes, then they repeat). */
export const projects: Project[] = [
  {
    name: "Orbit",
    tagline: "An agent framework that plans before it acts",
    description:
      "A lightweight library for building tool-using LLM agents with explicit planning, memory, and replayable traces for debugging.",
    tags: ["Python", "LLMs", "Agents"],
    github: "#",
  },
  {
    name: "Souk Search",
    tagline: "Semantic search for classifieds",
    description:
      "Hybrid dense-sparse retrieval over a million listings, with a learned re-ranker and a tiny, fast serving layer.",
    tags: ["PyTorch", "FAISS", "FastAPI"],
    github: "#",
  },
  {
    name: "Paperboat",
    tagline: "Read research papers with a co-pilot",
    description:
      "Upload a PDF and get a navigable map of its claims, figures and citations — plus answers grounded in the text.",
    tags: ["RAG", "Next.js", "TypeScript"],
    github: "#",
  },
  {
    name: "Dune Vision",
    tagline: "Property photos, understood",
    description:
      "A vision model that tags rooms, amenities and quality issues in listing photos to improve search and moderation.",
    tags: ["Computer Vision", "ViT", "ONNX"],
    github: "#",
  },
  {
    name: "Gradient Garden",
    tagline: "Watch optimisers find their way",
    description:
      "An interactive playground that visualises how different optimisers travel across loss landscapes in real time.",
    tags: ["WebGL", "Three.js", "Maths"],
    github: "#",
  },
  {
    name: "Falcon RL",
    tagline: "Reinforcement learning, from scratch",
    description:
      "Clean, single-file implementations of classic and modern RL algorithms with reproducible benchmarks.",
    tags: ["RL", "JAX", "Research"],
    github: "#",
  },
];
