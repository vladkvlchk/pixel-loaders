import { PixelLoader } from './PixelLoader'
import pixelLoaderSource from './PixelLoader.tsx?raw'
import { Hero } from './showcase/Hero'
import { Gallery } from './showcase/Gallery'
import { CodeBlock } from './showcase/CodeBlock'
import './app.css'

const USAGE = `import { PixelLoader } from './PixelLoader'

// One component — swap the variant for any of the 12:
// checkerboard · spinner · scan · wave · pulse · snake
// blink · dither · rain · ring · expand · orbit
<PixelLoader variant="checkerboard" size={28} />

// Solid colour instead of the iridescent hue cycle
<PixelLoader variant="spinner" color="#6ea8ff" />`

const lineCount = pixelLoaderSource.trim().split('\n').length

export function App() {
  return (
    <>
      <Hero />
      <Gallery />

      <section className="usage" id="usage">
        <div className="wrap">
          <div className="usage__head">
            <span className="eyebrow">
              <span className="eyebrow__dot" />
              Copy-paste · no dependencies
            </span>
            <h2 className="usage__title">It&rsquo;s just one file.</h2>
            <p className="usage__text">
              No npm install, no CSS file, no setup. Paste{' '}
              <code>PixelLoader.tsx</code> into your project — the only import is
              React — then drop a loader anywhere. All 12 are the same component.
            </p>
            <ul className="usage__feats">
              <li>
                <PixelLoader variant="orbit" size={18} /> 12 animations, one tag
              </li>
              <li>
                <PixelLoader variant="pulse" size={18} color="#6ea8ff" /> Any colour
                or iridescent
              </li>
              <li>
                <PixelLoader variant="blink" size={18} color="#43e08f" /> One shared
                rAF clock
              </li>
            </ul>
          </div>

          <div className="usage__step">
            <div className="usage__step-label">
              <span className="usage__num">1</span>
              Paste this whole file as <code>PixelLoader.tsx</code>
              <span className="usage__meta">
                {lineCount} lines · only imports React
              </span>
            </div>
            <CodeBlock code={pixelLoaderSource} maxHeight={460} />
          </div>

          <div className="usage__step">
            <div className="usage__step-label">
              <span className="usage__num">2</span>
              Use it anywhere
            </div>
            <CodeBlock code={USAGE} />
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer__inner">
          <div className="footer__brand">
            <PixelLoader variant="spinner" size={20} />
            <span>pixel-loaders</span>
          </div>
          <span className="footer__note">
            Rebuilt 1-to-1 from the reference clip · React + TypeScript
          </span>
        </div>
      </footer>
    </>
  )
}
