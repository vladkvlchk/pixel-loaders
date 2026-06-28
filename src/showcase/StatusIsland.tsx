import { type CSSProperties } from 'react'
import { PixelLoader } from '../PixelLoader'
import type { PixelLoaderColor, PixelLoaderVariant } from '../PixelLoader'
import './status-island.css'

export interface StatusIslandProps {
  /** Bold, white primary line — e.g. "Creating prototype". */
  status: string
  /** Optional muted line above the status — e.g. "Read sidebar.tsx · 741 lines". */
  label?: string
  variant?: PixelLoaderVariant
  color?: PixelLoaderColor
  loaderSize?: number
  /** Render concave top corners so it appears to hang from a top bar. */
  attached?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * The "dynamic island" status pill from the reference video: a dark capsule
 * with a muted context label and a bold status line led by a pixel loader.
 */
export function StatusIsland({
  status,
  label,
  variant = 'spinner',
  color = 'iridescent',
  loaderSize = 22,
  attached = false,
  className,
  style,
}: StatusIslandProps) {
  return (
    <div
      className={['island', attached ? 'island--attached' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      {label && <div className="island__label">{label}</div>}
      <div className="island__status">
        <PixelLoader variant={variant} color={color} size={loaderSize} />
        <span className="island__text">{status}</span>
      </div>
    </div>
  )
}
