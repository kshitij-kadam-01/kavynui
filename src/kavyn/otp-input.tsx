'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export interface OtpInputProps {
  /** How many digits the code has. */
  length?: number
  /** Called once with the full code when the last digit is typed or pasted. */
  onComplete?: (code: string) => void
  /** Shakes the boxes and marks them invalid. Set it when your server rejects the code. */
  error?: boolean
  /** Label read out by screen readers. */
  label?: string
  className?: string
}

// A verification-code field. It is one real input (so paste, autofill from SMS and the mobile
// number pad all work) with the digits drawn into separate boxes on top of it. Only digits are
// accepted. With reduced motion the caret does not blink and a wrong code does not shake.
export default function OtpInput({ length = 6, onComplete, error = false, label = 'Verification code', className = '' }: OtpInputProps) {
  const reduced = useReducedMotion()
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [focus, setFocus] = useState(false)
  const n = Math.max(3, Math.min(10, Math.round(length)))

  useEffect(() => { setValue((v) => v.slice(0, n)) }, [n])

  const change = (raw: string) => {
    const v = raw.replace(/\D/g, '').slice(0, n)
    setValue(v)
    if (v.length === n) onComplete?.(v)
  }
  const at = Math.min(value.length, n - 1)

  return (
    <div className={`grid h-full min-h-48 w-full place-items-center bg-bg px-4 ${className}`}>
      <motion.div
        key={error ? 'bad' : 'ok'}
        animate={error && !reduced ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        className="relative"
        onClick={() => input.current?.focus()}
      >
        <input
          ref={input}
          id={id}
          value={value}
          onChange={(e) => change(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={n}
          aria-label={label}
          aria-invalid={error || undefined}
          className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-transparent opacity-0 caret-transparent outline-none"
        />
        <div aria-hidden className="flex gap-2 sm:gap-3">
          {Array.from({ length: n }, (_, i) => {
            const on = focus && i === at
            return (
              <div
                key={i}
                className={`relative grid h-14 w-11 place-items-center rounded-xl border bg-panel2 text-xl font-semibold tabular-nums text-tx transition-colors sm:w-12 ${
                  error ? 'border-tx' : on ? 'border-tx ring-2 ring-tx/30' : 'border-line'
                }`}
              >
                {value[i] ?? ''}
                {on && !value[i] && (
                  <motion.span
                    className="absolute h-6 w-px bg-tx"
                    animate={reduced ? { opacity: 1 } : { opacity: [1, 0, 1] }}
                    transition={reduced ? undefined : { duration: 1.1, repeat: Infinity }}
                  />
                )}
              </div>
            )
          })}
        </div>
      </motion.div>
      <p className="sr-only" role="status" aria-live="polite">{error ? 'That code is not right. Try again.' : value.length === n ? 'Code entered' : ''}</p>
    </div>
  )
}
