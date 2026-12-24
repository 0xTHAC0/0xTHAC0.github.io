import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import vertex from '../shaders/perspective-square.vert?raw'
import fragment from '../shaders/perspective-square.frag?raw'
import './PerspectiveLesson.css'

const predictions = ['(0.5, 0.5)', '(1, 1)', '(2, 2)']

export function PerspectiveLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [w, setW] = useState(1)
  const ndc = 1 / w
  const coordinate = Number(ndc.toFixed(3))
  function reset() {
    setGuess('')
    setRevealed(false)
    setW(1)
  }
  return (
    <section
      className="workbench perspective-lab"
      aria-label="Perspective division experiment"
    >
      <div
        className="workbench-graph perspective-graph"
        role="img"
        aria-label={`Normalized device coordinates. White corner at (${coordinate}, ${coordinate}).`}
      >
        <div className="perspective-viewport">
          <UnitSquareCanvas
            vertex={vertex}
            fragment={fragment}
            uniform="clipW"
            value={w}
          />
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <path
              d="M0 100H200 M100 0V200"
              stroke="#708b8c"
              strokeWidth=".65"
            />
            <rect
              x="100"
              y="0"
              width="100"
              height="100"
              fill="none"
              stroke="#ffbd83"
              strokeDasharray="2 3"
              strokeWidth=".9"
            />
            <g fill="#c2d8d7" fontSize="7">
              <text x="90" y="110">
                0
              </text>
              <text x="186" y="111">
                1 x
              </text>
              <text x="88" y="8">
                1
              </text>
              <text x="88" y="17">
                y
              </text>
            </g>
            <line
              x1="100"
              y1="100"
              x2={100 + 100 * ndc}
              y2={100 - 100 * ndc}
              stroke="#b5e3d7"
              strokeWidth=".75"
            />
            {revealed && w >= 1.5 && (
              <text
                x={105 + 100 * ndc}
                y={95 - 100 * ndc}
                fill="#e4f7ee"
                fontSize="6"
                fontFamily="monospace"
              >
                ({coordinate}, {coordinate})
              </text>
            )}
            <circle
              cx={100 + 100 * ndc}
              cy={100 - 100 * ndc}
              r="3.3"
              fill="white"
              stroke="#16312f"
              strokeWidth="1"
            />
          </svg>
        </div>
        <div className="perspective-key">
          <span>Current square</span>
          <span>Outline at w = 1</span>
        </div>
      </div>
      <div className="workbench-controls perspective-controls">
        <h2>{revealed ? 'Follow the white corner' : 'Predict the corner'}</h2>
        {revealed ? (
          <>
            <p role="status">
              You chose {guess}. At w = 2, the corner lands at (0.5, 0.5).
            </p>
            <label>
              Clip-space w <output>{w}</output>
              <input
                type="range"
                min="1"
                max="4"
                step=".25"
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
              />
            </label>
            <dl>
              <dt>Clip position (x, y, z, w)</dt>
              <dd>(1, 1, 0, {w})</dd>
              <dt>After division (x/w, y/w)</dt>
              <dd>
                ({coordinate}, {coordinate})
              </dd>
            </dl>
            <button onClick={reset}>Reset prediction</button>
          </>
        ) : (
          <>
            <p>
              The corner starts at (1, 1). Double only clip-space w from 1 to 2.
              Where will the dot appear?
            </p>
            <fieldset>
              <legend>Choose its normalized coordinates</legend>
              {predictions.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="ndc-guess"
                    checked={guess === option}
                    onChange={() => setGuess(option)}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <button
              disabled={!guess}
              onClick={() => {
                setW(2)
                setRevealed(true)
              }}
            >
              Reveal the corner
            </button>
          </>
        )}
      </div>
    </section>
  )
}
