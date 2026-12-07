'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export interface CopyButtonProps {
  /** The text that lands on the clipboard. */
  text?: string
  label?: string
  copiedLabel?: string
  /** How long the confirmation stays, in ms. */
  duration?: number
  /** Called after the text was copied. */
  onCopy?: (text: string) => void
  className?: string
}

async function write(text: string) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fall through to the old way */ }
  try {
    const t = document.createElement('textarea')
    t.value = text
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;top:-1000px;opacity:0'
    document.body.appendChild(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  } catch { return false }
}

// A button that copies a snippet or link and confirms it in place: the icon turns into a tick and
// the label changes for a moment. If the browser blocks clipboard access it says so instead of
// pretending it worked. The confirmation is also announced to screen readers.
export default function CopyButton({ text = 'npx kavynui add copy-button', label = 'Copy', copiedLabel = 'Copied', duration = 1800, onCopy, className = '' }: CopyButtonProps) {
  const reduced = useReducedMotion()
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const go = async () => {
    const ok = await write(text)
    setState(ok ? 'done' : 'fail')
    if (ok) onCopy?.(text)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), Math.max(600, duration))
  }
  const t = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 500, damping: 30 }
  const shown = state === 'done' ? copiedLabel : state === 'fail' ? 'Could not copy' : label

  return (
    <div className={`grid h-full min-h-40 w-full place-items-center bg-bg px-4 ${className}`}>
      <div className="flex max-w-full items-center gap-2 rounded-2xl border border-line bg-panel2 p-1.5 pl-4">
        <code className="min-w-0 truncate font-mono text-xs text-mute sm:text-sm">{text}</code>
        <button
          type="button"
          onClick={go}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl bg-tx px-3 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          style={{ borderRadius: 12 }}
        >
          <span className="relative grid h-4 w-4 place-items-center" aria-hidden>
            <AnimatePresence mode="wait" initial={false}>
              <motion.svg
                key={state}
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={t}
              >
                {state === 'done' ? <path d="M5 12.5l4.5 4.5L19 7.5" />
                  : state === 'fail' ? <path d="M6 6l12 12M18 6L6 18" />
                  : <><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15" /></>}
              </motion.svg>
            </AnimatePresence>
          </span>
          <span>{shown}</span>
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{state === 'done' ? 'Copied to clipboard' : state === 'fail' ? 'Could not copy' : ''}</p>
    </div>
  )
}
