import { Project } from '@/lib/types'

/**
 * Spelling variants that should count as the same skill when filtering.
 * Trailing version numbers ("Next.js 16", "Vue 3") are stripped automatically,
 * so only list names that differ in other ways here.
 */
const ALIASES: Record<string, string> = {
  Tailwind: 'Tailwind CSS',
  TailwindCSS: 'Tailwind CSS',
  'LLM (Gemini)': 'Gemini',
  HTML: 'HTML/CSS',
}

export const TECH_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Data',
  'Cloud & DevOps',
  'Testing',
  'AI & APIs',
  'Native & Extensions',
  'Other',
] as const

export type TechCategory = (typeof TECH_CATEGORIES)[number]

const CATEGORY_BY_TECH: Record<string, TechCategory> = {
  TypeScript: 'Languages',
  JavaScript: 'Languages',
  Python: 'Languages',
  Swift: 'Languages',
  'HTML/CSS': 'Languages',
  React: 'Frontend',
  'Next.js': 'Frontend',
  Vue: 'Frontend',
  'Tailwind CSS': 'Frontend',
  Recharts: 'Frontend',
  'Node.js': 'Backend',
  Express: 'Backend',
  FastAPI: 'Backend',
  Kafka: 'Backend',
  WebSockets: 'Backend',
  'Better Auth': 'Backend',
  smtplib: 'Backend',
  PostgreSQL: 'Data',
  Prisma: 'Data',
  Redis: 'Data',
  Supabase: 'Data',
  JSON: 'Data',
  Docker: 'Cloud & DevOps',
  'GitHub Actions': 'Cloud & DevOps',
  'Azure Blob Storage': 'Cloud & DevOps',
  Playwright: 'Testing',
  Vitest: 'Testing',
  XCTest: 'Testing',
  XCUITest: 'Testing',
  Gemini: 'AI & APIs',
  'GPT-4o-mini': 'AI & APIs',
  OpenWeather: 'AI & APIs',
  'Google Places': 'AI & APIs',
  SwiftUI: 'Native & Extensions',
  AppKit: 'Native & Extensions',
  'Chrome APIs': 'Native & Extensions',
  'Manifest V3': 'Native & Extensions',
}

/** Canonical name used for filtering, e.g. "Next.js 16" -> "Next.js". */
export function normalizeTech(name: string): string {
  const trimmed = name.trim()
  if (ALIASES[trimmed]) return ALIASES[trimmed]
  const withoutVersion = trimmed.replace(/\s+\d+(\.\d+)*$/, '')
  return ALIASES[withoutVersion] ?? withoutVersion
}

export function techCategory(name: string): TechCategory {
  return CATEGORY_BY_TECH[normalizeTech(name)] ?? 'Other'
}

/** URL-safe key for a skill, e.g. "Next.js" -> "nextjs". */
export function techSlug(name: string): string {
  return normalizeTech(name)
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]+/g, '')
}

export function projectTechs(project: Project): Set<string> {
  return new Set(project.tech.map(normalizeTech))
}

/** Projects that use every selected skill (AND). */
export function filterProjects(
  projects: Project[],
  selected: string[]
): Project[] {
  if (selected.length === 0) return projects
  return projects.filter((project) => {
    const techs = projectTechs(project)
    return selected.every((tech) => techs.has(tech))
  })
}

export type TechOption = {
  name: string
  category: TechCategory
  /** Projects using this skill across the whole portfolio. */
  total: number
}

/** Every distinct skill, most-used first, then alphabetical. */
export function buildTechOptions(projects: Project[]): TechOption[] {
  const totals = new Map<string, number>()
  for (const project of projects) {
    for (const tech of projectTechs(project)) {
      totals.set(tech, (totals.get(tech) ?? 0) + 1)
    }
  }
  return [...totals.entries()]
    .map(([name, total]) => ({ name, total, category: techCategory(name) }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
}

/** How many of `projects` use each skill: the count shown on each chip. */
export function countByTech(projects: Project[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const project of projects) {
    for (const tech of projectTechs(project)) {
      counts.set(tech, (counts.get(tech) ?? 0) + 1)
    }
  }
  return counts
}
