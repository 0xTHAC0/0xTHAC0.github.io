import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { Geometry, Mesh, Program, Renderer } from 'ogl'
import './BasisLesson.scss'

type Point = [number, number]
type Arrow = 'right' | 'up'
type Basis = Record<Arrow, Point>
const identity: Basis = { right: [1, 0], up: [0, 1] }
const shear: Basis = { right: [1, 0], up: [0.5, 1] }
const challenge: Basis = { right: [1, -0.5], up: [0, 1] }
const arrows: Arrow[] = ['right', 'up']
const colors = { right: '#ffb573', up: '#90e7d4' }
const extent = 2.5
const size = 400
const unit = size / (2 * extent)
const sx = (x: number) => size / 2 + unit * x
const sy = (y: number) => size / 2 - unit * y
const format = ([x, y]: Point) => '(' + x + ', ' + y + ')'
const snap = (n: number, limit: number) =>
  Math.round(20 * Math.max(-limit, Math.min(limit, n))) / 20

function ShaderSquare({ right, up }: Basis) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{
    program: Program
    mesh: Mesh
    renderer: Renderer
  } | null>(null)
  useEffect(() => {
    if (
      !canvas.current ||
      !canvas.current.getContext('webgl', { alpha: true, antialias: true })
    )
      return
    const renderer = new Renderer({
      canvas: canvas.current,
      width: 800,
      height: 800,
      webgl: 1,
      alpha: true,
      antialias: true,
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
        uniform vec2 right, up;
        uniform float extent;
        void main() {
          vec2 point = mat2(right, up) * position;
          gl_Position = vec4(point / extent, 0.0, 1.0);
        }`,
      fragment:
        'precision mediump float; void main() { gl_FragColor = vec4(0.17, 0.37, 0.36, 1.0); }',
      uniforms: {
        right: { value: identity.right },
        up: { value: identity.up },
        extent: { value: extent },
      },
      cullFace: null,
    })
    scene.current = {
      renderer,
      program,
      mesh: new Mesh(gl, { geometry, program }),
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
    current.program.uniforms.right.value = right
    current.program.uniforms.up.value = up
    current.renderer.render({ scene: current.mesh, frustumCull: false })
  }, [right, up])
  return <canvas ref={canvas} aria-hidden="true" />
}

export function BasisLesson() {
  const id = useId()
  const [basis, setBasis] = useState<Basis>(shear)
  const [guess, setGuess] = useState<Point | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [second, setSecond] = useState(false)
  const [control, setControl] = useState<Arrow>('up')
  const drag = useRef<Arrow | null>(null)
  const exploring = revealed && !second
  const corner: Point = second
    ? basis.up
    : [
        snap(basis.right[0] + basis.up[0], extent),
        snap(basis.right[1] + basis.up[1], extent),
      ]
  const drawn = revealed ? basis : identity
  const vertices: Point[] = [
    [0, 0],
    drawn.right,
    [drawn.right[0] + drawn.up[0], drawn.right[1] + drawn.up[1]],
    drawn.up,
  ]
  const target = revealed ? corner : vertices[second ? 3 : 2]
  function restart(next: boolean) {
    setBasis(next ? challenge : shear)
    setSecond(next)
    setGuess(null)
    setRevealed(false)
    drag.current = null
  }
  function move(event: PointerEvent<SVGSVGElement>, arrow: Arrow | null) {
    const rect = event.currentTarget.getBoundingClientRect()
    const limit = arrow ? 1.2 : extent
    const point: Point = [
      snap(
        (((event.clientX - rect.left) / rect.width) * 2 - 1) * extent,
        limit,
      ),
      snap(
        (1 - ((event.clientY - rect.top) / rect.height) * 2) * extent,
        limit,
      ),
    ]
    if (arrow) setBasis((previous) => ({ ...previous, [arrow]: point }))
    else setGuess(point)
  }
  function pointerDown(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary) return
    const arrow = (event.target as Element)
      .closest('[data-arrow]')
      ?.getAttribute('data-arrow') as Arrow | null
    if (revealed && !(exploring && arrow)) return
    drag.current = exploring ? arrow : null
    if (drag.current) setControl(drag.current)
    event.currentTarget.setPointerCapture(event.pointerId)
    move(event, drag.current)
  }
  const editable = exploring ? basis[control] : (guess ?? [0, 0])
  return (
    <section
      className="workbench basis-lesson"
      aria-label="Basis vector experiment"
    >
      <div className="workbench-graph">
        <div className="basis-plot">
          <ShaderSquare {...drawn} />
          <svg
            viewBox="0 0 400 400"
            aria-label="Coordinate grid with basis arrows, original square and marked corner"
            onPointerDown={pointerDown}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                move(e, drag.current)
            }}
          >
            <defs>
              <pattern
                id={id + 'grid'}
                patternUnits="userSpaceOnUse"
                width={unit / 2}
                height={unit / 2}
              >
                <path
                  d="M40 0H0V40"
                  fill="none"
                  stroke="#a9b9c3"
                  opacity=".24"
                />
              </pattern>
              {arrows.map((a) => (
                <marker
                  key={a}
                  id={id + a}
                  markerWidth="5"
                  markerHeight="5"
                  refX="4"
                  refY="2.5"
                  orient="auto"
                >
                  <path d="M0 0L5 2.5 0 5Z" fill={colors[a]} />
                </marker>
              ))}
            </defs>
            <rect width={size} height={size} fill={'url(#' + id + 'grid)'} />
            <path d="M0 200H400 M200 0V400" stroke="#888f9d" />
            <g fill="#becad2" fontSize="12">
              <text x="186" y="217">
                0
              </text>
              <text x="277" y="217">
                1
              </text>
              <text x="187" y="124">
                1
              </text>
              <text x="385" y="217">
                x
              </text>
              <text x="186" y="17">
                y
              </text>
            </g>
            <polygon
              points={vertices.map(([x, y]) => sx(x) + ',' + sy(y)).join(' ')}
              fill="none"
              stroke="#c1eae1"
              strokeWidth="2"
            />
            <rect
              x="200"
              y="120"
              width="80"
              height="80"
              fill="none"
              stroke="#fff"
              strokeDasharray="3 5"
            />
            {arrows.map((a) => (
              <g
                key={a}
                data-arrow={a}
                style={{ cursor: exploring ? 'grab' : undefined }}
              >
                <line
                  x1={sx(0)}
                  y1={sy(0)}
                  x2={sx(basis[a][0])}
                  y2={sy(basis[a][1])}
                  stroke={colors[a]}
                  strokeWidth="3"
                  markerEnd={'url(#' + id + a + ')'}
                />
                <circle
                  cx={sx(basis[a][0])}
                  cy={sy(basis[a][1])}
                  r="14"
                  fill="transparent"
                />
              </g>
            ))}
            <g pointerEvents="none">
              <circle
                cx={sx(target[0])}
                cy={sy(target[1])}
                r="4.5"
                fill="white"
              />
              {guess && (
                <circle
                  cx={sx(guess[0])}
                  cy={sy(guess[1])}
                  r="8"
                  fill="none"
                  stroke="#ffe76d"
                  strokeWidth="2.5"
                />
              )}
            </g>
          </svg>
        </div>
        <div className="basis-values">
          {arrows.map((a) => (
            <span key={a} style={{ color: colors[a] }}>
              {a} {format(basis[a])}
            </span>
          ))}
        </div>
      </div>
      <div className="workbench-controls">
        <h2>
          {second
            ? 'Try the top-left corner'
            : 'Where will the top-right corner land?'}
        </h2>
        <p>
          {revealed
            ? exploring
              ? 'Drag either arrowhead to explore. The ring keeps your original guess.'
              : 'Only the right arrow changed. This corner takes zero steps along it.'
            : 'The dotted square shows the starting shape. Place your guess using the grid or the sliders.'}
        </p>
        {(!revealed || exploring) && (
          <fieldset>
            <legend>{exploring ? 'Adjust an arrow' : 'Your prediction'}</legend>
            {exploring && (
              <select
                aria-label="Arrow to adjust"
                value={control}
                onChange={(e) => setControl(e.target.value as Arrow)}
              >
                <option value="up">Up arrow</option>
                <option value="right">Right arrow</option>
              </select>
            )}
            {['x', 'y'].map((axis, i) => (
              <label key={axis}>
                {axis}
                <input
                  aria-label={(exploring ? control : 'Prediction') + ' ' + axis}
                  type="range"
                  min={exploring ? -1.2 : -extent}
                  max={exploring ? 1.2 : extent}
                  step=".05"
                  value={editable[i]}
                  onChange={(e) => {
                    const next: Point = [editable[0], editable[1]]
                    next[i] = Number(e.target.value)
                    if (exploring) setBasis({ ...basis, [control]: next })
                    else setGuess(next)
                  }}
                />
                <output>{editable[i].toFixed(2)}</output>
              </label>
            ))}
          </fieldset>
        )}
        <div aria-live="polite">
          {revealed && guess && (
            <p>
              Guess {format(guess)} · Corner {format(corner)}
              <br />
              {second ? '0 × right + 1 × up' : '1 × right + 1 × up'}
            </p>
          )}
        </div>
        {!revealed ? (
          <button disabled={!guess} onClick={() => setRevealed(true)}>
            Reveal the corner
          </button>
        ) : (
          <div className="basis-actions">
            {!second && (
              <button onClick={() => restart(true)}>
                Try a different corner
              </button>
            )}
            <button onClick={() => restart(false)}>Start again</button>
          </div>
        )}
      </div>
    </section>
  )
}
