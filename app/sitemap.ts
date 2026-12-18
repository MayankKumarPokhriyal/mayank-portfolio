import type { MetadataRoute } from 'next'
import { site } from '@/content/profile'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: site.url, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/projects`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${site.url}/certifications`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${site.url}/learn`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${site.url}/ai-lab`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ]
}
