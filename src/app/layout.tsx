import './globals.css'
import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { generatePersonJsonLd } from '@/lib/seo'
import { SITE } from '@/data/site'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

const xHandle = `@${new URL(SITE.x).pathname.slice(1)}`

export const metadata: Metadata = {
  metadataBase: new URL('https://www.georgeadadi.com'),
  title: {
    default: 'George Adadi — Software Engineer',
    template: '%s — George Adadi',
  },
  description:
    'Personal website of George Adadi, CS & Business @ TCD. Projects, experience, and contact.',
  openGraph: {
    title: 'George Adadi',
    description: 'Software engineering projects & experience.',
    url: 'https://www.georgeadadi.com',
    siteName: 'George Adadi',
    locale: 'en_IE',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    creator: xHandle,
    site: xHandle,
    title: 'George Adadi',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: generatePersonJsonLd(),
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrains.variable} bg-background text-foreground font-sans`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header />
          <main className="min-h-[70dvh]">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
