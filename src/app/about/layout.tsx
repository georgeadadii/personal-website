import type { Metadata } from 'next'

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: 'About',
  description:
    'About George Adadi: final-year Computer Science & Business student at Trinity College Dublin, co-founder of UniPortal.',
  alternates: { canonical: '/about' },
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
