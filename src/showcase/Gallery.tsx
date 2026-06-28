import { useState } from 'react'
import {
  PixelLoader,
  PIXEL_LOADER_PATTERNS as PATTERNS,
  PIXEL_LOADER_VARIANTS as VARIANTS,
} from '../PixelLoader'
import type { PixelLoaderColor as LoaderColor } from '../PixelLoader'
import './gallery.css'

interface Swatch {
  name: string
  value: LoaderColor
}

const SWATCHES: Swatch[] = [
  { name: 'Iridescent', value: 'iridescent' },
  { name: 'Pink', value: '#ff4d8d' },
  { name: 'Amber', value: '#ff9d57' },
  { name: 'Blue', value: '#6ea8ff' },
  { name: 'Green', value: '#43e08f' },
  { name: 'Violet', value: '#b07bff' },
  { name: 'White', value: '#ffffff' },
]

export function Gallery() {
  const [size, setSize] = useState(46)
  const [speed, setSpeed] = useState(1)
  const [color, setColor] = useState<LoaderColor>('iridescent')
  const [glow, setGlow] = useState(true)
  const [playing, setPlaying] = useState(true)

  return (
    <section className="gallery" id="gallery">
      <div className="wrap">
        <div className="gallery__head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__dot" />
              {VARIANTS.length} loaders, one component
            </span>
            <h2 className="gallery__title">The full set</h2>
          </div>
          <p className="gallery__sub">
            Every loader is a single <code>&lt;PixelLoader /&gt;</code>. Tweak the
            controls — they drive all of them live.
          </p>
        </div>

        {/* ── Controls ── */}
        <div className="controls" role="group" aria-label="Loader controls">
          <label className="control">
            <span className="control__label">
              Size <b>{size}px</b>
            </span>
            <input
              type="range"
              min={20}
              max={96}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </label>

          <label className="control">
            <span className="control__label">
              Speed <b>{speed.toFixed(2)}×</b>
            </span>
            <input
              type="range"
              min={0.25}
              max={2.5}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </label>

          <div className="control">
            <span className="control__label">Colour</span>
            <div className="swatches">
              {SWATCHES.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  title={s.name}
                  aria-label={s.name}
                  aria-pressed={color === s.value}
                  className={`swatch${color === s.value ? ' is-active' : ''}${
                    s.value === 'iridescent' ? ' swatch--iridescent' : ''
                  }`}
                  style={
                    s.value === 'iridescent'
                      ? undefined
                      : { background: s.value as string }
                  }
                  onClick={() => setColor(s.value)}
                />
              ))}
            </div>
          </div>

          <div className="control control--toggles">
            <button
              type="button"
              className={`toggle${glow ? ' is-on' : ''}`}
              aria-pressed={glow}
              onClick={() => setGlow((v) => !v)}
            >
              Glow
            </button>
            <button
              type="button"
              className={`toggle${playing ? ' is-on' : ''}`}
              aria-pressed={playing}
              onClick={() => setPlaying((v) => !v)}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        {/* ── Grid ── */}
        <ul className="grid">
          {VARIANTS.map((variant, i) => (
            <li key={variant} className="cell">
              <div className="cell__stage">
                <PixelLoader
                  variant={variant}
                  size={size}
                  speed={speed}
                  color={color}
                  glow={glow}
                  playing={playing}
                  hueOffset={(i / VARIANTS.length) * 8}
                />
              </div>
              <div className="cell__meta">
                <span className="cell__name">{variant}</span>
                <span className="cell__fps">
                  {PATTERNS[variant].grid}×{PATTERNS[variant].grid} ·{' '}
                  {PATTERNS[variant].fps}fps
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
