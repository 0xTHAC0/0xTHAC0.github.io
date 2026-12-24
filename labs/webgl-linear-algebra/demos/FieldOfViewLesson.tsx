import { useState } from 'react'
import { ProjectedSquare } from './ProjectedSquare'
import vertex from '../shaders/camera-square.vert?raw'

const predictions = ['Nearer the center', 'At the same spot', 'Farther from the center']
const distance = 4

export function FieldOfViewLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [angle, setAngle] = useState(90)
  const focalScale = 1 / Math.tan(angle * Math.PI / 360)
  const ndc = focalScale / distance
  const coordinate = Number(ndc.toFixed(3))

  function reset() {
    setGuess('')
    setRevealed(false)
    setAngle(90)
  }

  return (
    <section className="workbench fov-lab" aria-label="Field of view experiment">
      <ProjectedSquare vertex={vertex} uniform="camera" value={[distance, angle, 1]}
        ndc={ndc} reference={0.25} referenceLabel="Outline at 90°" showLabel={revealed} />
      <div className="workbench-controls perspective-controls">
        <h2>{revealed ? 'Explore the viewing angle' : 'Predict the corner'}</h2>
        {revealed ? (
          <>
            <p role="status">You chose “{guess}”. At 120° the corner lands nearer the center, at about (0.144, 0.144).</p>
            <label>
              Vertical field of view <output>{angle}°</output>
              <input type="range" min="30" max="120" step="1" value={angle}
                aria-valuetext={angle + ' degrees'}
                onChange={(event) => setAngle(Number(event.target.value))} />
            </label>
            <dl>
              <dt>Focal scale · 1 / tan(half-angle)</dt><dd>{Number(focalScale.toFixed(3))}</dd>
              <dt>Clip-space w · fixed distance</dt><dd>{distance}</dd>
              <dt>Corner after division</dt><dd>({coordinate}, {coordinate})</dd>
            </dl>
            <button onClick={reset}>Reset prediction</button>
          </>
        ) : (
          <>
            <p>At 90° the corner is at (0.25, 0.25). Open the field of view to 120° while the square stays 4 units away.</p>
            <fieldset>
              <legend>Where will the white corner land?</legend>
              {predictions.map((option) => (
                <label key={option}>
                  <input type="radio" name="fov-guess" checked={guess === option}
                    onChange={() => setGuess(option)} />
                  {option}
                </label>
              ))}
            </fieldset>
            <button disabled={!guess} onClick={() => { setAngle(120); setRevealed(true) }}>
              Reveal the corner
            </button>
          </>
        )}
      </div>
    </section>
  )
}
