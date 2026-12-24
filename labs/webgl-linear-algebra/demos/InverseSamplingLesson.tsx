import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import checkerFragment from '../shaders/inverse-checker.frag?raw'
import './BasisLesson.scss'
import './InverseSamplingLesson.scss'

const factors = [0.25, 0.5, 1, 2]
const predictions = ['4 columns', '8 columns', '16 columns']

function CheckerSquare({ factor }: { factor: number }) {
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
      <UnitSquareCanvas
        fragment={checkerFragment}
        uniform="inverseScale"
        value={[factor, 0, 0, 1]}
      />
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
      className="workbench basis-lesson inverse-lesson"
      aria-label="Checkerboard prediction"
    >
      <div className="workbench-graph">
        <CheckerSquare factor={current} />
        <div className="basis-values" aria-live="polite">
          <span>x lookup × {current}</span>
          <span>{8 * current} columns · 8 rows</span>
        </div>
      </div>
      <div className="workbench-controls">
        <h2>How many columns will fit?</h2>
        <p>
          The square starts with eight checks across. Predict what happens when
          the shader samples at half the horizontal coordinate.
        </p>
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
              First color change at x = 1/{8 * current}. The white corner stays
              at (1, 1).
            </p>
            <button onClick={reset}>Try the prediction again</button>
          </>
        )}
      </div>
    </section>
  )
}
