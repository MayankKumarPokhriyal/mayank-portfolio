import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import { profile, site, socials } from '@/content/profile'
import { Nav } from '@/components/dom/Nav'
import { Footer } from '@/components/dom/Footer'
import './globals.css'

// next/font downloads and self-hosts these at build time — no runtime request
// to Google, and no layout shift from a late-swapping webfont.
const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s — ${profile.shortName}`,
  },
  description: site.description,
  keywords: [
    'AI Engineer',
    'Agentic AI',
    'RAG',
    'LLM',
    'Machine Learning Engineer',
    'Mayank Kumar Pokhriyal',
    'Jersey City',
  ],
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: site.url,
    siteName: profile.name,
    title: site.title,
    description: site.description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    creator: '@Maxipoke01',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#07090c',
  colorScheme: 'dark',
}

/** Structured data so search results show the role, employer history and profiles. */
function PersonSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: site.url,
    email: `mailto:${profile.email}`,
    jobTitle: profile.role,
    description: site.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Jersey City',
      addressRegion: 'NJ',
      addressCountry: 'US',
    },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Yeshiva University, Katz School of Science & Health' },
      { '@type': 'CollegeOrUniversity', name: 'Birla Institute of Technology and Science, Pilani' },
      { '@type': 'CollegeOrUniversity', name: 'Dr. A.P.J. Abdul Kalam Technical University' },
    ],
    worksFor: { '@type': 'Organization', name: 'Kyndryl' },
    knowsAbout: [
      'Agentic AI',
      'Retrieval-Augmented Generation',
      'Large Language Models',
      'Deep Learning',
      'MLOps',
    ],
    sameAs: socials.map((s) => s.href),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body className="bg-void text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-signal focus:px-5 focus:py-2.5 focus:font-mono focus:text-sm focus:text-void"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <PersonSchema />
      </body>
    </html>
  )
}
