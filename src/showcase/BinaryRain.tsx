import { useMemo } from 'react'
import './binary-rain.css'

interface BinaryRainProps {
  /** Number of vertical streams. */
  columns?: number
  /** Digits per stream. */
  rows?: number
  /** `'dark'` digits for light backgrounds, `'light'` for dark backgrounds. */
  tone?: 'dark' | 'light'
  className?: string
}

/** Deterministic pseudo-random bit, so the layout is stable across renders. */
function bitAt(n: number): string {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return (x - Math.floor(x)) > 0.5 ? '1' : '0'
}

/**
 * The faint drifting field of 1s and 0s seen behind the status island in the
 * reference video. Purely decorative.
 */
export function BinaryRain({
  columns = 14,
  rows = 14,
  tone = 'dark',
  className,
}: BinaryRainProps) {
  const streams = useMemo(
    () =>
      Array.from({ length: columns }, (_, c) => ({
        digits: Array.from({ length: rows }, (_, r) => bitAt(c * 31 + r * 7)),
        duration: 9 + (c % 5) * 2.5,
        delay: -((c * 1.7) % 9),
      })),
    [columns, rows],
  )

  return (
    <div
      className={['rain', `rain--${tone}`, className ?? ''].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {streams.map((stream, c) => (
        <div
          key={c}
          className="rain__col"
          style={{
            animationDuration: `${stream.duration}s`,
            animationDelay: `${stream.delay}s`,
          }}
        >
          {stream.digits.map((d, r) => (
            <span key={r} className="rain__digit">
              {d}
            </span>
          ))}
          {/* duplicate so the vertical loop is seamless */}
          {stream.digits.map((d, r) => (
            <span key={`dup-${r}`} className="rain__digit">
              {d}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
