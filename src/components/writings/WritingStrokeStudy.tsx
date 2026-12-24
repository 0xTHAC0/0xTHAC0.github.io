import { useEffect, useRef, useState } from 'react'
import './meadowStudies.scss'

const columns = 48
const rows = 30
const scale = 8
const fps = 30
const lastFrame = 150
const releaseFrame = 45
const root = { x: 32, y: 16 }

function brushX(frame: number) {
  return 5 + 35 * Math.min(1, frame / releaseFrame)
}

// One horizontal displacement component. Store a short replay so scrubbing
// backwards reads exactly the same field as playing forwards.
function makeFrames() {
  const frames = [new Float32Array(columns * rows)]
  for (let frame = 1; frame <= lastFrame; frame++) {
    const previous = frames[frame - 1]
    frames.push(previous.map((value, index) => {
      const dx = index % columns - brushX(frame)
      const dy = Math.floor(index / columns) - root.y
      const target = frame <= releaseFrame ? Math.exp(-(dx * dx + dy * dy) / 12) : 0
      const rate = target > value ? 11 : 0.85
      return value + (target - value) * (1 - Math.exp(-rate / fps))
    }))
  }
  return frames
}

function draw(canvas: HTMLCanvasElement, field: Float32Array, frame: number, grass: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#0c1913'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  field.forEach((value, index) => {
    const col = index % columns
    const row = Math.floor(index / columns)
    const x = (col + 0.5) * scale
    const y = (row + 0.5) * scale
    if (grass) {
      if (row % 2 || col % 2) return
      const angle = Math.sin(index * 37) * 2
      const restX = Math.sin(angle) * 7
      const restY = -6 - Math.cos(angle) * 4
      ctx.fillStyle = col === root.x && row === root.y ? '#cddbb2' : '#8cab69'
      ctx.beginPath()
      ctx.moveTo(x - 2, y)
      ctx.quadraticCurveTo(x + restX / 2, y + restY / 2, x + restX + value * 26, y + restY)
      ctx.quadraticCurveTo(x + restX / 2 + 2, y + restY / 2, x + 2, y)
      ctx.fill()
    } else {
      ctx.fillStyle = `rgb(${18 + 227 * value} ${33 + 174 * value} ${30 + 61 * value})`
      ctx.fillRect(col * scale, row * scale, scale, scale)
    }
  })
  ctx.strokeStyle = '#fff4bb'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.arc((root.x + 0.5) * scale, (root.y + 0.5) * scale, 5, 0, 2 * Math.PI)
  ctx.stroke()
  if (frame <= releaseFrame) {
    ctx.strokeStyle = '#e8f4ff'
    ctx.beginPath()
    ctx.arc((brushX(frame) + 0.5) * scale, (root.y + 0.5) * scale, 13, 0, 2 * Math.PI)
    ctx.stroke()
  }
}

export function WritingStrokeStudy() {
  const [frames] = useState(makeFrames)
  const [frame, setFrame] = useState(releaseFrame)
  const [playing, setPlaying] = useState(false)
  const meadow = useRef<HTMLCanvasElement>(null)
  const texture = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (meadow.current && texture.current) {
      draw(meadow.current, frames[frame], frame, true)
      draw(texture.current, frames[frame], frame, false)
    }
  }, [frame, frames])
  useEffect(() => {
    if (!playing) return
    const start = performance.now()
    let request = 0
    function tick(now: number) {
      const next = Math.min(lastFrame, Math.floor((now - start) * fps / 1000))
      setFrame(next)
      if (next < lastFrame) request = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    request = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(request)
  }, [playing])
  return (
    <figure className="meadow-lesson">
      <div className="meadow-pair">
        <div>Grass at the surface<canvas ref={meadow} width={columns * scale} height={rows * scale} aria-label="Grass responding to a horizontal brush stroke" role="img" /></div>
        <div>Slow displacement field<canvas ref={texture} width={columns * scale} height={rows * scale} aria-label="Brightness shows rightward displacement in each cell" role="img" /></div>
      </div>
      <button type="button" onClick={() => { if (!playing) setFrame(0); setPlaying(!playing) }}>{playing ? 'Pause stroke' : 'Replay stroke'}</button>
      <label>Stroke time <output>{(frame / fps).toFixed(1)} s · {frame <= releaseFrame ? 'Brushing' : 'Released'}</output>
        <input aria-label="Stroke time" type="range" min="0" max={lastFrame} value={frame} onChange={e => { setPlaying(false); setFrame(Number(e.target.value)) }} />
      </label>
      <figcaption>Both rings mark the same root. Brighter cells push blades farther right. This study isolates the slow field on a coarse grid using the meadow’s recovery rate.</figcaption>
    </figure>
  )
}
