import { GITHUB_USER, projects, type Project } from '@/content/projects'

/**
 * Live repo stats, merged into the curated project list at build time.
 *
 * Deliberately ONE request for all 93 repos rather than one per project:
 * unauthenticated GitHub allows 60 requests/hour per IP, and a per-project
 * fan-out would exhaust that on a single Vercel build. Set GITHUB_TOKEN to
 * raise the limit to 5,000/hour if builds ever start getting throttled.
 *
 * Every failure path returns the curated data unchanged — the page must never
 * break because GitHub is slow or rate-limiting.
 */

export type RepoStats = {
  stars: number
  forks: number
  language: string | null
  pushedAt: string
  url: string
  topics: string[]
}

export type ProjectWithStats = Project & { stats: RepoStats | null }

type GitHubRepo = {
  name: string
  html_url: string
  stargazers_count: number
  forks_count: number
  language: string | null
  pushed_at: string
  topics?: string[]
}

async function fetchRepoIndex(): Promise<Map<string, RepoStats>> {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const res = await fetch(
    `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`,
    { headers, next: { revalidate: 86_400 } },
  )
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`)

  const repos: GitHubRepo[] = await res.json()
  return new Map(
    repos.map((r) => [
      r.name.toLowerCase(),
      {
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        pushedAt: r.pushed_at,
        url: r.html_url,
        topics: r.topics ?? [],
      },
    ]),
  )
}

export async function getProjectsWithStats(): Promise<ProjectWithStats[]> {
  let index: Map<string, RepoStats>
  try {
    index = await fetchRepoIndex()
  } catch (err) {
    console.warn('[github] stats unavailable, using curated data only:', (err as Error).message)
    return projects.map((p) => ({ ...p, stats: null }))
  }

  return projects.map((p) => ({ ...p, stats: index.get(p.repo.toLowerCase()) ?? null }))
}

/** Fallback URL when the API is unavailable, so links always work. */
export function repoUrl(repo: string): string {
  return `https://github.com/${GITHUB_USER}/${repo}`
}

/** "Updated Apr 2026" — coarse on purpose; exact dates read as staleness. */
export function formatUpdated(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}
