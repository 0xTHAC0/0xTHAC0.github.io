import { useState } from 'react'
import { ProjectedSquare } from './ProjectedSquare'
import vertex from '../shaders/camera-square.vert?raw'

const predictions = ['(0.5, 0.5)', '(0.25, 0.25)', '(1, 1)']

export function ProjectionLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [distance, setDistance] = useState(2)
  const ndc = 1 / distance
  const coordinate = Number(ndc.toFixed(3))

  function reset() {
    setGuess('')
    setRevealed(false)
    setDistance(2)
  }

  return (
    <section className="workbench projection-lab" aria-label="Perspective projection experiment">
      <ProjectedSquare
        vertex={vertex}
        uniform="distanceToCamera"
        value={distance}
        ndc={ndc}
        reference={0.5}
        referenceLabel="Outline at 2 units"
        showLabel={revealed}
      />
      <div className="workbench-controls perspective-controls">
        <h2>{revealed ? 'Move the square in depth' : 'Predict the corner'}</h2>
        {revealed ? (
          <>
            <p role="status">You chose {guess}. At 4 units the corner lands at (0.25, 0.25).</p>
            <label>
              Distance from camera <output>{distance} units</output>
              <input type="range" min="1" max="8" step=".25" value={distance}
                onChange={(event) => setDistance(Number(event.target.value))} />
            </label>
            <dl>
              <dt>Corner in view space (x, y, z)</dt><dd>(1, 1, −{distance})</dd>
              <dt>Clip-space w = −view z</dt><dd>{distance}</dd>
              <dt>Corner after division (x/w, y/w)</dt><dd>({coordinate}, {coordinate})</dd>
            </dl>
            <button onClick={reset}>Reset prediction</button>
          </>
        ) : (
          <>
            <p>At 2 units the corner appears at (0.5, 0.5). Slide the square straight back to 4 units. Where will the white dot land?</p>
            <fieldset>
              <legend>Choose its normalized coordinates</legend>
              {predictions.map((option) => (
                <label key={option}>
                  <input type="radio" name="projection-guess" checked={guess === option}
                    onChange={() => setGuess(option)} />
                  {option}
                </label>
              ))}
            </fieldset>
            <button disabled={!guess} onClick={() => { setDistance(4); setRevealed(true) }}>
              Reveal the corner
            </button>
          </>
        )}
      </div>
    </section>
  )
}
