import { useEffect, useId, useRef, useState } from 'react'

import { useWritingPreviewReducedMotion } from '@/components/writings/useWritingPreviewReducedMotion'
import { WritingPreviewControls } from '@/components/writings/WritingPreviewControls'

export type WritingSelfEvolvingMandalaPreviewProps = { height?: number }

const TAU = Math.PI * 2
const TEXTURE_URL = '/media/writings/aod-kaleidoscope-b.png'

export function WritingSelfEvolvingMandalaPreview({ height = 360 }: WritingSelfEvolvingMandalaPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textureRef = useRef<HTMLImageElement | null>(null)
  const id = useId()
  const reducedMotion = useWritingPreviewReducedMotion()
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [folds, setFolds] = useState(12)
  const [speed, setSpeed] = useState(0.7)
  const [rotation, setRotation] = useState(39)
  const [sampleX, setSampleX] = useState(720)
  const [sampleY, setSampleY] = useState(1140)

  useEffect(() => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => { textureRef.current = image; setReady(true) }
    image.src = TEXTURE_URL
    return () => { textureRef.current = null }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const texture = textureRef.current
    if (!canvas || !texture) return
    const context = canvas.getContext('2d')
    if (!context) return
    let frame = 0
    let width = 1
    let heightPx = 1
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      heightPx = Math.max(1, rect.height)
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(heightPx * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const draw = (now: number) => {
      const cx = width / 2
      const cy = heightPx / 2
      const radius = Math.min(width, heightPx) * 0.46
      context.fillStyle = '#020205'
      context.fillRect(0, 0, width, heightPx)
      context.save()
      context.translate(cx, cy)
      const slice = TAU / folds
      const theta = ((rotation + now * 0.008 * speed) * Math.PI) / 180
      for (let copy = 0; copy < folds; copy += 1) {
        context.save()
        context.rotate(copy * slice)
        if (copy % 2) context.scale(-1, 1)
        context.beginPath()
        context.moveTo(0, 0)
        context.arc(0, 0, radius, -Math.PI / 2 - slice / 2 - 0.008, -Math.PI / 2 + slice / 2 + 0.008)
        context.closePath()
        context.clip()
        const scale = radius / 320
        context.scale(scale, scale)
        context.rotate(-theta)
        context.drawImage(texture, -sampleX, -sampleY)
        context.restore()
      }
      const edge = context.createRadialGradient(0, 0, radius * 0.68, 0, 0, radius)
      edge.addColorStop(0, 'rgba(0, 0, 0, 0)')
      edge.addColorStop(1, 'rgba(0, 0, 0, 0.75)')
      context.fillStyle = edge
      context.beginPath()
      context.arc(0, 0, radius, 0, TAU)
      context.fill()
      context.restore()
    }
    const animate = (now: number) => {
      draw(now)
      if (!paused && !reducedMotion) frame = requestAnimationFrame(animate)
    }
    draw(0)
    if (!paused && !reducedMotion) frame = requestAnimationFrame(animate)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [folds, paused, ready, reducedMotion, rotation, sampleX, sampleY, speed])

  const randomizeCrop = () => {
    setSampleX(Math.round(260 + Math.random() * 920))
    setSampleY(Math.round(350 + Math.random() * 2100))
    setRotation(Math.round(Math.random() * 360))
  }

  return (
    <figure className="writing-generative-play-preview">
      <WritingPreviewControls
        caption="A texture-driven kaleidoscope built from B.png. Move the sampling aperture to find a new pattern."
        label="Texture kaleidoscope controls"
        hint="One image wedge is reflected around the centre. The controls change the fold count, source crop, and rotation."
      >
        <div className="writing-generative-play-preview__control-row">
          <label htmlFor={`${id}-folds`}>Symmetry</label>
          <input id={`${id}-folds`} type="range" min="4" max="20" step="1" value={folds} onChange={(event) => setFolds(Number(event.target.value))} />
          <span className="writing-generative-play-preview__control-value">{folds}</span>
        </div>
        <div className="writing-generative-play-preview__control-row">
          <label htmlFor={`${id}-rotation`}>Rotation</label>
          <input id={`${id}-rotation`} type="range" min="0" max="360" value={rotation} onChange={(event) => setRotation(Number(event.target.value))} />
          <span className="writing-generative-play-preview__control-value">{rotation}°</span>
        </div>
        <div className="writing-generative-play-preview__control-row">
          <label htmlFor={`${id}-speed`}>Motion</label>
          <input id={`${id}-speed`} type="range" min="0" max="2" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
          <button type="button" onClick={() => setPaused((value) => !value)}>{paused ? 'Resume' : 'Pause'}</button>
        </div>
        <div className="writing-generative-play-preview__control-row">
          <span>Aperture</span>
          <button type="button" onClick={randomizeCrop}>New crop</button>
        </div>
      </WritingPreviewControls>
      <div className="writing-generative-play-preview__canvas-wrap" style={{ height: `${height}px` }}>
        <canvas ref={canvasRef} className="writing-generative-play-preview__canvas" role="img" aria-label="A mirrored kaleidoscope sampled from the B texture" />
      </div>
    </figure>
  )
}
