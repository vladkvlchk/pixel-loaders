import { memo, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

/**
 * PixelLoader — a self-contained, dependency-free glowing pixel-art loader.
 *
 * Copy this whole file into your project. The only import is React.
 * No CSS file, no packages, no setup.
 *
 *   <PixelLoader variant="checkerboard" size={28} />
 *   <PixelLoader variant="spinner" color="#6ea8ff" />   // solid colour
 *
 * Variants: checkerboard · spinner · scan · wave · pulse · snake ·
 *           blink · dither · rain · ring · expand · orbit
 */

/* ────────────────────────────── Types ─────────────────────────────── */

export type PixelLoaderVariant =
  | 'checkerboard'
  | 'spinner'
  | 'scan'
  | 'wave'
  | 'pulse'
  | 'snake'
  | 'blink'
  | 'dither'
  | 'rain'
  | 'ring'
  | 'expand'
  | 'orbit'

/** A CSS colour, or `'iridescent'` to cycle the hue through the spectrum. */
export type PixelLoaderColor = 'iridescent' | (string & {})

export interface PixelLoaderProps {
  /** Which animation to play. Default `'spinner'`. */
  variant?: PixelLoaderVariant
  /** Icon size in px (always square). Default `24`. */
  size?: number
  /** A CSS colour, or `'iridescent'`. Default `'iridescent'`. */
  color?: PixelLoaderColor
  /** Override the variant's default frames-per-second. */
  fps?: number
  /** Playback-speed multiplier. Default `1`. */
  speed?: number
  /** Glow radius in px, `true` for auto, or `false` to disable. Default `true`. */
  glow?: boolean | number
  /** Gap between pixels in px. Default `0` (flush). */
  gap?: number
  /** Corner radius of each pixel in px. Default `0` (square). */
  radius?: number
  /** Seconds for one full hue rotation in iridescent mode. Default `8`. */
  hueDuration?: number
  /** Phase-shift the hue cycle (stagger a row of loaders). Default `0`. */
  hueOffset?: number
  /** Pause / resume. Default `true`. */
  playing?: boolean
  className?: string
  style?: CSSProperties
  /** Accessible label. Default `"<variant> loading"`. */
  label?: string
}

/* ───────────────────── Keyframes (injected once) ───────────────────── */
// The iridescent hue-cycle is the one thing that needs a stylesheet rule.
// We inject it a single time; everything else is inline styles.

let hueKeyframesInjected = false
function ensureHueKeyframes() {
  if (hueKeyframesInjected || typeof document === 'undefined') return
  if (!document.getElementById('pixel-loader-hue')) {
    const el = document.createElement('style')
    el.id = 'pixel-loader-hue'
    el.textContent = '@keyframes pixelLoaderHue{to{filter:hue-rotate(360deg)}}'
    document.head.appendChild(el)
  }
  hueKeyframesInjected = true
}

/* ─────────────────────── Shared animation clock ────────────────────── */
// One requestAnimationFrame loop drives every loader on the page, so any
// number of them stay perfectly in sync at the cost of a single rAF.

type Ticker = (now: number) => void
const tickers = new Set<Ticker>()
let rafId = 0
function loop(now: number) {
  for (const t of Array.from(tickers)) t(now)
  rafId = requestAnimationFrame(loop)
}
function subscribe(t: Ticker): () => void {
  tickers.add(t)
  if (tickers.size === 1) rafId = requestAnimationFrame(loop)
  return () => {
    tickers.delete(t)
    if (tickers.size === 0) cancelAnimationFrame(rafId)
  }
}

/* ───────────────────────────── Patterns ───────────────────────────── */
// A pattern is a list of frames; each frame is `grid * grid` intensities
// (0 = off … 1 = fully lit). Static frames are authored as ASCII sprites.

type Pattern = { grid: number; fps: number; frames: number[][] }

function charValue(ch: string): number {
  if (ch === '#' || ch === 'X' || ch === 'x') return 1
  if (ch >= '1' && ch <= '9') return Number(ch) / 10
  return 0
}
function frame(art: string): number[] {
  const rows = art
    .split('\n')
    .map((r) => r.replace(/[ \t]+/g, ''))
    .filter((r) => r.length > 0)
  const cells: number[] = []
  for (const row of rows) for (const ch of row) cells.push(charValue(ch))
  return cells
}
function sprite(fps: number, frames: string[]): Pattern {
  const parsed = frames.map(frame)
  return { grid: Math.round(Math.sqrt(parsed[0].length)), fps, frames: parsed }
}
/** A head pixel travelling along `path` with a fading tail — spinners, snakes. */
function comet(
  grid: number,
  fps: number,
  path: number[],
  tail: number[] = [1, 0.55, 0.25],
): Pattern {
  const frames = path.map((_, step) => {
    const cells = new Array(grid * grid).fill(0)
    tail.forEach((intensity, back) => {
      const cell = path[(step - back + path.length) % path.length]
      cells[cell] = Math.max(cells[cell], intensity)
    })
    return cells
  })
  return { grid, fps, frames }
}

const RING3 = [0, 1, 2, 5, 8, 7, 6, 3]
const CHECKER_A = `# . #\n. # .\n# . #`
const CHECKER_B = `. # .\n# . #\n. # .`
const CHECKER_FULL = `# # #\n# # #\n# # #`
const SNAKE_PATH = [0, 3, 6, 7, 4, 1, 2, 5, 8]

const wave: Pattern = (() => {
  const grid = 3
  const frames: number[][] = []
  for (let t = 0; t < 7; t++) {
    const cells = new Array(grid * grid).fill(0)
    for (let r = 0; r < grid; r++)
      for (let c = 0; c < grid; c++) {
        const diag = r + c
        if (diag === t) cells[r * grid + c] = 1
        else if (diag === t - 1) cells[r * grid + c] = 0.4
      }
    frames.push(cells)
  }
  return { grid, fps: 7, frames }
})()

const dither: Pattern = (() => {
  const frames: number[][] = []
  let seed = 1337
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  for (let t = 0; t < 8; t++)
    frames.push(Array.from({ length: 9 }, () => (rand() > 0.5 ? 1 : 0.08)))
  return { grid: 3, fps: 10, frames }
})()

const rain: Pattern = (() => {
  const grid = 3
  const period = grid + 2
  const frames: number[][] = []
  for (let t = 0; t < period; t++) {
    const cells = new Array(grid * grid).fill(0)
    for (let c = 0; c < grid; c++) {
      const head = (t + c * 2) % period
      for (let j = 0; j < 3; j++) {
        const r = head - j
        if (r >= 0 && r < grid) cells[r * grid + c] = Math.max(0, 1 - j * 0.4)
      }
    }
    frames.push(cells)
  }
  return { grid, fps: 9, frames }
})()

const ring: Pattern = {
  grid: 3,
  fps: 8,
  frames: [0.2, 0.5, 0.85, 1, 0.85, 0.5].map((level) => {
    const cells = new Array(9).fill(0)
    for (const cell of RING3) cells[cell] = level
    return cells
  }),
}

const pulse: Pattern = {
  grid: 3,
  fps: 12,
  frames: [0.12, 0.3, 0.55, 0.85, 1, 0.85, 0.55, 0.3].map((l) =>
    new Array(9).fill(l),
  ),
}

export const PIXEL_LOADER_PATTERNS: Record<PixelLoaderVariant, Pattern> = {
  checkerboard: sprite(7, [
    CHECKER_A,
    CHECKER_B,
    CHECKER_A,
    CHECKER_FULL,
    CHECKER_B,
    CHECKER_A,
    CHECKER_B,
    CHECKER_FULL,
  ]),
  spinner: comet(3, 9, RING3, [1, 0.55, 0.25]),
  scan: sprite(8, [
    `# . .\n# . .\n# . .`,
    `6 # .\n6 # .\n6 # .`,
    `. 6 #\n. 6 #\n. 6 #`,
    `. . #\n. . #\n. . #`,
    `. 6 #\n. 6 #\n. 6 #`,
    `6 # .\n6 # .\n6 # .`,
  ]),
  wave,
  pulse,
  snake: comet(
    3,
    10,
    [...SNAKE_PATH, ...SNAKE_PATH.slice(1, -1).reverse()],
    [1, 0.6, 0.3],
  ),
  blink: sprite(4, [CHECKER_FULL, `. . .\n. . .\n. . .`]),
  dither,
  rain,
  ring,
  expand: sprite(8, [
    `. . .\n. # .\n. . .`,
    `. 5 .\n5 # 5\n. 5 .`,
    `# # #\n# # #\n# # #`,
    `# # #\n# . #\n# # #`,
    `# . #\n. . .\n# . #`,
    `4 . 4\n. . .\n4 . 4`,
  ]),
  orbit: comet(3, 10, RING3, [1, 0.35]),
}

/** Every built-in variant name — handy for galleries. */
export const PIXEL_LOADER_VARIANTS = Object.keys(
  PIXEL_LOADER_PATTERNS,
) as PixelLoaderVariant[]

/* ───────────────────────────── Hooks ──────────────────────────────── */

/** Current frame index, derived from the shared clock; re-renders on change. */
function useFrameIndex(
  frameCount: number,
  fps: number,
  speed: number,
  playing: boolean,
): number {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!playing || frameCount <= 1) {
      setIndex(0)
      return
    }
    const durationMs = 1000 / (fps * speed)
    let last = -1
    return subscribe((now) => {
      const next = Math.floor(now / durationMs) % frameCount
      if (next !== last) {
        last = next
        setIndex(next)
      }
    })
  }, [frameCount, fps, speed, playing])
  return index
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/* ─────────────────────────── Component ─────────────────────────────── */

const IRIDESCENT_BASE = '#ff4d8d'

export const PixelLoader = memo(function PixelLoader({
  variant = 'spinner',
  size = 24,
  color = 'iridescent',
  fps,
  speed = 1,
  glow = true,
  gap = 0,
  radius = 0,
  hueDuration = 8,
  hueOffset = 0,
  playing = true,
  className,
  style,
  label,
}: PixelLoaderProps) {
  ensureHueKeyframes()

  const pattern = PIXEL_LOADER_PATTERNS[variant] ?? PIXEL_LOADER_PATTERNS.spinner
  const effectiveFps = fps ?? pattern.fps
  const reduced = useReducedMotion()

  const frameIndex = useFrameIndex(
    pattern.frames.length,
    effectiveFps,
    speed,
    playing && !reduced,
  )

  // Under reduced motion, show the most-lit frame as a static pose.
  const cells = reduced
    ? pattern.frames.reduce((best, f) =>
        f.reduce((a, b) => a + b, 0) > best.reduce((a, b) => a + b, 0) ? f : best,
      )
    : pattern.frames[frameIndex]

  const iridescent = color === 'iridescent'
  const base = iridescent ? IRIDESCENT_BASE : color
  const glowPx = glow === false ? 0 : typeof glow === 'number' ? glow : size * 0.4
  const transitionMs = reduced
    ? 0
    : Math.min(90, (1000 / (effectiveFps * speed)) * 0.85)

  const containerStyle: CSSProperties = {
    display: 'inline-grid',
    gridTemplateColumns: `repeat(${pattern.grid}, 1fr)`,
    gridTemplateRows: `repeat(${pattern.grid}, 1fr)`,
    width: size,
    height: size,
    gap,
    lineHeight: 0,
    ...(iridescent && !reduced
      ? {
          animation: `pixelLoaderHue ${hueDuration}s linear infinite`,
          animationDelay: `${-hueOffset}s`,
        }
      : null),
    ...style,
  }

  const cellStyle: CSSProperties = {
    background: base,
    borderRadius: radius || undefined,
    boxShadow:
      glowPx > 0
        ? `0 0 ${glowPx}px color-mix(in srgb, ${base} 80%, transparent),` +
          ` 0 0 ${glowPx * 2.2}px color-mix(in srgb, ${base} 40%, transparent)`
        : undefined,
    transition: transitionMs ? `opacity ${transitionMs}ms ease` : undefined,
  }

  return (
    <div
      className={className}
      style={containerStyle}
      role="status"
      aria-label={label ?? `${variant} loading`}
    >
      {cells.map((intensity, i) => (
        <span key={i} aria-hidden="true" style={{ ...cellStyle, opacity: intensity }} />
      ))}
    </div>
  )
})
