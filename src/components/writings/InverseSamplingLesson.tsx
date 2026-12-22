import { useEffect, useRef, useState } from 'react'
import { Geometry, Mesh, Program, Renderer } from 'ogl'
import checkerFragment from '@/shaders/writing-demos/inverse-checker.frag?raw'
import './BasisLesson.scss'
import './InverseSamplingLesson.scss'

const factors = [0.25, 0.5, 1, 2]
const predictions = ['4 columns', '8 columns', '16 columns']

function CheckerSquare({ factor }: { factor: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{
    renderer: Renderer
    mesh: Mesh
    program: Program
  } | null>(null)
  useEffect(() => {
    const element = canvas.current
    if (!element?.getContext('webgl', { alpha: true })) return
    const renderer = new Renderer({
      canvas: element,
      width: 640,
      height: 640,
      webgl: 1,
      alpha: true,
    })
    const gl = renderer.gl
    const geometry = new Geometry(gl, {
      position: {
        size: 2,
        data: new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]),
      },
    })
    const program = new Program(gl, {
      vertex: `attribute vec2 position;
        varying vec2 square;
        void main() {
          square = position;
          gl_Position = vec4(2.0 * position - 1.0, 0.0, 1.0);
        }`,
      fragment: checkerFragment,
      uniforms: { inverseScale: { value: [1, 0, 0, 1] } },
    })
    scene.current = {
      renderer,
      mesh: new Mesh(gl, { program, geometry }),
      program,
    }
    return () => {
      geometry.remove()
      program.remove()
      scene.current = null
    }
  }, [])
  useEffect(() => {
    const current = scene.current
    if (!current) return
    current.program.uniforms.inverseScale.value = [factor, 0, 0, 1]
    current.renderer.render({ scene: current.mesh, frustumCull: false })
  }, [factor])
  return (
    <div
      className="inverse-square"
      role="img"
      aria-label={
        8 * factor +
        ' checker columns and 8 rows. The white corner is fixed at (1, 1).'
      }
      style={{ backgroundSize: 25 / factor + '% 25%' }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span className="inverse-corner" aria-hidden="true" />
    </div>
  )
}

export function InverseSamplingLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [factor, setFactor] = useState(0.5)
  const current = revealed ? factor : 1
  function reset() {
    setGuess('')
    setRevealed(false)
    setFactor(0.5)
  }
  return (
    <section
      className="basis-lesson inverse-lesson"
      aria-label="Checkerboard prediction"
    >
      <h3>How many columns will fit?</h3>
      <p>
        The square starts with eight checks across. Predict what happens when
        the shader samples at half the horizontal coordinate.
      </p>
      <CheckerSquare factor={current} />
      <div className="basis-values" aria-live="polite">
        <span>x lookup × {current}</span>
        <span>{8 * current} columns · 8 rows</span>
      </div>
      {!revealed ? (
        <>
          <fieldset>
            <legend>Your prediction</legend>
            <div className="inverse-options">
              {predictions.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="checker-prediction"
                    checked={guess === option}
                    onChange={() => setGuess(option)}
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
          <button disabled={!guess} onClick={() => setRevealed(true)}>
            Reveal the checkerboard
          </button>
        </>
      ) : (
        <>
          <p role="status">
            You predicted {guess}. At half the lookup rate, four columns fit.
            Each check is twice as wide and its height stays the same.
          </p>
          <label>
            Explore the horizontal lookup
            <select
              value={factor}
              onChange={(event) => setFactor(Number(event.target.value))}
            >
              {factors.map((value) => (
                <option key={value} value={value}>
                  {value} ×
                </option>
              ))}
            </select>
          </label>
          <p>
            First color change at x = 1/{8 * current}. The white corner stays at
            (1, 1).
          </p>
          <button onClick={reset}>Try the prediction again</button>
        </>
      )}
    </section>
  )
}
