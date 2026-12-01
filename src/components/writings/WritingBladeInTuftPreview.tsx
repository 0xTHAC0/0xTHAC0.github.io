import { useId, useState } from 'react'

type BladeControls = {
  fullness: number
  tipTaper: number
  width: number
  curl: number
  brightness: number
}

const defaults: BladeControls = {
  fullness: 0.7,
  tipTaper: 0.73,
  width: 0.88,
  curl: 0.38,
  brightness: 0.92,
}

const controls: Array<[keyof BladeControls, string, number, number, number]> = [
  ['fullness', 'Fullness', 0.25, 1.1, 0.01],
  ['tipTaper', 'Tip taper', 0.5, 0.92, 0.01],
  ['width', 'Width', 0.55, 1.65, 0.01],
  ['curl', 'Curl', 0, 1.8, 0.01],
  ['brightness', 'Brightness', 0.65, 1.45, 0.01],
]

function bladePath(angle: number, index: number, settings: BladeControls) {
  const rad = (angle * Math.PI) / 180
  const sx = 190 + Math.cos(rad) * (index % 2 ? 7 : -5)
  const sy = 245 + Math.sin(rad) * 3
  const length = 124 + (index % 3) * 16
  const ux = Math.cos(rad - Math.PI / 2)
  const uy = Math.sin(rad - Math.PI / 2)
  const nx = -uy
  const ny = ux
  const broadAt = Math.pow(0.55, settings.fullness) * 33 * settings.width
  const tipX = sx + ux * length + nx * settings.curl * 26
  const tipY = sy + uy * length + ny * settings.curl * 26
  const midX = sx + ux * length * 0.48 + nx * settings.curl * 8
  const midY = sy + uy * length * 0.48 + ny * settings.curl * 8
  const spread = broadAt * (0.68 + (1 - settings.tipTaper) * 0.45)
  return `M ${sx} ${sy} C ${sx + nx * spread} ${sy + ny * spread}, ${midX + nx * spread * 0.6} ${midY + ny * spread * 0.6}, ${tipX} ${tipY} C ${midX - nx * spread * 0.56} ${midY - ny * spread * 0.56}, ${sx - nx * spread} ${sy - ny * spread}, ${sx} ${sy} Z`
}

export function WritingBladeInTuftPreview() {
  const [settings, setSettings] = useState(defaults)
  const gradientId = useId().replace(/:/g, '')
  const update = (key: keyof BladeControls, value: string) => {
    setSettings((current) => ({ ...current, [key]: Number(value) }))
  }
  const brightness = settings.brightness
  const bladeAngles = [-70, -47, -24, 3, 29, 53, 78]

  return (
    <figure className="writing-generative-play-preview" style={{ background: '#081208', padding: '1rem', borderRadius: 12 }}>
      <figcaption className="writing-generative-play-preview__caption" style={{ fontSize: '0.48rem', letterSpacing: '0.06em', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
        Tune the blade profile and pigment ramp.
      </figcaption>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(190px, 0.35fr)', gap: '1rem', alignItems: 'center' }}>
        <svg viewBox="0 0 440 300" role="img" aria-label="A procedural grass blade and its tuft siblings" style={{ width: '100%', minHeight: 290, background: 'radial-gradient(circle at 45% 80%, #173314 0, #081208 68%)', borderRadius: 10 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="1" x2="0.35" y2="0">
              <stop offset="0%" stopColor="#315d2d" />
              <stop offset="48%" stopColor="#9dd95d" />
              <stop offset="100%" stopColor="#d3dd70" />
            </linearGradient>
          </defs>
          <circle cx="190" cy="245" r="9" fill="#122313" stroke="#6a9d45" strokeWidth="1" />
          {bladeAngles.map((angle, index) => (
            <path key={angle} d={bladePath(angle, index, settings)} fill={`url(#${gradientId})`} opacity={index === 3 ? 1 : 0.68} style={{ filter: `brightness(${brightness})` }} />
          ))}
          <path d={bladePath(3, 3, settings)} fill="none" stroke="#eaff9b" strokeWidth="1.3" opacity="0.75" />
          <text x="205" y="262" fill="#b7d59a" fontSize="11">shared tuft centre</text>
          <text x="290" y="75" fill="#dcebb7" fontSize="11">tip pigment</text>
          <text x="249" y="150" fill="#dcebb7" fontSize="11">mid-leaf pigment</text>
          <text x="202" y="228" fill="#dcebb7" fontSize="11">root pigment</text>
        </svg>
        <div style={{ display: 'grid', gap: 10, color: '#e6f2d5', fontSize: 12 }}>
          {controls.map(([key, label, min, max, step]) => (
            <label key={key} style={{ display: 'grid', gap: 4 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between' }}>{label}<output>{settings[key].toFixed(2)}</output></span>
              <input aria-label={label} type="range" min={min} max={max} step={step} value={settings[key]} onChange={(event) => update(key, event.target.value)} style={{ accentColor: '#b6dd6f' }} />
            </label>
          ))}
          <button type="button" onClick={() => setSettings(defaults)} style={{ border: 0, borderRadius: 6, padding: '0.45rem 0.6rem', background: '#b6dd6f', color: '#13210e', cursor: 'pointer' }}>Reset study</button>
        </div>
      </div>
    </figure>
  )
}
