import { UnitSquareCanvas } from './UnitSquareCanvas'
import fragment from '../shaders/perspective-square.frag?raw'
import './PerspectiveLesson.css'

export function ProjectedSquare({
  vertex, uniform, value, ndc, reference, referenceLabel, showLabel,
}: {
  vertex: string
  uniform: string
  value: number | number[]
  ndc: number
  reference: number
  referenceLabel: string
  showLabel: boolean
}) {
  const coordinate = Number(ndc.toFixed(3))
  return (
    <div
      className="workbench-graph perspective-graph"
      role="img"
      aria-label={`Normalized device coordinates. White corner at (${coordinate}, ${coordinate}).`}
    >
      <div className="perspective-viewport">
        <UnitSquareCanvas
          vertex={vertex}
          fragment={fragment}
          uniform={uniform}
          value={value}
        />
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path
            d="M0 100H200 M100 0V200"
            stroke="#708b8c"
            strokeWidth=".65"
          />
          <rect
            x="100"
            y={100 - 100 * reference}
            width={100 * reference}
            height={100 * reference}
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
          {showLabel && ndc <= 2 / 3 && (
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
        <span>{referenceLabel}</span>
      </div>
    </div>
  )
}
