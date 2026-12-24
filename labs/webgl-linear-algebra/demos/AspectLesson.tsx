import { useState } from 'react'
import { UnitSquareCanvas } from './UnitSquareCanvas'
import vertex from '../shaders/camera-square.vert?raw'
import fragment from '../shaders/perspective-square.frag?raw'
import './PerspectiveLesson.css'

const choices = ['Both coordinates halve', 'Only x halves', 'Only y halves']
const distance = 4
const verticalFov = 120
const ndcY = 1 / (distance * Math.tan(verticalFov * Math.PI / 360))

export function AspectLesson() {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [aspect, setAspect] = useState(1)
  const corner = '(' + (ndcY / aspect).toFixed(3) + ', ' + ndcY.toFixed(3) + ')'
  // At fixed height, the corner's offset from the center is constant in pixels.
  const centerX = 160 * aspect
  const offset = 160 * ndcY

  function reset() {
    setAspect(1)
    setGuess('')
    setRevealed(false)
  }

  return (
    <section className="workbench aspect-lab" aria-label="Aspect ratio experiment">
      <div className="workbench-graph">
        <div className="aspect-stage">
          <div className="perspective-viewport aspect-viewport"
            style={{ width: (aspect * 50) + '%', aspectRatio: aspect }}
            role="img" aria-label={'Viewport ' + aspect + ' to 1. White corner at ' + corner}>
            <UnitSquareCanvas vertex={vertex} fragment={fragment} uniform="camera"
              value={[distance, verticalFov, aspect]} aspect={aspect} />
            <svg viewBox={'0 0 ' + (320 * aspect) + ' 320'} aria-hidden="true">
              <path d={'M0 160H' + (320 * aspect) + ' M' + centerX + ' 0V320'} stroke="#708b8c" />
              <rect x={centerX - 159} y="1" width="318" height="318" fill="none" stroke="#ffbd83" strokeDasharray="5 4" />
              <circle cx={centerX + offset} cy={160 - offset} r="4" fill="white" />
            </svg>
          </div>
        </div>
        <div className="perspective-key"><span>Current square</span><span>Original 1:1 viewport</span></div>
      </div>
      <div className="workbench-controls perspective-controls">
        <h2>{revealed ? 'Explore the viewport width' : 'Predict the corner'}</h2>
        {revealed ? (
          <>
            <p role="status">You chose “{guess}”. At 2:1 only x halves. The corner lands at (0.072, 0.144), rounded.</p>
            <label>
              Width / height <output>{aspect}:1</output>
              <input type="range" min="1" max="2" step="0.125" value={aspect}
                aria-valuetext={aspect + ' to 1'} onChange={(event) => setAspect(Number(event.target.value))} />
            </label>
            <dl>
              <dt>Vertical field of view · camera distance</dt><dd>120° · 4 units</dd>
              <dt>Corner in normalized device coordinates</dt><dd>{corner}</dd>
            </dl>
            <button onClick={reset}>Reset prediction</button>
          </>
        ) : (
          <>
            <p>The corner starts at (0.144, 0.144). Double the viewport width while keeping its height fixed.</p>
            <fieldset>
              <legend>Which normalized coordinates change?</legend>
              {choices.map((choice) => (
                <label key={choice}>
                  <input type="radio" name="aspect-guess" checked={guess === choice} onChange={() => setGuess(choice)} />
                  {choice}
                </label>
              ))}
            </fieldset>
            <button disabled={!guess} onClick={() => { setAspect(2); setRevealed(true) }}>
              Reveal the corner
            </button>
          </>
        )}
      </div>
    </section>
  )
}
