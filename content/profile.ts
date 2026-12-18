/**
 * Single source of truth for everything the site says about Mayank.
 *
 * Every field here is traceable to public/Mayank_Resume.pdf. Do not add claims
 * that are not in the resume, a real GitHub repo, or a credential with a
 * working verification URL — the previous version of this site listed a
 * university, projects and awards that could not be verified, which is the
 * exact failure mode this file prevents.
 */

export const profile = {
  name: 'Mayank Kumar Pokhriyal',
  shortName: 'Mayank Pokhriyal',
  role: 'AI Engineer',
  tagline: 'Agentic AI · RAG · LLM Systems',
  location: 'Jersey City, NJ',
  email: 'mayankpokhriyal96@gmail.com',
  phone: '(201) 492-7298',
  resumePath: '/Mayank_Resume.pdf',
  photoPath: '/profile.jpeg',
  /** Background removed by scripts/cutout-portrait.py — used on the hero. */
  cutoutPath: '/profile-cutout.png',

  /** Lead paragraph, condensed from the resume summary. */
  summary:
    'AI Engineer and Data Scientist with 5+ years of professional experience at IBM and Kyndryl, and a current M.S. student in Artificial Intelligence graduating December 2026. I specialise in agentic AI systems, retrieval-augmented generation, LLM-powered APIs, and end-to-end AI product development.',

  /** Secondary paragraph — the engineering substance behind the summary. */
  detail:
    'Right now I build MCP infrastructure connecting AI agents to enterprise systems at Dispatch Energy — auth, security and the delivery pipeline around it. Before that, healthcare-adjacent predictive modelling, multimodal deep learning and cloud-deployed ML at IBM and Kyndryl. I care about systems that survive contact with real traffic, not notebooks that only run once.',

  stats: [
    { value: '5+', label: 'Years in production ML', hint: 'IBM → Kyndryl, 2019–2025' },
    { value: '34', label: 'Verified certifications', hint: 'Anthropic, IBM, Kyndryl, Interskill' },
    { value: '94%', label: 'WESAD test accuracy', hint: 'CNN–BiGRU–Attention, multimodal' },
    { value: 'Dec 2026', label: 'M.S. AI graduation', hint: 'Yeshiva University, Katz School' },
  ],
} as const

export type Role = {
  company: string
  /** Secondary line — school, division or parent organisation. */
  qualifier?: string
  title: string
  /** Omitted when not publicly stated. */
  location?: string
  start: string
  end: string
  /** Rendered as the canyon-wall marker label in the 3D journey. */
  marker: string
  /** Public link for the work, when one exists. */
  href?: string
  bullets: string[]
}

export const experience: Role[] = [
  {
    company: 'Dispatch Energy',
    title: 'Full-Stack AI Engineer (Internship)',
    start: 'Jun 2026',
    end: 'Present',
    marker: 'DISPATCH',
    bullets: [
      'Designed and built the authentication and security architecture for an enterprise MCP (Model Context Protocol) gateway that connects Claude and other AI clients to Quickbase — OAuth 2.0 authorization flows, Microsoft Entra ID token validation, per-user token storage backed by Azure Key Vault, and JWT-based MCP session auth with self-service onboarding.',
      'Found and fixed real security holes in that gateway before it reached production: a Key Vault secret-name collision that could leak one user’s tokens to another, and an over-broad tool surface that exposed schema, admin and delete operations to any connected model. Added structured audit events so every tool call is now accountable.',
      'Built an MCP-based RPA system driving BESS (battery energy storage) interconnection studies on PowerVAL — Playwright workflow discovery, guarded submission flows with validation, release-policy tool gating, and a supervised Windows worker runtime on Azure.',
      'Engineered a cycle-aware battery degradation and revenue-modelling engine for the solar-plus-storage pricing platform, and split the product into dedicated asset-revenue and customer-savings experiences. Fixed utility billing proration bugs that were skewing savings figures.',
      'Shipped the delivery pipeline behind it all: GitHub Actions → Azure Container Registry → Azure Container Apps, with canary traffic-splitting and smoke-test gating on staging before any production promotion.',
    ],
  },
  {
    company: 'Katz School of Science & Health',
    qualifier: 'Yeshiva University',
    title: 'Research Assistant',
    location: 'Manhattan, NY',
    start: 'Feb 2026',
    end: 'Jun 2026',
    marker: 'RESEARCH',
    href: 'https://anidaso.ai/',
    bullets: [
      'Designed the two-agent architecture behind Anida, a clinical-trial matching agent that reasons across 40,000+ trials — splitting a single voice assistant into a ConversationOrchestrator and a BackendSpecialist, shipped behind a feature flag so single-agent mode kept working throughout.',
      'Built the patient contact and consent flow, and added trial-information guardrails to the agent prompts so the system cannot assert anything about a trial that is not in the retrieved record — the safety constraint that matters most in a healthcare setting.',
      'Replaced the realtime voice stack with a Whisper speech-to-text and REST text-to-speech pipeline over Twilio phone streams, adding voice-activity detection, session management and SMS handoff, plus a browser voice widget.',
      'Extended clinical trial search to accept NCT identifiers, added prompt-size validation, and wrote the developer guide along with unit tests covering agent handoff and session lifecycle.',
    ],
  },
  {
    company: 'Kyndryl',
    title: 'AI/ML Engineer',
    location: 'Bangalore, India',
    start: 'Sep 2021',
    end: 'Jan 2025',
    marker: 'KYNDRYL',
    bullets: [
      'Designed, trained and deployed large-scale fraud detection and credit-risk prediction systems using TensorFlow and XGBoost for high-volume financial transaction data.',
      'Built and maintained production-grade RESTful ML inference services in Python and FastAPI, with modular architecture and authentication.',
      'Automated data ingestion and transformation pipelines processing millions of records per day, significantly reducing operational latency.',
      'Worked with cloud, DevOps and data engineering teams to containerize and deploy ML systems using Docker and CI/CD pipelines.',
      'Delivered explainable AI outputs and monitoring dashboards for business-critical risk systems.',
    ],
  },
  {
    company: 'IBM',
    title: 'Data Engineer',
    location: 'Bangalore, India',
    start: 'Aug 2019',
    end: 'Sep 2021',
    marker: 'IBM',
    bullets: [
      'Developed and optimized large-scale ETL pipelines for enterprise financial datasets using Python, SQL and workflow schedulers.',
      'Built analytical reporting dashboards giving insight into multi-million-dollar operational and compliance systems.',
      'Partnered with ML teams to productionize predictive models into business data platforms.',
    ],
  },
]

export type Education = {
  school: string
  qualifier?: string
  degree: string
  location: string
  start: string
  end: string
  gpa: string
  marker: string
}

export const education: Education[] = [
  {
    school: 'Yeshiva University',
    qualifier: 'Katz School of Science & Health',
    degree: 'M.S. Applied Artificial Intelligence',
    location: 'Manhattan, NY',
    start: 'Jan 2025',
    end: 'Dec 2026',
    gpa: '3.7 / 4.0',
    marker: 'M.S. AI',
  },
  {
    school: 'BITS Pilani',
    qualifier: 'Birla Institute of Technology and Science',
    degree: 'M.Tech Data Science & Engineering',
    location: 'India',
    start: 'Sep 2020',
    end: 'Sep 2022',
    gpa: '7.5 / 10.0',
    marker: 'M.TECH',
  },
  {
    school: 'Dr. A.P.J. Abdul Kalam Technical University',
    degree: 'B.Tech Computer Science and Engineering',
    location: 'India',
    start: 'Aug 2015',
    end: 'Aug 2019',
    gpa: '7.2 / 10.0',
    marker: 'B.TECH',
  },
]

export type SkillGroup = { label: string; items: string[] }

export const skills: SkillGroup[] = [
  {
    label: 'AI & LLMs',
    items: [
      'Agentic AI',
      'LangChain',
      'Ollama',
      'OpenAI API',
      'RAG',
      'Prompt Engineering',
      'Embeddings',
      'Vector Databases',
    ],
  },
  {
    label: 'Machine & Deep Learning',
    items: ['PyTorch', 'TensorFlow', 'CNNs', 'RNNs', 'Attention', 'Transformers', 'Multimodal Learning'],
  },
  {
    label: 'Backend',
    items: ['Python', 'FastAPI', 'Flask', 'REST APIs', 'JWT Auth', 'SQLAlchemy ORM'],
  },
  { label: 'Frontend', items: ['React.js', 'Component-based UI', 'API integration'] },
  { label: 'Databases', items: ['PostgreSQL', 'SQLite', 'FAISS', 'ChromaDB'] },
  { label: 'Cloud & DevOps', items: ['AWS EC2', 'AWS S3', 'Docker', 'GitHub Actions', 'Nginx'] },
]

/** Capabilities the resume lists under "Research & Platform Experience". */
export const platformExperience: string[] = [
  'Building end-to-end LLM systems using SDKs, CLI tools and local inference servers (Ollama).',
  'Vector databases (FAISS, Chroma), embeddings and semantic search pipelines for RAG applications.',
  'RESTful AI microservices with authentication, persistent storage and cloud-ready modular architecture (FastAPI + Docker + AWS).',
]

export const socials = [
  { label: 'GitHub', href: 'https://github.com/MayankKumarPokhriyal', handle: 'MayankKumarPokhriyal' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/mayank-kumar-pokhriyal', handle: 'mayank-kumar-pokhriyal' },
  { label: 'Credly', href: 'https://www.credly.com/users/mayank-kumar-pokhriyal/badges', handle: '25 badges' },
  { label: 'Kaggle', href: 'https://www.kaggle.com/mayankkumarpokhriyal', handle: 'mayankkumarpokhriyal' },
  { label: 'X', href: 'https://x.com/Maxipoke01', handle: '@Maxipoke01' },
  { label: 'Instagram', href: 'https://www.instagram.com/mayank_kumar_pokhriyal/', handle: 'mayank_kumar_pokhriyal' },
  { label: 'Facebook', href: 'https://www.facebook.com/mayankpokhriyal96', handle: 'mayankpokhriyal96' },
] as const

export const site = {
  url: 'https://pokhriyal.com',
  title: 'Mayank Kumar Pokhriyal — AI Engineer',
  description:
    'AI Engineer specialising in agentic AI, retrieval-augmented generation and LLM-powered systems. 5+ years at IBM and Kyndryl, M.S. Applied AI at Yeshiva University.',
} as const
