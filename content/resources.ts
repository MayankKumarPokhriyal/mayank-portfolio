/**
 * The /learn page: resources for engineers trying to become AI engineers.
 *
 * These are the links Mayank actually used and recommends. Each one carries a
 * "why this, and when" note — a bare link dump helps nobody, and the note is
 * the entire reason this page is worth visiting instead of googling.
 */

export type Resource = {
  title: string
  href: string
  source: string
  /** First person. Why this resource, and when in the journey to use it. */
  note: string
  cost: 'Free' | 'Free tier' | 'Paid'
}

export type ResourceGroup = {
  id: string
  title: string
  /** What this stage is for, in one line. */
  purpose: string
  resources: Resource[]
}

export const resourceGroups: ResourceGroup[] = [
  {
    id: 'orient',
    title: '01 · Orient yourself',
    purpose: 'Before you learn anything, find out what the job actually contains.',
    resources: [
      {
        title: 'AI Engineer Roadmap',
        href: 'https://roadmap.sh/ai-engineer',
        source: 'roadmap.sh',
        note: 'Start here on day one. It separates the AI engineer role — building with models — from the ML researcher role that trains them. Most people waste months learning the wrong half. Do not try to complete it; use it as a map to check where you are.',
        cost: 'Free',
      },
      {
        title: 'All developer roadmaps',
        href: 'https://roadmap.sh',
        source: 'roadmap.sh',
        note: 'The backend and DevOps roadmaps matter more than beginners expect. Almost everything I shipped at Kyndryl was an API, a container and a pipeline wrapped around a model — the model was rarely the hard part.',
        cost: 'Free',
      },
    ],
  },
  {
    id: 'foundations',
    title: '02 · Build the foundations',
    purpose: 'The maths and theory that stop you from being a library operator.',
    resources: [
      {
        title: 'Introduction to Probability, Statistics and Random Processes',
        href: 'https://www.probabilitycourse.com/preface.php',
        source: 'probabilitycourse.com',
        note: 'Free, complete, and readable without a lecturer. You need probability before anything about model uncertainty, evaluation or Bayesian methods makes sense. Thompson Sampling in my bandits project is just this maths applied.',
        cost: 'Free',
      },
      {
        title: 'Dive into Deep Learning (D2L)',
        href: 'https://d2l.ai/',
        source: 'd2l.ai',
        note: 'The best deep learning book available, and every chapter is runnable code next to the derivation. Work through it with the notebooks open — reading it passively teaches you very little.',
        cost: 'Free',
      },
      {
        title: 'Machine Learning A–Z (full course)',
        href: 'https://online.fliphtml5.com/grdgl/hfrm/#p=1',
        source: 'Course notes',
        note: 'A broad sweep of classical ML before you go deep on neural networks. Useful for seeing the whole landscape quickly. My own worked notebooks for this are in the A-Z-Machine-Learning repo.',
        cost: 'Free',
      },
    ],
  },
  {
    id: 'practice',
    title: '03 · Practise until it is boring',
    purpose: 'Interviews test data structures. There is no way around this part.',
    resources: [
      {
        title: 'NeetCode 150',
        href: 'https://neetcode.io/practice/practice/neetcode150',
        source: 'neetcode.io',
        note: 'The highest-signal problem list there is. 150 problems covering every pattern you will be asked about. Do them by pattern, not at random, and redo the ones you failed a week later.',
        cost: 'Free',
      },
      {
        title: 'My NeetCode solutions',
        href: 'https://github.com/MayankKumarPokhriyal/neetcode-submissions',
        source: 'GitHub',
        note: 'My own submissions, in public and unpolished. Posted so you can see that this is ordinary grind work — not something that comes easily to anyone.',
        cost: 'Free',
      },
      {
        title: 'Kaggle',
        href: 'https://www.kaggle.com/mayankkumarpokhriyal',
        source: 'Kaggle',
        note: 'Where you learn that real datasets are broken, imbalanced and mislabelled. Read the top-scoring public notebooks on any competition — that is a free apprenticeship in feature engineering.',
        cost: 'Free',
      },
    ],
  },
  {
    id: 'structured',
    title: '04 · Structured training & credentials',
    purpose: 'Certifications will not get you hired alone, but they force completeness.',
    resources: [
      {
        title: 'Azure AI Engineer career path',
        href: 'https://learn.microsoft.com/en-us/training/career-paths/ai-engineer',
        source: 'Microsoft Learn',
        note: 'Free, well-sequenced, and it covers the deployment and responsible-AI material that self-taught paths usually skip entirely. The sandbox environments mean you practise on real cloud infrastructure.',
        cost: 'Free',
      },
      {
        title: 'Anthropic Academy',
        href: 'https://anthropic.skilljar.com/',
        source: 'Anthropic',
        note: 'Go here once you can already code. Proper training on prompt engineering, tool use and agent design from the people building the models — this is the current frontier of the job, and most curricula have not caught up to it yet.',
        cost: 'Free',
      },
    ],
  },
  {
    id: 'tools',
    title: '05 · Tools you will need anyway',
    purpose: 'Small things that quietly matter.',
    resources: [
      {
        title: 'Overleaf',
        href: 'https://www.overleaf.com/',
        source: 'Overleaf',
        note: 'Write your resume in LaTeX here. It survives ATS parsing better than a Word template, it stays consistent when you tailor it per application, and you will need it for papers regardless.',
        cost: 'Free tier',
      },
      {
        title: 'Ollama',
        href: 'https://ollama.com/',
        source: 'Ollama',
        note: 'Run models locally, for free, with no API key. Nearly every project on this site was built against local inference first — it removes cost anxiety from the learning process entirely, which matters more than it sounds.',
        cost: 'Free',
      },
    ],
  },
]

/** Shown above the groups — the honest version of the advice. */
export const learnIntro = {
  heading: 'How to actually become an AI engineer',
  body: "I moved from data engineering at IBM to production ML at Kyndryl to a master's in applied AI, and the single thing I would tell my younger self is this: build and deploy something small end-to-end before you finish any course. A deployed model with an ugly UI teaches you more than three completed tutorials. Everything below is free unless marked otherwise, and it is roughly the order I would take it in.",
  closing:
    'None of this is a shortcut. It took me years and I am still working through it — the practice repo above is public precisely so you can see that.',
}
