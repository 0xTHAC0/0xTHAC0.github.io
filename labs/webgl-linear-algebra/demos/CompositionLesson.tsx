import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import vertex from '../shaders/compose-square.vert?raw'
import './BasisLesson.scss'

const fragment =
  'precision mediump float; void main(){ gl_FragColor = vec4(0.17, 0.37, 0.36, 1.0); }'
const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
const choices = ['(−2, 1)', '(−1, 2)', '(2, 1)']

export function CompositionLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [stretchFirst, setStretchFirst] = useState(false)
  const [step, setStep] = useState(2)
  const [uniform, setUniform] = useState(false)
  const rotate = revealed && step >= (stretchFirst ? 2 : 1)
  const stretch = revealed && step >= (stretchFirst ? 1 : 2)
  const horizontal = stretch ? 2 : 1
  const vertical = uniform ? horizontal : 1
  const positions = corners.map(([x, y]) => {
    if (!rotate) return [horizontal * x, vertical * y]
    return stretchFirst
      ? [-vertical * y, horizontal * x]
      : [-horizontal * y, vertical * x]
  })
  const [x, y] = positions[2]
  const px = (n: number) => 100 + 40 * n
  const py = (n: number) => 100 - 40 * n
  function reset() {
    setRevealed(false)
    setGuess('')
    setStep(2)
    setStretchFirst(false)
    setUniform(false)
  }
  return (
    <section
      className="workbench basis-lesson"
      aria-label="Matrix composition prediction"
    >
      <div className="workbench-graph">
        <div className="basis-plot">
          <UnitSquareCanvas
            vertex={vertex}
            fragment={fragment}
            uniform="controls"
            value={[Number(rotate), horizontal, vertical, Number(stretchFirst)]}
          />
          <svg
            viewBox="0 0 200 200"
            role="img"
            aria-label={'Square with marked corner at (' + x + ', ' + y + ')'}
          >
            {[-2, -1, 0, 1, 2].map((n) => (
              <path
                key={n}
                d={`M${px(n)} 0v200 M0 ${py(n)}h200`}
                stroke={n === 0 ? '#83939b' : '#74828b'}
                opacity={n === 0 ? 1 : 0.25}
                strokeWidth=".7"
              />
            ))}
            <rect
              x="100"
              y="60"
              width="40"
              height="40"
              stroke="#b6c2c5"
              fill="none"
              strokeDasharray="2 3"
            />
            <polygon
              points={positions.map(([u, v]) => px(u) + ',' + py(v)).join(' ')}
              fill="none"
              stroke="#90e7d4"
            />
            <circle cx={px(x)} cy={py(y)} r="3" fill="white" />
            <g fill="#d6dedf" fontSize="8">
              <text x="90" y="111">
                0
              </text>
              <text x="139" y="111">
                1
              </text>
              <text x="92" y="63">
                1
              </text>
              <text x="191" y="111">
                x
              </text>
              <text x="90" y="10">
                y
              </text>
            </g>
          </svg>
        </div>
        <div className="basis-values" aria-live="polite">
          White corner ({x}, {y})
        </div>
      </div>
      <div className="workbench-controls">
        <h2>Where will the white corner land?</h2>
        <p>
          Turn the square 90° counterclockwise around the origin, then double
          every x coordinate. Track the white dot that starts at (1, 1).
        </p>
        {!revealed ? (
          <>
            <fieldset>
              <legend>Your prediction</legend>
              {choices.map((option) => (
                <label key={option} style={{ justifyContent: 'flex-start' }}>
                  <input
                    style={{ flex: 'none' }}
                    type="radio"
                    name="composition-guess"
                    checked={guess === option}
                    onChange={() => setGuess(option)}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <button disabled={!guess} onClick={() => setRevealed(true)}>
              Reveal the corner
            </button>
          </>
        ) : (
          <>
            <p role="status">
              You picked {guess}. The quarter turn sends (1, 1) to (−1, 1).
              Doubling x takes it to (−2, 1).
            </p>
            <fieldset>
              <legend>Compare the paths</legend>
              <label>
                Order{' '}
                <select
                  value={Number(stretchFirst)}
                  onChange={(e) => setStretchFirst(e.target.value === '1')}
                >
                  <option value="0">Rotate then stretch</option>
                  <option value="1">Stretch then rotate</option>
                </select>
              </label>
              <label>
                Show{' '}
                <select
                  value={step}
                  onChange={(e) => setStep(Number(e.target.value))}
                >
                  <option value="0">Starting square</option>
                  <option value="1">After the first transform</option>
                  <option value="2">After both transforms</option>
                </select>
              </label>
              <label>
                Stretch{' '}
                <select
                  value={Number(uniform)}
                  onChange={(e) => setUniform(e.target.value === '1')}
                >
                  <option value="0">Double x</option>
                  <option value="1">Double both axes</option>
                </select>
              </label>
            </fieldset>
            <p>
              {step === 0
                ? 'p'
                : step === 1
                  ? stretchFirst
                    ? 'S × p'
                    : 'R × p'
                  : stretchFirst
                    ? 'R × S × p'
                    : 'S × R × p'}{' '}
              gives ({x}, {y}).
            </p>
            <button onClick={reset}>Try the prediction again</button>
          </>
        )}
      </div>
    </section>
  )
}
