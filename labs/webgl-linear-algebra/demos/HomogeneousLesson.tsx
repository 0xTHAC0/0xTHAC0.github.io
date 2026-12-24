import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import vertex from '../shaders/homogeneous-square.vert?raw'
import fragment from '../shaders/homogeneous-square.frag?raw'
import './BasisLesson.scss'

const choices = ['Only the corner', 'Only the direction', 'Both']
const px = (n: number) => 100 + 40 * n
const py = (n: number) => 100 - 40 * n

export function HomogeneousLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [tx, setTx] = useState(1)
  const [ty, setTy] = useState(-1)
  const [attached, setAttached] = useState(false)
  const dx = revealed ? tx : 0
  const dy = revealed ? ty : 0
  const corner = '(' + (1 + dx) + ', ' + (1 + dy) + ')'
  function reset() {
    setRevealed(false)
    setGuess('')
    setTx(1)
    setTy(-1)
    setAttached(false)
  }
  return (
    <section
      className="workbench basis-lesson"
      aria-label="Homogeneous coordinate prediction"
    >
      <div className="workbench-graph">
        <div className="basis-plot">
          <UnitSquareCanvas
            vertex={vertex}
            fragment={fragment}
            uniform="controls"
            value={[dx, dy, Number(attached)]}
          />
          <svg
            viewBox="0 0 200 200"
            role="img"
            aria-label={
              'Corner ' +
              corner +
              ', direction (1, 1), arrow tail ' +
              (attached ? 'at the square’s bottom-left' : 'pinned to the grid')
            }
          >
            {[-2, -1, 0, 1, 2].map((n) => (
              <path
                key={n}
                d={`M${px(n)} 0v200 M0 ${py(n)}h200`}
                stroke="#93a8ae"
                opacity={n === 0 ? 0.55 : 0.2}
                strokeWidth=".6"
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
            <g fill="#d6dedf" fontSize="8">
              <text x="91" y="110">
                0
              </text>
              <text x="138" y="110">
                1
              </text>
              <text x="91" y="62">
                1
              </text>
              <text x="191" y="110">
                x
              </text>
              <text x="90" y="10">
                y
              </text>
            </g>
          </svg>
        </div>
        <div className="basis-values" aria-live="polite">
          <span>Corner {corner}</span>
          <span>Direction (1, 1)</span>
        </div>
      </div>
      <div className="workbench-controls">
        <h2>Which pair of numbers changes?</h2>
        <p>
          The white corner sits at (1, 1). The orange arrow means one step right
          and one step up. Translate one unit right and one down.
        </p>
        {!revealed ? (
          <>
            <fieldset>
              <legend>Your prediction</legend>
              {choices.map((choice) => (
                <label key={choice}>
                  <input
                    style={{ flex: 'none' }}
                    type="radio"
                    name="homogeneous-guess"
                    checked={guess === choice}
                    onChange={() => setGuess(choice)}
                  />
                  {choice}
                </label>
              ))}
            </fieldset>
            <button disabled={!guess} onClick={() => setRevealed(true)}>
              Reveal the translation
            </button>
          </>
        ) : (
          <>
            <p role="status">
              You picked “{guess}”. In the first move the corner landed at (2,
              0). The arrow still spanned (1, 1).
            </p>
            <fieldset>
              <legend>Explore the translation</legend>
              <label>
                Horizontal{' '}
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step=".25"
                  value={tx}
                  onChange={(e) => setTx(Number(e.target.value))}
                />
                <output>{tx}</output>
              </label>
              <label>
                Vertical{' '}
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step=".25"
                  value={ty}
                  onChange={(e) => setTy(Number(e.target.value))}
                />
                <output>{ty}</output>
              </label>
              <label>
                Arrow tail{' '}
                <select
                  value={attached ? 'square' : 'grid'}
                  onChange={(e) => setAttached(e.target.value === 'square')}
                >
                  <option value="grid">Pinned to grid</option>
                  <option value="square">On square</option>
                </select>
              </label>
            </fieldset>
            <button onClick={reset}>Try the prediction again</button>
          </>
        )}
      </div>
    </section>
  )
}
