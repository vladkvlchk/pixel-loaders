# pixel-loaders

Glowing, iridescent **pixel-art loaders** for React — rebuilt 1-to-1 from the
reference clip (`2070779163381006565.mp4`).

**It's not a library. It's one file you copy.** Nobody should `npm install` a
package just for a loader — so grab [`src/PixelLoader.tsx`](./src/PixelLoader.tsx),
paste it into your project, and you're done. The only import is React.

## Use it

1. Copy [`src/PixelLoader.tsx`](./src/PixelLoader.tsx) into your project.
2. Drop a loader anywhere:

```tsx
import { PixelLoader } from './PixelLoader'

// One component — swap the variant for any of the 12:
// checkerboard · spinner · scan · wave · pulse · snake
// blink · dither · rain · ring · expand · orbit
<PixelLoader variant="checkerboard" size={28} />

// Solid colour instead of the iridescent hue cycle
<PixelLoader variant="spinner" color="#6ea8ff" />
```

That's it — no CSS file, no dependencies, no setup.

## Props

| Prop          | Type                       | Default        | Description                                       |
| ------------- | -------------------------- | -------------- | ------------------------------------------------- |
| `variant`     | `PixelLoaderVariant`       | `'spinner'`    | Which animation to play (12 below).               |
| `size`        | `number`                   | `24`           | Icon size in px (always square).                  |
| `color`       | `string \| 'iridescent'`   | `'iridescent'` | Any CSS colour, or cycle the hue.                 |
| `fps`         | `number`                   | per-variant    | Override the animation's frame rate.              |
| `speed`       | `number`                   | `1`            | Playback-speed multiplier.                        |
| `glow`        | `boolean \| number`        | `true`         | Glow radius in px, `true` auto, or `false`.       |
| `gap`         | `number`                   | `0`            | Gap between pixels (the clip has none).           |
| `radius`      | `number`                   | `0`            | Corner radius — `0` keeps pixels square.          |
| `hueDuration` | `number`                   | `8`            | Seconds for one full hue rotation.                |
| `hueOffset`   | `number`                   | `0`            | Phase-shift the hue (stagger a row of loaders).   |
| `playing`     | `boolean`                  | `true`         | Pause / resume.                                   |

### Variants

`checkerboard` · `spinner` · `scan` · `wave` · `pulse` · `snake` · `blink` ·
`dither` · `rain` · `ring` · `expand` · `orbit`

## How it works (all inside the one file)

- **One clock.** Every loader reads its frame from a single shared
  `requestAnimationFrame` loop, so any number stay in sync for the cost of one rAF.
- **Patterns as ASCII sprites.** Each animation is a few lines of `# . #` — adding
  one is trivial.
- **Inline everything.** Glow and the iridescent hue-rotate are inline styles plus
  a single injected `@keyframes` — no stylesheet to ship.
- **Accessible.** Honors `prefers-reduced-motion` (freezes on a representative
  pose) and exposes `role="status"`.

## This repo (the showcase)

The site you see is a demo of the same file:

```bash
npm install   # only needed to run the demo
npm run dev    # http://localhost:5173
npm run build  # type-check + production build
```

```
src/
  PixelLoader.tsx       # ← the whole thing. copy this.
  showcase/             # the demo site (Hero, Gallery, StatusIsland, …)
  App.tsx
```

The bottom of the page renders the contents of `PixelLoader.tsx` with a Copy
button — so what you copy is exactly the file that powers the demo.
