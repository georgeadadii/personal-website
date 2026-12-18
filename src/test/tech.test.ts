import {
  buildTechOptions,
  countByTech,
  filterProjects,
  normalizeTech,
  techCategory,
  techSlug,
} from '@/lib/tech'
import { PROJECTS } from '@/data/projects'
import { Project } from '@/lib/types'

const make = (slug: string, tech: string[]): Project => ({
  slug,
  title: slug,
  description: '',
  year: '2026',
  highlights: [],
  tech,
})

describe('normalizeTech', () => {
  it('strips trailing versions and applies aliases', () => {
    expect(normalizeTech('Next.js 16')).toBe('Next.js')
    expect(normalizeTech('Vue 3')).toBe('Vue')
    expect(normalizeTech('Swift 6')).toBe('Swift')
    expect(normalizeTech('Tailwind')).toBe('Tailwind CSS')
    expect(normalizeTech('LLM (Gemini)')).toBe('Gemini')
    expect(normalizeTech('Manifest V3')).toBe('Manifest V3')
    expect(normalizeTech('GPT-4o-mini')).toBe('GPT-4o-mini')
  })
})

describe('techSlug', () => {
  it('produces URL-safe keys', () => {
    expect(techSlug('Next.js 16')).toBe('nextjs')
    expect(techSlug('HTML/CSS')).toBe('htmlcss')
    expect(techSlug('C++')).toBe('cplusplus')
  })

  it('is unique across every skill in the portfolio', () => {
    const options = buildTechOptions(PROJECTS)
    const slugs = new Set(options.map((o) => techSlug(o.name)))
    expect(slugs.size).toBe(options.length)
  })
})

describe('filterProjects', () => {
  const projects = [
    make('a', ['Next.js 16', 'PostgreSQL']),
    make('b', ['Next.js', 'Redis']),
    make('c', ['Vue 3']),
  ]

  it('returns everything with no selection', () => {
    expect(filterProjects(projects, [])).toHaveLength(3)
  })

  it('matches across version variants', () => {
    expect(filterProjects(projects, ['Next.js']).map((p) => p.slug)).toEqual([
      'a',
      'b',
    ])
  })

  it('requires every selected skill (AND)', () => {
    expect(
      filterProjects(projects, ['Next.js', 'PostgreSQL']).map((p) => p.slug)
    ).toEqual(['a'])
  })

  it('counts skills within the current results', () => {
    const counts = countByTech(filterProjects(projects, ['Next.js']))
    expect(counts.get('Next.js')).toBe(2)
    expect(counts.get('PostgreSQL')).toBe(1)
    expect(counts.get('Vue')).toBeUndefined()
  })
})

describe('portfolio data', () => {
  it('puts every skill in a named category', () => {
    const uncategorised = buildTechOptions(PROJECTS)
      .filter((o) => techCategory(o.name) === 'Other')
      .map((o) => o.name)
    expect(uncategorised).toEqual([])
  })
})
