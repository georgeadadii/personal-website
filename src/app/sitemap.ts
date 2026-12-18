import type { MetadataRoute } from 'next'

const BASE_URL = 'https://www.georgeadadi.com'

// Generated at build time, so every deploy refreshes lastModified.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return [
    { url: `${BASE_URL}/`, priority: 1.0 },
    { url: `${BASE_URL}/projects`, priority: 0.8 },
    { url: `${BASE_URL}/about`, priority: 0.8 },
  ].map((entry) => ({ ...entry, lastModified, changeFrequency: 'monthly' }))
}
