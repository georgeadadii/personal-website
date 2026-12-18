import type { Metadata } from 'next'

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Software projects by George Adadi: full-stack web apps, AI tools, hackathon wins and native macOS apps. Filter by skill.',
  alternates: { canonical: '/projects' },
}

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
