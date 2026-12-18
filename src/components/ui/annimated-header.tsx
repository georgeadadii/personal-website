'use client'

import React, { useEffect, useRef, useState } from 'react'

interface AnimatedNameProps {
  className?: string
}

// Both spellings as fixed letter slots of equal length. Ionut's last slot is
// empty, so George's final "e" simply disappears. Each slot only ever shows
// one of its two letters, so no timing of mouse moves can produce a
// half-and-half or stretched name.
const GEORGE = ['G', 'e', 'o', 'r', 'g', 'e']
const IONUT = ['I', 'o', 'n', 'u', 't', '']
const SLOTS = GEORGE.length

const STEP_MS = 100 // delay between letters
const FLIP_MS = 300 // how long each letter stays highlighted

type Target = 'George' | 'Ionut'

const AnimatedName: React.FC<AnimatedNameProps> = ({ className = '' }) => {
  // true = slot shows Ionut's letter
  const [showIonut, setShowIonut] = useState<boolean[]>(() =>
    Array(SLOTS).fill(false)
  )
  const [highlighted, setHighlighted] = useState<Set<number>>(new Set())

  const nameRef = useRef<HTMLSpanElement>(null)
  // Where the animation is heading, as opposed to where it currently is.
  const targetRef = useRef<Target>('George')
  const showIonutRef = useRef(showIonut)
  const flipTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  const highlightTimers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const flips = flipTimers.current
    const highlights = highlightTimers.current
    return () => {
      flips.forEach(clearTimeout)
      highlights.forEach(clearTimeout)
    }
  }, [])

  const setSlots = (next: boolean[]) => {
    showIonutRef.current = next
    setShowIonut(next)
  }

  const flipSlot = (index: number, toIonut: boolean) => {
    const next = [...showIonutRef.current]
    next[index] = toIonut
    setSlots(next)

    setHighlighted((prev) => new Set(prev).add(index))
    highlightTimers.current.push(
      setTimeout(() => {
        setHighlighted((prev) => {
          const without = new Set(prev)
          without.delete(index)
          return without
        })
      }, FLIP_MS)
    )
  }

  const animateTo = (target: Target) => {
    // Cancel letters still waiting to flip toward the old target; slots that
    // already flipped stay as they are and are carried on from.
    flipTimers.current.forEach(clearTimeout)
    flipTimers.current = []
    targetRef.current = target

    const toIonut = target === 'Ionut'

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSlots(Array(SLOTS).fill(toIonut))
      return
    }

    // Ionut sweeps in from the left, George from the right.
    const order = [...Array(SLOTS).keys()]
    if (!toIonut) order.reverse()

    let step = 0
    for (const index of order) {
      if (showIonutRef.current[index] === toIonut) continue
      flipTimers.current.push(
        setTimeout(() => flipSlot(index, toIonut), step * STEP_MS)
      )
      step++
    }
  }

  const handleMouseEnter = (event: React.MouseEvent) => {
    if (!nameRef.current) return
    const rect = nameRef.current.getBoundingClientRect()
    const fromLeft = event.clientX < rect.left + rect.width / 2

    if (fromLeft && targetRef.current !== 'Ionut') animateTo('Ionut')
    else if (!fromLeft && targetRef.current !== 'George') animateTo('George')
  }

  return (
    <span
      ref={nameRef}
      className={`inline-block cursor-pointer ${className}`}
      onMouseEnter={handleMouseEnter}
    >
      {/* Screen readers get the name once, not one heading per letter. */}
      <span className="sr-only">George</span>
      <span aria-hidden="true">
        {showIonut.map((ionut, index) => {
          const letter = ionut ? IONUT[index] : GEORGE[index]
          if (!letter) return null
          const isFlipping = highlighted.has(index)
          return (
            <span
              key={index}
              className={`inline-block transition-all duration-300 ${
                isFlipping
                  ? 'bg-foreground text-background scale-110 animate-pulse rounded px-1'
                  : ''
              }`}
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipping ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {letter}
            </span>
          )
        })}
      </span>
    </span>
  )
}

export default AnimatedName
