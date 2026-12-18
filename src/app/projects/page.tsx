'use client'

import { Suspense, useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import ProjectCard from '@/components/project-card'
import ProjectFilter from '@/components/project-filter'
import { PROJECTS } from '@/data/projects'
import {
  buildTechOptions,
  countByTech,
  filterProjects,
  techSlug,
} from '@/lib/tech'

// Featured first, then newest
const SORTED_PROJECTS = [...PROJECTS].sort((a, b) => {
  const featuredDiff = Number(b.featured) - Number(a.featured)
  if (featuredDiff !== 0) return featuredDiff
  return Number(b.year) - Number(a.year)
})

const TECH_OPTIONS = buildTechOptions(PROJECTS)
const TECH_BY_SLUG = new Map(
  TECH_OPTIONS.map((o) => [techSlug(o.name), o.name])
)

function parseSkills(param: string | null): string[] {
  return (param ?? '')
    .split(',')
    .map((slug) => TECH_BY_SLUG.get(slug))
    .filter((name): name is string => Boolean(name))
}

function ProjectsContent() {
  const searchParams = useSearchParams()

  // Selected skills are mirrored to the URL (?skills=nextjs,postgresql) so a
  // filtered view can be shared. Local state stays the source of truth so
  // quick successive clicks never read a stale URL.
  const [selected, setSelectedState] = useState(() =>
    parseSkills(searchParams.get('skills'))
  )

  const setSelected = useCallback((next: string[]) => {
    setSelectedState(next)
    const params = new URLSearchParams(window.location.search)
    if (next.length) params.set('skills', next.map(techSlug).join(','))
    else params.delete('skills')
    // Slugs are [a-z0-9] only, so the commas can stay readable in the URL.
    const qs = params.toString().replace(/%2C/gi, ',')
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
    )
  }, [])

  const toggle = useCallback(
    (tech: string) =>
      setSelected(
        selected.includes(tech)
          ? selected.filter((t) => t !== tech)
          : [...selected, tech]
      ),
    [selected, setSelected]
  )

  const filteredProjects = useMemo(
    () => filterProjects(SORTED_PROJECTS, selected),
    [selected]
  )
  const counts = useMemo(
    () => countByTech(filteredProjects),
    [filteredProjects]
  )
  const selectedSet = useMemo(() => new Set(selected), [selected])

  return (
    <>
      <ProjectFilter
        options={TECH_OPTIONS}
        counts={counts}
        selected={selected}
        onToggle={toggle}
        onClear={() => setSelected([])}
        shownCount={filteredProjects.length}
        totalCount={SORTED_PROJECTS.length}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-2">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            selectedTech={selectedSet}
            onTechClick={toggle}
          />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">
            No project uses all of those skills together.{' '}
            <button
              type="button"
              onClick={() => setSelected([])}
              className="text-foreground underline underline-offset-4"
            >
              Clear filters
            </button>
          </p>
        </div>
      )}
    </>
  )
}

export default function ProjectsPage() {
  return (
    <div className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-12 text-center">
          <h1 className="text-foreground mb-4 text-4xl font-bold tracking-tight">
            Projects
          </h1>
          <p className="text-muted-foreground mx-auto max-w-2xl text-lg">
            A collection of my work, from academic projects to professional
            experiences.
          </p>
        </div>

        <Suspense fallback={null}>
          <ProjectsContent />
        </Suspense>
      </div>
    </div>
  )
}
