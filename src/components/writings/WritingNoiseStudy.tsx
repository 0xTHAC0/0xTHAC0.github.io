import { useEffect, useMemo, useRef, useState } from 'react'
import { fbm, seededRandom, simplex, smoothstep } from './meadowNoise'
import './meadowStudies.scss'

const width = 320
const height = 172
const endTime = 12

function densityAt(x: number, y: number, seed: number) {
  return fbm(x / 18 * 0.33 + 40, y / 18 * 0.33 + 40, seed)
}

function placeTufts(seed: number) {
  // Hold candidate points and acceptance rolls fixed to isolate the density field.
  const random = seededRandom(71)
  const tufts = []
  for (let i = 0; i < 215; i++) {
    const x = 8 + random() * (width - 22)
    const y = 12 + random() * (height - 16)
    const roll = random()
    const spin = random() * 2 * Math.PI
    const density = densityAt(x, y, seed)
    if (roll < 0.34 + 0.66 * smoothstep(0.2, 0.56, density)) {
      tufts.push({ x, y, spin, density })
    }
  }
  return tufts
}

function context(canvas: HTMLCanvasElement | null) {
  const ctx = canvas?.getContext('2d')
  ctx?.setTransform(2, 0, 0, 2, 0, 0)
  return ctx
}

export function WritingNoiseStudy() {
  const [seed, setSeed] = useState(3)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const clock = useRef(0)
  const densityCanvas = useRef<HTMLCanvasElement>(null)
  const windCanvas = useRef<HTMLCanvasElement>(null)
  const tufts = useMemo(() => placeTufts(seed), [seed])

  useEffect(() => {
    const ctx = context(densityCanvas.current)
    if (!ctx) return
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        const d = densityAt(x, y, seed)
        ctx.fillStyle = `rgb(${14 + d * 69} ${32 + d * 82} ${32 + d * 40})`
        ctx.fillRect(x, y, 3, 3)
      }
    }
    ctx.fillStyle = '#fff1b6'
    for (const { x, y } of tufts) {
      ctx.beginPath()
      ctx.arc(x, y, 1.45, 0, 2 * Math.PI)
      ctx.fill()
    }
  }, [tufts, seed])

  useEffect(() => {
    const ctx = context(windCanvas.current)
    if (!ctx) return
    ctx.fillStyle = '#12271f'
    ctx.fillRect(0, 0, width, height)
    for (const tuft of tufts) {
      const x = tuft.x / 18
      const y = tuft.y / 18
      const broad = simplex(x * 0.16 - time * 0.34, y * 0.06 + time * 0.02)
      const mid = simplex(x * 0.42 - time * 0.8 + 17.3, y * 0.2 - time * 0.05 + 17.3)
      const gust = smoothstep(-0.25, 0.75, broad * 0.75 + mid * 0.35)
      const sideways = simplex(x * 0.8 + time * 0.5, y * 0.8 - time * 0.37)
      ctx.strokeStyle = `rgb(${87 + gust * 135} ${145 + gust * 74} ${104 + gust * 30})`
      ctx.lineWidth = 1.3
      ctx.beginPath()
      for (let blade = 0; blade < 5; blade++) {
        const angle = tuft.spin + blade * 2 * Math.PI / 5
        const dx = Math.cos(angle) * (3 + 3 * tuft.density)
        const dy = -4 + Math.sin(angle) * 3
        ctx.moveTo(tuft.x, tuft.y)
        ctx.quadraticCurveTo(tuft.x + dx * 0.5, tuft.y + dy * 0.7, tuft.x + dx + gust * 11, tuft.y + dy + sideways * 2)
      }
      ctx.stroke()
    }
  }, [tufts, time])

  useEffect(() => {
    if (!playing) return
    const start = performance.now() - clock.current * 1000
    let request = 0
    function tick(now: number) {
      clock.current = Math.min(endTime, (now - start) / 1000)
      setTime(clock.current)
      if (clock.current < endTime) request = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    request = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(request)
  }, [playing])

  return (
    <figure className="meadow-lesson meadow-noise">
      <div className="meadow-pair">
        <div>Value noise · tuft roots<canvas ref={densityCanvas} width={width * 2} height={height * 2} role="img" aria-label="Gold dots mark accepted tuft roots over the density field" /></div>
        <div>Simplex noise · wind<canvas ref={windCanvas} width={width * 2} height={height * 2} role="img" aria-label="Grass at the same roots leans and brightens as a gust passes" /></div>
      </div>
      <div className="meadow-noise__actions">
        <button type="button" onClick={() => setSeed(s => s + 1)}>Reseed density</button>
        <button type="button" onClick={() => {
          if (clock.current >= endTime) clock.current = 0
          setPlaying(!playing)
        }}>{playing ? 'Pause wind' : 'Play wind'}</button>
      </div>
      <label>Wind time <output>{time.toFixed(1)} s</output>
        <input aria-label="Wind time" type="range" min="0" max={endTime} step="0.05" value={time} onChange={e => {
          setPlaying(false)
          clock.current = Number(e.target.value)
          setTime(clock.current)
        }} />
      </label>
      <figcaption>Brighter ground gives a tuft a better chance to take root. Reseed to see which dots survive, then play the wind. Each dot anchors a tuft in the second view, where pale blades trace the passing gust.</figcaption>
    </figure>
  )
}
