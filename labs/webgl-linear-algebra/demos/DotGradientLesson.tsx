import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import gradient from '../shaders/dot-gradient.frag?raw'
import './BasisLesson.scss'
import './DotGradientLesson.scss'

export function DotGradientLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [angle, setAngle] = useState(0)
  const radians = (angle * Math.PI) / 180
  const x = Math.cos(radians)
  const y = Math.sin(radians)
  function reset() {
    setGuess('')
    setAngle(0)
    setRevealed(false)
  }
  return (
    <section
      className="workbench basis-lesson dot-lesson"
      aria-label="Gradient prediction"
    >
      <div className="workbench-graph">
        <div
          className="dot-square"
          role="img"
          aria-label={
            'Gradient with direction arrow at ' +
            angle +
            ' degrees and the top-right corner marked.'
          }
          style={{
            backgroundImage:
              'linear-gradient(' + (90 - angle) + 'deg, #142126, #adf5d6)',
          }}
        >
          <UnitSquareCanvas
            fragment={gradient}
            uniform="direction"
            value={[x, y]}
          />
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <g
              transform={'rotate(' + -angle + ' 50 50)'}
              fill="#ffb573"
              stroke="#1b2526"
              strokeWidth=".8"
            >
              <path d="M49 48.8H72V46L80 50 72 54V51.2H49Z" />
              <circle cx="50" cy="50" r="1.9" />
            </g>
          </svg>
          <span className="dot-corner" />
        </div>
        <div className="basis-values">
          <span>{angle}°</span>
          <span>
            direction ({Number(x.toFixed(2))}, {Number(y.toFixed(2))})
          </span>
        </div>
      </div>
      <div className="workbench-controls">
        <h2>Which edge gets brightest?</h2>
        <p>
          The arrow starts pointing right. Imagine turning it a quarter turn
          counterclockwise. Where will the brightest strip land?
        </p>
        {!revealed ? (
          <>
            <fieldset>
              <legend>Your prediction</legend>
              <div className="dot-options">
                {['Right', 'Top', 'Left', 'Bottom'].map((edge) => (
                  <label key={edge}>
                    <input
                      type="radio"
                      name="bright-edge"
                      checked={guess === edge}
                      onChange={() => setGuess(edge)}
                    />
                    {edge}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              disabled={!guess}
              onClick={() => {
                setAngle(90)
                setRevealed(true)
              }}
            >
              Reveal the gradient
            </button>
          </>
        ) : (
          <>
            <p role="status">
              Your prediction was {guess.toLowerCase()}. At 90°, the top edge is
              brightest because every point on it projects equally far up the
              arrow.
            </p>
            <label>
              Rotate the arrow{' '}
              <input
                type="range"
                min="0"
                max="360"
                step="1"
                value={angle}
                aria-valuetext={angle + ' degrees'}
                onChange={(e) => setAngle(Number(e.target.value))}
              />
            </label>
            <p>
              Try 45°. Follow a stripe of constant brightness across the square.
            </p>
            <button onClick={reset}>Try the prediction again</button>
          </>
        )}
      </div>
    </section>
  )
}
