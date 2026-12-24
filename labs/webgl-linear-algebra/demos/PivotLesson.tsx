import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import vertex from '../shaders/pivot-square.vert?raw'
import './BasisLesson.scss'

const fragment =
  'precision mediump float; void main() { gl_FragColor = vec4(0.17, 0.37, 0.36, 1.0); }'
const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
const choices = ['(−1, 1)', '(0, 1)', '(1, 0)']
const plotX = (x: number) => 105 + 60 * x
const plotY = (y: number) => 105 - 60 * y
const format = (n: number) => Number(n.toFixed(2))

export function PivotLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [center, setCenter] = useState(true)
  const [degrees, setDegrees] = useState(0)
  const pivot = center ? 0.5 : 0
  const angle = (degrees * Math.PI) / 180
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const rotated = corners.map(([x, y]) => {
    const dx = x - pivot,
      dy = y - pivot
    return [pivot + c * dx - s * dy, pivot + s * dx + c * dy]
  })
  const [x, y] = rotated[2]
  const coordinate = '(' + format(x) + ', ' + format(y) + ')'
  const radius = 60 * Math.hypot(1 - pivot, 1 - pivot)
  function reset() {
    setGuess('')
    setRevealed(false)
    setCenter(true)
    setDegrees(0)
  }
  return (
    <section
      className="workbench basis-lesson"
      aria-label="Pivot rotation prediction"
    >
      <div className="workbench-graph">
        <div className="basis-plot">
          <UnitSquareCanvas
            vertex={vertex}
            fragment={fragment}
            uniform="pivotAndAngle"
            value={[pivot, pivot, angle]}
          />
          <svg
            viewBox="0 0 210 210"
            role="img"
            aria-label={
              'Square with pivot at (' +
              pivot +
              ', ' +
              pivot +
              ') and marked corner at ' +
              coordinate
            }
          >
            {[-1, 0, 1].map((n) => (
              <path
                key={n}
                d={`M${plotX(n)} 0v210 M0 ${plotY(n)}h210`}
                stroke={n === 0 ? '#83939b' : '#52646a'}
                strokeWidth=".7"
              />
            ))}
            <rect
              x={plotX(0)}
              y={plotY(1)}
              width="60"
              height="60"
              stroke="#bbc8c9"
              fill="none"
              strokeDasharray="2 3"
            />
            <polygon
              points={rotated
                .map(([a, b]) => plotX(a) + ',' + plotY(b))
                .join(' ')}
              stroke="#90e7d4"
              fill="none"
            />
            {degrees > 0 && (
              <path
                d={`M165 45 A${radius} ${radius} 0 0 0 ${plotX(x)} ${plotY(y)}`}
                stroke="#ffb573"
                fill="none"
                strokeDasharray="2 2"
              />
            )}
            <line
              x1={plotX(pivot)}
              y1={plotY(pivot)}
              x2={plotX(x)}
              y2={plotY(y)}
              stroke="#ffb573"
            />
            <circle
              cx={plotX(pivot)}
              cy={plotY(pivot)}
              r="3"
              stroke="#ffb573"
              fill="#152025"
            />
            <circle cx={plotX(x)} cy={plotY(y)} r="3" fill="white" />
            <g fill="#d6dedf" fontSize="8">
              <text x="96" y="116">
                0
              </text>
              <text x="163" y="116">
                1
              </text>
              <text x="96" y="48">
                1
              </text>
              <text x="200" y="116">
                x
              </text>
              <text x="94" y="9">
                y
              </text>
            </g>
          </svg>
        </div>
        <div className="basis-values" aria-live="polite">
          White corner {coordinate}
        </div>
      </div>
      <div className="workbench-controls">
        <h2>Where does the white corner land?</h2>
        <p>
          {revealed
            ? 'The orange ring marks the pivot. Switch pivots at the same angle to compare the paths.'
            : 'The orange ring pins the center. Picture a 90° counterclockwise turn from the white corner at (1, 1).'}
        </p>
        {!revealed ? (
          <>
            <fieldset>
              <legend>Your prediction</legend>
              {choices.map((option) => (
                <label key={option}>
                  <input
                    style={{ flex: 'none' }}
                    type="radio"
                    name="pivot-corner"
                    checked={option === guess}
                    onChange={() => setGuess(option)}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <button
              disabled={!guess}
              onClick={() => {
                setDegrees(90)
                setRevealed(true)
              }}
            >
              Reveal the corner
            </button>
          </>
        ) : (
          <>
            <p role="status">
              You picked {guess}. Around the center, the quarter turn carries
              the white dot to (0, 1), the old top-left corner.
            </p>
            <fieldset>
              <legend>Compare the pivots</legend>
              <label>
                Pivot{' '}
                <select
                  value={center ? 'center' : 'origin'}
                  onChange={(e) => setCenter(e.target.value === 'center')}
                >
                  <option value="center">Center (0.5, 0.5)</option>
                  <option value="origin">Origin (0, 0)</option>
                </select>
              </label>
              <label>
                Angle{' '}
                <input
                  type="range"
                  min="0"
                  max="90"
                  value={degrees}
                  aria-valuetext={degrees + ' degrees'}
                  onChange={(e) => setDegrees(Number(e.target.value))}
                />
                <output>{degrees}°</output>
              </label>
            </fieldset>
            <button onClick={reset}>Try the prediction again</button>
          </>
        )}
      </div>
    </section>
  )
}
