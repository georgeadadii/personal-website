import { ImageResponse } from 'next/og'
import { SITE } from '@/data/site'

// Preview image shown when the site is shared on LinkedIn, X, Slack, etc.
// Matches the black-and-white style of the favicon logo.
export const alt = 'George Adadi — Software Engineer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '80px',
          background: '#000',
          color: '#fff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            letterSpacing: 6,
            textTransform: 'uppercase',
            color: '#a3a3a3',
          }}
        >
          {SITE.location}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: 112,
              fontWeight: 800,
              letterSpacing: -4,
              lineHeight: 1,
            }}
          >
            George Adadi
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 40,
              color: '#d4d4d4',
            }}
          >
            {SITE.title}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: 28,
            color: '#a3a3a3',
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 48,
              height: 6,
              background: '#06b6d4',
              marginRight: 20,
            }}
          />
          georgeadadi.com
        </div>
      </div>
    ),
    size
  )
}
