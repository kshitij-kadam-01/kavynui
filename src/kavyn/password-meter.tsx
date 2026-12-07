'use client'

import { useId, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export interface PasswordMeterProps {
  /** Shortest length that counts as long enough. */
  minLength?: number
  /** Called with the score (0 to 4) every time the password changes. The password itself stays inside the field. */
  onScore?: (score: number) => void
  label?: string
  placeholder?: string
  className?: string
}

const WORDS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

// A sign-up password field with a four-step strength bar, a plain-word verdict and a checklist of
// what is still missing. Scoring runs in the browser only: nothing is sent anywhere. The verdict is
// always written out, so it never depends on colour alone.
export default function PasswordMeter({ minLength = 8, onScore, label = 'Password', placeholder = 'Create a password', className = '' }: PasswordMeterProps) {
  const reduced = useReducedMotion()
  const id = useId()
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const min = Math.max(4, Math.min(32, Math.round(minLength)))

  const rules = useMemo(() => [
    { ok: pw.length >= min, text: `At least ${min} characters` },
    { ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw), text: 'Upper and lower case' },
    { ok: /\d/.test(pw), text: 'A number' },
    { ok: /[^A-Za-z0-9]/.test(pw), text: 'A symbol' },
  ], [pw, min])
  const score = pw ? rules.filter((r) => r.ok).length : 0
  const word = pw ? WORDS[score] : 'Enter a password'

  const change = (v: string) => {
    setPw(v)
    const s = v ? [v.length >= min, /[a-z]/.test(v) && /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length : 0
    onScore?.(s)
  }

  return (
    <div className={`grid h-full min-h-72 w-full place-items-center bg-bg px-4 py-6 ${className}`}>
      <div className="w-[min(360px,100%)]">
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-tx">{label}</label>
        <div className="relative">
          <input
            id={id}
            type={show ? 'text' : 'password'}
            value={pw}
            onChange={(e) => change(e.target.value)}
            placeholder={placeholder}
            autoComplete="new-password"
            spellCheck={false}
            aria-describedby={`${id}-hint`}
            className="h-11 w-full rounded-xl border border-line bg-panel2 pl-4 pr-16 text-sm text-tx placeholder:text-mute"
            style={{ borderRadius: 12 }}
          />
          <button
            type="button"
            aria-pressed={show}
            onClick={() => setShow((s) => !s)}
            className="absolute right-1 top-1 h-9 rounded-lg px-3 text-xs font-medium text-mute transition-colors hover:text-tx"
            style={{ borderRadius: 8 }}
          >
            {show ? 'Hide' : 'Show'}
          </button>
        </div>

        <div aria-hidden className="mt-3 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-1.5 overflow-hidden rounded-full bg-line">
              <motion.div
                initial={false}
                animate={{ scaleX: score >= i ? 1 : 0 }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
                style={{ originX: 0, opacity: 0.35 + score * 0.16 }}
                className="h-full w-full rounded-full bg-tx"
              />
            </div>
          ))}
        </div>
        <p id={`${id}-hint`} role="status" aria-live="polite" className="mt-2 text-xs font-medium text-tx">
          {word}{pw ? ` (${score} of 4)` : ''}
        </p>

        <ul className="mt-3 space-y-1.5">
          {rules.map((r) => (
            <li key={r.text} className={`flex items-center gap-2 text-xs transition-colors ${r.ok ? 'text-tx' : 'text-mute'}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {r.ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <circle cx="12" cy="12" r="3" />}
              </svg>
              <span>{r.text}</span>
              <span className="sr-only">{r.ok ? ' (done)' : ' (missing)'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
