import { useEffect, useState } from 'react'
import type { PixelLoaderVariant } from '../PixelLoader'
import { StatusIsland } from './StatusIsland'
import { BinaryRain } from './BinaryRain'
import './hero.css'

interface Scene {
  label: string
  status: string
  variant: PixelLoaderVariant
}

/** The exact sequence of states the reference video cycles through. */
const SCENES: Scene[] = [
  { label: 'Read __root.tsx · 55 lines', status: 'Reading file', variant: 'scan' },
  { label: 'Read app-sidebar.tsx · 219 lines', status: 'Thinking', variant: 'spinner' },
  { label: 'Read tooltip.tsx · 63 lines', status: 'Reading input.tsx', variant: 'scan' },
  { label: 'Read input.tsx · 23 lines', status: 'Searching codebase', variant: 'wave' },
  { label: 'Read sidebar.tsx · 741 lines', status: 'Creating prototype', variant: 'checkerboard' },
  { label: 'Edited 4 files · +218 −37', status: 'Generating', variant: 'pulse' },
]

const SCENE_MS = 2600

export function Hero() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % SCENES.length),
      SCENE_MS,
    )
    return () => window.clearInterval(id)
  }, [])

  const scene = SCENES[index]

  return (
    <header className="hero">
      <div className="wrap hero__inner">
        <span className="eyebrow">
          <span className="eyebrow__dot" />
          React pixel-loader library
        </span>

        <h1 className="hero__title">
          Glowing pixel loaders,
          <br />
          <span className="hero__title-accent">pixel-perfect.</span>
        </h1>

        <p className="hero__lede">
          A tiny library of iridescent pixel-art loaders — the exact look from
          the clip, rebuilt 1-to-1 in React. Drop one in with a single component.
        </p>

        {/* ── Faithful reproduction of the reference clip ── */}
        <div className="preview" role="img" aria-label="Status island demo cycling through loader states">
          <div className="preview__top" />

          <div className="preview__bar">
            <div className="preview__mount">
              <StatusIsland
                key={index}
                className="hero__island"
                attached
                label={scene.label}
                status={scene.status}
                variant={scene.variant}
                loaderSize={24}
              />
            </div>
          </div>

          <div className="preview__body">
            <BinaryRain tone="dark" columns={13} rows={12} />
          </div>
        </div>

        <div className="hero__dots" role="tablist" aria-label="Demo states">
          {SCENES.map((s, i) => (
            <button
              key={s.status}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={s.status}
              className={`hero__dot${i === index ? ' is-active' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </header>
  )
}
