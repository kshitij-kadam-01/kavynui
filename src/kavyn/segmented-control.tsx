'use client'

import { useId, useRef, useState } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'

export interface SegmentedControlProps {
  /** The choices, as plain strings or `{ value, label }` pairs. */
  options?: Array<string | { value: string; label: string }>
  /** Starting choice. Defaults to the first option. */
  defaultValue?: string
  /** Called with the new value whenever the choice changes. */
  onChange?: (value: string) => void
  label?: string
  className?: string
}

const DEFAULT = ['Monthly', 'Yearly', 'Lifetime']

// A switch between a few options, such as a billing period or a list/grid view. The selected pill
// slides under the labels. It is a proper radio group: arrow keys move between options and Tab
// leaves the group. With reduced motion the pill jumps instead of sliding.
export default function SegmentedControl({ options = DEFAULT, defaultValue, onChange, label = 'Choose an option', className = '' }: SegmentedControlProps) {
  const reduced = useReducedMotion()
  const gid = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const list = (Array.isArray(options) ? options : DEFAULT)
    .map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
    .filter((o) => o && typeof o.value === 'string' && o.value)
  const [value, setValue] = useState(defaultValue)
  const current = list.some((o) => o.value === value) ? (value as string) : list[0]?.value

  const pick = (i: number) => {
    const o = list[i]
    if (!o) return
    setValue(o.value)
    onChange?.(o.value)
    refs.current[i]?.focus()
  }
  const key = (e: React.KeyboardEvent, i: number) => {
    const last = list.length - 1
    const to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (to >= 0) { e.preventDefault(); pick(to) }
  }
  if (!list.length) return null

  return (
    <div className={`grid h-full min-h-40 w-full place-items-center bg-bg px-4 ${className}`}>
      <LayoutGroup id={gid}>
        <div role="radiogroup" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-full border border-line bg-panel2 p-1">
          {list.map((o, i) => {
            const on = o.value === current
            return (
              <button
                key={o.value}
                ref={(el) => { refs.current[i] = el }}
                type="button"
                role="radio"
                aria-checked={on}
                style={{ borderRadius: 9999 }}
                tabIndex={on ? 0 : -1}
                onClick={() => pick(i)}
                onKeyDown={(e) => key(e, i)}
                className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${on ? 'text-bg' : 'text-mute hover:text-tx'}`}
              >
                {on && (
                  <motion.span
                    layoutId="pill"
                    transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-tx"
                  />
                )}
                <span className="relative">{o.label}</span>
              </button>
            )
          })}
        </div>
      </LayoutGroup>
    </div>
  )
}
