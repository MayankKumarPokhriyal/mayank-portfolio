/**
 * Hand-curated project showcase.
 *
 * The GitHub account holds 93 repos, but ~78 of them are dated coursework
 * ("14th-Mar-Assignment"), forks, and GitHub-skills tutorials. Listing those
 * would bury the real work, so the showcase is an explicit allowlist keyed by
 * repo name. Live stars/language/last-pushed are merged in at build time by
 * lib/github.ts — never hardcode those here.
 *
 * To add a project: append an entry whose `repo` matches the GitHub repo name.
 */

export const GITHUB_USER = 'MayankKumarPokhriyal'

export type Domain = 'Agentic & RAG' | 'Deep Learning' | 'Healthcare AI' | 'MLOps & Systems' | 'Foundations'

export type Project = {
  repo: string
  title: string
  /** One line. Shown on cards and as the 3D node label. */
  blurb: string
  /** Two or three sentences. Shown on the project detail card. */
  detail: string
  domain: Domain
  stack: string[]
  /** Featured projects appear in the landing-page constellation. */
  featured: boolean
  /** Verified metric, or null. Only include numbers that are real. */
  metric?: { value: string; label: string }
  /** Called out on the resume itself. */
  onResume: boolean
  demo?: string
}

export const projects: Project[] = [
  {
    repo: 'mayank-agentic-ai-profile',
    title: 'Agentic AI Profile',
    blurb: 'A local agent that answers recruiter questions about me, and logs the lead.',
    detail:
      'A fully local Streamlit agent powered by Ollama that lets a recruiter interview my professional profile conversationally. Reasoning runs through an orchestrator that emits deterministic JSON tool calls against a structured profile store, which is what keeps it from hallucinating my background. When it detects genuine hiring intent it captures the lead to Google Sheets automatically.',
    domain: 'Agentic & RAG',
    stack: ['Python', 'Ollama', 'llama3', 'Streamlit', 'Tool calling', 'Google Sheets API'],
    featured: true,
    onResume: true,
  },
  {
    repo: 'domain-specific-rag-agent',
    title: 'Domain-Specific RAG Agent',
    blurb: 'Production RAG with agent-controlled retrieval and an explicit refusal path.',
    detail:
      'A local-first RAG service: upload a PDF, and it chunks with metadata preserved, embeds via Sentence-Transformers, and persists a FAISS index to disk. The part I care about most is the agent layer, which decides whether to retrieve or to refuse — grounding answers in retrieved context rather than guessing when the corpus has nothing relevant. Fully offline through Ollama, exposed over FastAPI with an optional Streamlit UI.',
    domain: 'Agentic & RAG',
    stack: ['FastAPI', 'FAISS', 'Sentence-Transformers', 'Ollama', 'Streamlit', 'Python 3.13'],
    featured: true,
    onResume: false,
  },
  {
    repo: 'ollama-rag-10k-analyzer',
    title: 'RAG Financial 10-K Analyzer',
    blurb: 'Natural-language querying over SEC 10-K filings, entirely on local inference.',
    detail:
      'An end-to-end retrieval-augmented generation pipeline built for documents far longer than any context window: SEC 10-K filings. Handles document chunking, FAISS vector indexing and semantic retrieval, then answers with local LLM inference so nothing about the filings leaves the machine.',
    domain: 'Agentic & RAG',
    stack: ['FAISS', 'Ollama', 'LangChain', 'Python', 'Jupyter'],
    featured: true,
    onResume: true,
  },
  {
    repo: 'sentiment-api',
    title: 'LLM-Powered Sentiment API',
    blurb: 'Containerized FastAPI sentiment service with CI/CD and structured exports.',
    detail:
      'A sentiment analysis service built the way a production service should be: LangChain and Ollama behind REST endpoints, structured outputs rather than free text, and automated CSV/PDF/DOCX export. Shipped with Docker and a GitHub Actions CI/CD pipeline.',
    domain: 'MLOps & Systems',
    stack: ['FastAPI', 'LangChain', 'Ollama', 'Docker', 'GitHub Actions'],
    featured: true,
    onResume: true,
  },
  {
    repo: 'wesad-multimodal-stress-classification',
    title: 'Multimodal Stress Detection',
    blurb: 'CNN–BiGRU–Attention over wearable ECG, EDA and EMG signals.',
    detail:
      'A healthcare-focused deep learning model classifying physiological stress from wearable sensor data in the WESAD dataset. Built as research rather than a demo: the repo includes ablation studies, confusion-matrix analysis and research-style reporting alongside the model.',
    domain: 'Healthcare AI',
    stack: ['PyTorch', 'CNN', 'BiGRU', 'Attention', 'Multimodal', 'Jupyter'],
    featured: true,
    metric: { value: '94%', label: 'test accuracy' },
    onResume: true,
  },
  {
    repo: 'circadian-rhythm-optimizer',
    title: 'Circadian Rhythm Optimizer',
    blurb: 'Predicts your body clock phase, then plans a 7-day realignment to solar time.',
    detail:
      'A modular deep-learning pipeline over the MMASH dataset that ingests sleep diaries, actigraphy, RR-interval and questionnaire data to estimate circadian phase. A CNN→BiGRU predicts phase encoded as (sin φ, cos φ); pvlib supplies true sunrise, solar noon and solar midnight for any coordinate, and a recommendation engine turns the phase difference into an actionable week-long light-and-sleep plan.',
    domain: 'Healthcare AI',
    stack: ['PyTorch', 'CNN', 'BiGRU', 'pvlib', 'MMASH', 'Python'],
    featured: true,
    onResume: true,
  },
  {
    repo: 'NeuroNap',
    title: 'NeuroNap',
    blurb: 'Full-stack ML sleep optimization app with auth and predictive scheduling.',
    detail:
      'A complete desktop application rather than a notebook: Tkinter GUI, user authentication, SQLite-backed structured storage, and predictive scheduling models that recommend sleep windows for better quality and next-day energy.',
    domain: 'Healthcare AI',
    stack: ['Python', 'Tkinter', 'SQLite', 'scikit-learn'],
    featured: false,
    onResume: true,
  },
  {
    repo: 'NetflixChurn-Prediction-Full-ML-Pipeline-End-to-End-',
    title: 'Streaming Churn Prediction',
    blurb: 'End-to-end churn pipeline over ~210k users, explained with SHAP.',
    detail:
      'A full ML lifecycle on a multi-table streaming dataset of roughly 210,000 users: EDA, feature engineering across demographics, watch history and review sentiment, model development with hyperparameter tuning, and SHAP-based interpretability. Built to answer why users churn, not merely which ones will.',
    domain: 'Deep Learning',
    stack: ['scikit-learn', 'XGBoost', 'SHAP', 'pandas', 'Jupyter'],
    featured: true,
    metric: { value: '210k', label: 'users modelled' },
    onResume: false,
  },
  {
    repo: 'Multi-armed-bandits',
    title: 'Multi-Armed Bandits Lab',
    blurb: 'Play against Greedy, ε-Greedy, UCB1 and Thompson Sampling in real time.',
    detail:
      'An interactive simulator where you compete against four bandit algorithms while the dashboard tracks cumulative reward, regret and arm-selection behaviour live. True arm probabilities stay hidden, which makes the exploration-versus-exploitation tradeoff something you feel rather than read about. Genuinely useful for teaching reinforcement learning intuition.',
    domain: 'Foundations',
    stack: ['Python', 'Flask', 'Plotly.js', 'Pytest'],
    featured: true,
    onResume: false,
  },
  {
    repo: 'Solar-site-mapper',
    title: 'Solar Site Mapper',
    blurb: 'Geocode US addresses, map them, and pull NREL solar yield estimates.',
    detail:
      'A full-stack tool that geocodes US addresses through Nominatim, plots valid coordinates on a Leaflet map, and queries NREL solar resource and PVWatts endpoints to estimate photovoltaic output per site. Node API plus browser client.',
    domain: 'MLOps & Systems',
    stack: ['Node.js', 'Leaflet', 'NREL API', 'Nominatim', 'JavaScript'],
    featured: false,
    onResume: false,
  },
  {
    repo: 'KitchenMind',
    title: 'KitchenMind',
    blurb: 'Flask app for kitchen inventory, meal suggestion and nutrition tracking.',
    detail:
      'A Flask web application that tracks what is actually in your kitchen, suggests meals from available ingredients, and handles nutrition tracking and meal-prep planning.',
    domain: 'MLOps & Systems',
    stack: ['Python', 'Flask', 'SQLite', 'Jinja'],
    featured: false,
    onResume: false,
  },
  {
    repo: 'neetcode-submissions',
    title: 'NeetCode 150 Submissions',
    blurb: 'Working through the NeetCode 150 in public.',
    detail:
      'My data structures and algorithms practice, committed as I go. Kept public deliberately — it is the same list I recommend to anyone on the Learn page, and it seems only fair to show my own working.',
    domain: 'Foundations',
    stack: ['Python', 'Algorithms', 'Data Structures'],
    featured: false,
    onResume: false,
  },
]

export const featuredProjects = projects.filter((p) => p.featured)

export const domains: Domain[] = [
  'Agentic & RAG',
  'Deep Learning',
  'Healthcare AI',
  'MLOps & Systems',
  'Foundations',
]
