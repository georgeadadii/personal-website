'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TECH_CATEGORIES, TechOption } from '@/lib/tech'

interface ProjectFilterProps {
  options: TechOption[]
  /** Skill -> number of currently shown projects that use it. */
  counts: Map<string, number>
  selected: string[]
  onToggle: (tech: string) => void
  onClear: () => void
  shownCount: number
  totalCount: number
}

/** Skills used in at least this many projects are shown before expanding. */
const POPULAR_MIN = 2

export default function ProjectFilter({
  options,
  counts,
  selected,
  onToggle,
  onClear,
  shownCount,
  totalCount,
}: ProjectFilterProps) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)

  const trimmedQuery = query.trim().toLowerCase()
  const searching = trimmedQuery.length > 0

  const popular = useMemo(
    () =>
      options.filter(
        (o) => o.total >= POPULAR_MIN || selected.includes(o.name)
      ),
    [options, selected]
  )

  const grouped = useMemo(() => {
    const matches = searching
      ? options.filter((o) => o.name.toLowerCase().includes(trimmedQuery))
      : options
    return TECH_CATEGORIES.map((category) => ({
      category,
      items: matches
        .filter((o) => o.category === category)
        .sort((a, b) => a.name.localeCompare(b.name)),
    })).filter((group) => group.items.length > 0)
  }, [options, searching, trimmedQuery])

  const showGrouped = expanded || searching

  const renderChip = (option: TechOption) => {
    const isSelected = selected.includes(option.name)
    const count = counts.get(option.name) ?? 0
    const disabled = !isSelected && count === 0
    return (
      <button
        key={option.name}
        type="button"
        aria-pressed={isSelected}
        disabled={disabled}
        onClick={() => onToggle(option.name)}
        title={
          disabled
            ? `No ${selected.length ? 'matching ' : ''}projects use ${option.name}`
            : undefined
        }
        className={cn(
          'focus-visible:ring-ring/50 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px]',
          isSelected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
          disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent'
        )}
      >
        {isSelected && <Check className="size-3" aria-hidden />}
        {option.name}
        {!isSelected && (
          <span
            className="text-muted-foreground tabular-nums"
            aria-label={`${count} projects`}
          >
            {count}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills…"
            aria-label="Search skills"
            className="border-input bg-background focus-visible:ring-ring/50 h-9 w-full rounded-md border pr-3 pl-9 text-sm outline-none focus-visible:ring-[3px]"
          />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            Showing{' '}
            <span className="text-foreground font-medium">{shownCount}</span> of{' '}
            {totalCount} projects
            {selected.length > 1 && ' using all selected skills'}
          </p>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="text-foreground inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
            >
              <X className="size-3.5" aria-hidden />
              Clear
            </button>
          )}
        </div>
      </div>

      {showGrouped ? (
        <div className="space-y-3">
          {grouped.length === 0 && (
            <p className="text-muted-foreground text-sm">
              No skills match “{query.trim()}”.
            </p>
          )}
          {grouped.map(({ category, items }) => (
            <div
              key={category}
              className={cn(
                'flex gap-2',
                searching
                  ? 'flex-row flex-wrap items-center gap-x-3'
                  : 'flex-col sm:flex-row sm:items-baseline'
              )}
            >
              <h3
                className={cn(
                  'text-muted-foreground shrink-0 text-xs font-semibold tracking-wide uppercase',
                  !searching && 'w-40'
                )}
              >
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map(renderChip)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">{popular.map(renderChip)}</div>
      )}

      {!searching && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
          {expanded
            ? 'Show popular skills'
            : `Browse all ${options.length} skills`}
          <ChevronDown
            className={cn(
              'size-4 transition-transform',
              expanded && 'rotate-180'
            )}
            aria-hidden
          />
        </button>
      )}
    </div>
  )
}
