/**
 * All of the site's copy lives here.
 *
 * Sources: résumé, public LinkedIn profile, and the two publication pages.
 * Anything marked PLACEHOLDER could not be confirmed from those — please check it.
 */

export const site = {
  name: "Jonathan John Thomas",
  firstName: "Jonathan",
  title: "Machine Learning Engineer",
  location: "Dubai, UAE",
  /** The hero heading: plain words, then the emphasised ending. */
  headline: ["I build AI products for the UAE’s largest", "property marketplaces."],
  intro:
    "Graduate Machine Learning Engineer at Bayut & dubizzle. I also research how language models can retrieve evidence and verify claims.",
  /** Three facts a visitor should see before scrolling. */
  /** Caption under the hero portrait (an illustration, not a photo). */
  markCaption: "One line, from the initials through models, Dubai and training.",
  proof: [
    { k: "AAAI & PRICAI", v: "Two papers on KG-RAG fact-checking" },
    { k: "Watt Club Medal", v: "Heriot-Watt, 2025 · First Class Honours" },
    { k: "ML Intern of the Month", v: "October 2025, then hired full-time" },
  ],
  links: {
    /** PLACEHOLDER — a public address. When set, the hero and contact offer "Email me". */
    email: "",
    /** PLACEHOLDER — a link to a CV / résumé PDF. Shown in Contact when set. */
    cv: "",
    /** PLACEHOLDER — Google Scholar profile. Shown in Contact when set. */
    scholar: "",
    linkedin: "https://www.linkedin.com/in/jonathanjohnthomas/",
    github: "https://github.com/jonathanjthomas",
  },
};

/** Contact rows, in order. Rows whose href is empty are left out. */
export const contactLinks = [
  { k: "Email", v: "Write to me", href: site.links.email ? `mailto:${site.links.email}` : "" },
  { k: "CV", v: "Download the PDF", href: site.links.cv },
  { k: "LinkedIn", v: "Connect with me", href: site.links.linkedin },
  { k: "GitHub", v: "See the code", href: site.links.github },
  { k: "Scholar", v: "Read the papers", href: site.links.scholar },
].filter((l) => l.href);

/** Page order. Each id is a <section id> and a camera station in src/three/engine.ts. */
export const sections = [
  { id: "hello", label: "Hello" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "toolbox", label: "Toolbox" },
  { id: "contact", label: "Contact" },
] as const;

/** Sections left out of the chapter list. */
export const navHidden: readonly string[] = ["hello"];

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
    period: "Jul — Sep 2024",
    place: "Trivandrum, India",
    lead: "I was an AI and Data Science Intern at UST Global, where I researched social-media scam detection and built an on-device model to catch it.",
    points: [
      "Built pipelines for text classification, prompt engineering, fine-tuning and model quantisation.",
      "Developed an LLM-powered synthetic data pipeline, cutting manual curation and improving data diversity.",
      "Fine-tuned LLMs with QLoRA and Transformer models: 98% smaller, with a 5% gain in test accuracy.",
      "Deployed to mobile with ONNX Runtime: a further 70% size reduction for about 1% accuracy, inside a React Native app.",
    ],
    skills: ["LLM fine-tuning", "QLoRA", "Synthetic data", "Quantisation", "ONNX Runtime", "Hugging Face", "React Native"],
  },
  {
    id: "hwu-lab",
    company: "Heriot-Watt University",
    role: "Lab Assistant",
    period: "Sep 2024 — 2025", // PLACEHOLDER end date
    place: "Dubai, UAE",
    lead: "I was a Lab Assistant at Heriot-Watt, supporting professors in labs for AI, databases and computer systems.",
    points: [
      "Assisted on “Artificial Intelligence and Intelligent Agents”, “Database Management Systems” and “Introduction to Computer Systems”.",
      "Guided 100+ students through SQL, database fundamentals and core AI concepts including search and reinforcement learning.",
    ],
    skills: ["Teaching", "SQL", "Search", "Reinforcement learning", "Communication"],
  },
  {
    id: "gdg",
    company: "Google Developer Group on Campus",
    role: "AI & ML Lead",
    period: "Sep 2024 — 2025", // PLACEHOLDER end date
    place: "Heriot-Watt University, Dubai",
    lead: "I was the AI & ML Lead for the Google Developer Group at Heriot-Watt, running the group’s technical AI initiatives and workshops.",
    points: [
      "Designed and delivered “Build with AI: A Hands-On Introduction to RAG”, a three-hour workshop and live-coding session for nearly 50 attendees.",
      "Ran and judged the Build with AI coding challenge that followed.",
      "Helped bring industry speakers to campus for a panel on AI and the future of software development.",
    ],
    skills: ["RAG", "LangChain", "Chroma", "Ollama", "Workshop design", "Public speaking"],
  },
  {
    id: "bd-intern",
    company: "Bayut & dubizzle",
    role: "Machine Learning Intern",
    period: "2025 — Nov 2025",
    place: "Dubai, UAE",
    lead: "I was a Machine Learning Intern at Bayut & dubizzle, in the Machine Learning team within Business Intelligence.",
    points: [
      "Worked on AI products shipped to real users, including List with AI.",
      "Recognised as Machine Learning Intern of the Month for October 2025.",
      "Converted to a full-time role at the end of the internship.",
    ],
    skills: ["Applied ML", "LLM products", "Python", "Experimentation", "Collaboration"], // PLACEHOLDER — confirm
  },
  {
    id: "bd",
    company: "Bayut & dubizzle",
    role: "Graduate Machine Learning Engineer",
    period: "Nov 2025 — Present",
    place: "Dubai, UAE",
    current: true,
    lead: "I am a Graduate Machine Learning Engineer at Bayut & dubizzle (Dubizzle Group), building and deploying AI-driven solutions for the real-estate and classifieds sectors.",
    // PLACEHOLDER — add the specifics you are able to share publicly
    points: [
      "Build and deploy AI products used across the UAE’s property and classifieds marketplaces.",
      "Take models from experiment to production with the Machine Learning team.",
    ],
    skills: ["Machine learning", "LLMs", "Model deployment", "Python", "Product thinking"], // PLACEHOLDER — confirm
  },
];

export const education = {
  university: "Heriot-Watt University",
  campus: "Dubai Campus",
  degree: "BSc (Hons) Computer Science",
  specialism: "Artificial Intelligence",
  period: "2022 — 2025 · First Class Honours",
  blurb:
    "Direct entry into Year 2 on a 50% scholarship. Dissertation on knowledge-graph retrieval-augmented generation for fake news detection, later published at AAAI and PRICAI.",
  achievements: [
    {
      title: "Watt Club Medal",
      meta: "2025",
      description:
        "Awarded on graduation for exceptional merit and distinction across all three campuses of Heriot-Watt University.",
    },
    {
      title: "Systems Consultants Ltd. Prize",
      meta: "2025",
      description: "Awarded to the best student in a degree programme in the Department of Computer Science.",
    },
    {
      title: "University Prize",
      meta: "Year 3 · 2023–24",
      description:
        "For outstanding merit in the School of Mathematical and Computer Sciences across all three campuses — received for a second consecutive year.",
    },
    {
      title: "University Prize",
      meta: "Year 2 · 2022–23",
      description:
        "For academic excellence in the School of Mathematical and Computer Sciences. Limited to one award per year of study within a discipline.",
    },
    {
      title: "Deputy Principal’s Award",
      meta: "Years 2 & 3",
      description: "Recognises academic excellence for securing Grade A in every subject, received in both 2023 and 2024.",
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

/** Oldest first. `authors` entries equal to `site.name` are highlighted. */
export const publications: Publication[] = [
  {
    title: "An Explainable KG-RAG-Based Approach to Evidence-Based Fake News Detection Using LLMs",
    authors: ["Jonathan John Thomas", "Radu-Casian Mihailescu"],
    venue: "Proceedings of the AAAI Symposium Series, 6(1), 152–154",
    date: "August 2025",
    year: 2025,
    doi: "10.1609/aaaiss.v6i1.36047",
    summary:
      "Evidence-based fake news detection usually relies on vector-based retrieval. This work instead models the document store as a knowledge graph and studies how a KG-RAG approach performs on the AVeriTeC dataset.",
  },
  {
    title: "Explainable LLM-Guided Evidence Retrieval for Claim Verification Using Knowledge Graphs",
    authors: ["Jonathan John Thomas", "Radu-Casian Mihailescu"],
    venue: "PRICAI 2025: Trends in Artificial Intelligence. Lecture Notes in Computer Science (LNAI), vol. 16454, pp. 137–152. Springer, Singapore",
    date: "2026",
    year: 2026,
    doi: "10.1007/978-981-95-7081-2_9",
    summary:
      "Evaluates an explainable, LLM-guided evidence retrieval framework over knowledge graphs and proposes an “ask first, index later” sparse retrieval step to cut cost. It reaches an AVeriTeC score of 0.57 — 0.46 above the baseline — placing it among the top-performing systems.",
  },
];

export type Project = {
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  /** Where it happened, in a few words (shown above the name). */
  context: string;
  /** Selected work: "featured" gets the tier 1 card, "selected" a tier 2 card, "more" a line under them. */
  rank: "featured" | "selected" | "more";
  /** PLACEHOLDER where empty — why it needed building. Hidden when empty. */
  problem?: string;
  approach: string;
  result: string;
  /** PLACEHOLDER — these all point at the GitHub profile; swap in each repository */
  github: string;
  /** The 3D figure drawn on the project's plate in the carousel. */
  figure: "phone" | "graph" | "grain" | "chat" | "laptop";
  /** Figure caption, read after "Fig. 2.n". */
  caption: string;
};

/** Selected work, shown as a carousel: featured first, then selected, then the rest. */
export const projects: Project[] = [
  {
    name: "KG-RAG Fact-Checker",
    context: "Dissertation · AAAI & PRICAI",
    rank: "selected",
    approach: "Evidence retrieval over knowledge graphs, with Transformer NER and a distilled Llama 3.2 1B replacing large LLMs to make graph construction cheap.",
    result: "Two peer-reviewed papers; an AVeriTeC score of 0.57, 0.46 above the baseline.",
    tagline: "Knowledge-graph retrieval for claim verification",
    description:
      "My dissertation and the basis of both papers: evidence retrieval over knowledge graphs, with Transformer NER and a distilled Llama 3.2 1B replacing large LLMs to make graph construction cheap.",
    tags: ["KG-RAG", "PyTorch", "LLMs", "BM25"],
    github: "https://github.com/jonathanjthomas",
    figure: "graph",
    caption: "A claim at the centre of its evidence graph.",
  },
  {
    name: "On-Device Scam Detection",
    context: "UST Global",
    rank: "featured",
    problem: "", // PLACEHOLDER — why scam detection had to run on the phone, not a server
    approach: "Synthetic data generation, QLoRA fine-tuning and quantisation, shipped with ONNX Runtime inside a React Native app.",
    result: "98% smaller and 5% more accurate than the model it replaced.",
    tagline: "A scam detector small enough for a phone",
    description:
      "Built at UST Global: synthetic data generation, QLoRA fine-tuning and quantisation produced a model 98% smaller and 5% more accurate, deployed with ONNX Runtime in a React Native app.",
    tags: ["QLoRA", "ONNX", "Transformers", "React Native"],
    github: "https://github.com/jonathanjthomas",
    figure: "phone",
    caption: "A phone that screens messages on the device.",
  },
  {
    name: "PestDetect",
    context: "Call for Code 2023",
    rank: "selected",
    approach: "A mobile app that identifies stored-grain pests from a photo with a fine-tuned MobileNetV3, and advises farmers through a generative-AI chatbot.",
    result: "About 90% test accuracy; first-place university team.",
    tagline: "Identify stored-grain pests from a photo",
    description:
      "A mobile app that classifies pests with a fine-tuned MobileNetV3 (about 90% test accuracy) and advises farmers through a generative-AI chatbot. First-place university team, Call for Code Global Challenge 2023.",
    tags: ["TensorFlow", "IBM Cloud", "Expo", "Computer vision"],
    github: "https://github.com/jonathanjthomas",
    figure: "grain",
    caption: "Grain, and the pest the model finds in it.",
  },
  {
    name: "EaseFlow",
    context: "Technical lead, 11-person team",
    rank: "more",
    approach: "AI content moderation, a chatbot and recommendations on a Node.js, Express and Socket.IO backend deployed to Azure.",
    result: "Delivered ahead of schedule with a top grade.",
    tagline: "A collaborative web app with AI built in",
    description:
      "Technical lead of an 11-person team: AI content moderation, a chatbot and recommendations on a Node.js, Express and Socket.IO backend deployed to Azure. Delivered ahead of schedule with a top grade.",
    tags: ["Node.js", "Socket.IO", "Azure", "Team lead"],
    github: "https://github.com/jonathanjthomas",
    figure: "chat",
    caption: "Conversations, moderated as they happen.",
  },
  {
    name: "Local RAG Chat",
    context: "Build with AI workshop",
    rank: "more",
    approach: "Bare-metal retrieval-augmented generation, then Hypothetical Document Embeddings and an interactive UI, all running locally.",
    result: "Built live in front of nearly 50 attendees.",
    tagline: "A fully local RAG app, built live",
    description:
      "The application from my Build with AI workshop: bare-metal retrieval-augmented generation, then Hypothetical Document Embeddings and an interactive UI — all running locally.",
    tags: ["LangChain", "Chroma", "Ollama", "Streamlit"],
    github: "https://github.com/jonathanjthomas",
    figure: "laptop",
    caption: "Documents in, answers out; nothing leaves the laptop.",
  },
];

export const toolbox = [
  { group: "Languages", note: "what I think in", items: ["Python", "SQL", "JavaScript", "Java", "R", "C"] },
  {
    group: "ML & deep learning",
    note: "what I model with",
    items: ["PyTorch", "TensorFlow", "scikit-learn", "Hugging Face Transformers", "Pandas", "NumPy"],
  },
  {
    group: "LLMs & retrieval",
    note: "what I orchestrate",
    items: ["RAG", "Knowledge graphs", "LangChain", "ChromaDB", "QLoRA fine-tuning", "Prompt engineering"],
  },
  {
    group: "Shipping",
    note: "what keeps it running",
    items: ["ONNX Runtime", "Microsoft Azure", "IBM Cloud", "Git", "Streamlit", "React / Next.js", "Express.js"],
  },
  {
    group: "Certified",
    note: "the paperwork",
    items: ["Azure AI Fundamentals (AI-900)", "Azure Data Fundamentals (DP-900)", "IBM Artificial Intelligence V2", "IBM Data Science Fundamentals"],
  },
];

/** Talks, panels and workshops, newest first. */
export const speaking = [
  {
    title: "From Degree to Desk: Early Career Lessons from Recent Graduates",
    date: "Oct 2026",
    kind: "Panellist",
    excerpt:
      "Guest speaker for the BCS Student Chapter, HW Tech Club and AWS Student Builder Group at Heriot-Watt Dubai, on moving from university into machine learning.",
    href: "https://www.linkedin.com/in/jonathanjohnthomas/",
  },
  {
    title: "Build with AI: A Hands-On Introduction to Retrieval-Augmented Generation",
    date: "Feb 2025",
    kind: "Workshop host",
    excerpt:
      "A three-hour session for nearly 50 attendees: the limits of LLMs, vector similarity and the full RAG pipeline, then live-coding a local chat app.",
    href: "https://www.linkedin.com/in/jonathanjohnthomas/",
  },
  {
    title: "The Role of AI in Navigating the Future of Software Development",
    date: "Feb 2025",
    kind: "Organising team",
    excerpt:
      "An industry panel at Heriot-Watt Dubai with speakers from Google, Oracle, dubizzle and ACX, run by the Google Developer Group on Campus.",
    href: "https://www.linkedin.com/in/jonathanjohnthomas/",
  },
];
