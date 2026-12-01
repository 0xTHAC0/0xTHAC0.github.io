import { useId, useState } from 'react'

function StudyShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="meadow-mini-study">
      <h3 className="meadow-mini-study__title">{title}</h3>
      {children}
    </section>
  )
}

export function WritingMeadowMiniStudies() {
  const [wind, setWind] = useState(0.55)
  const [daylight, setDaylight] = useState(0.8)
  const [regrowth, setRegrowth] = useState(0.35)
  const flowerId = useId().replace(/:/g, '')

  const blades = Array.from({ length: 9 }, (_, index) => {
    const x = 22 + index * 15
    const height = 34 + (index % 3) * 11
    const bend = wind * (9 + (index % 4) * 3)
    return <path key={index} d={`M ${x} 104 Q ${x + bend * 0.24} ${104 - height * 0.52} ${x + bend} ${104 - height}`} />
  })
  const petals = Array.from({ length: 10 }, (_, index) => {
    const angle = index * 36
    const reach = 14 + daylight * 7
    return <ellipse key={index} cx="82" cy={String(50 - reach)} rx="4" ry={String(7 + daylight * 3)} transform={`rotate(${angle} 82 50)`} />
  })
  const shoots = Array.from({ length: 12 }, (_, index) => {
    const x = 15 + index * 13
    const height = 13 + regrowth * (27 + (index % 4) * 7)
    return <path key={index} d={`M ${x} 104 Q ${x - 2} ${104 - height * 0.5} ${x + (index % 2 ? 3 : -3)} ${104 - height}`} />
  })

  return (
    <div className="meadow-mini-studies" aria-label="Three interactive meadow studies">
      <StudyShell title="Wind field">
        <svg viewBox="0 0 150 120" role="img" aria-label="Grass blades bending in changing wind">
          <path className="meadow-mini-study__ground" d="M 8 105 H 142" />
          <path className="meadow-mini-study__air" d={`M 18 ${30 + wind * 8} C 54 ${15 - wind * 8}, 92 ${42 + wind * 7}, 132 ${22 - wind * 5}`} />
          <g className="meadow-mini-study__grass">{blades}</g>
        </svg>
        <label>Wind <output>{Math.round(wind * 100)}%</output><input aria-label="Wind strength" type="range" min="0" max="1" step="0.01" value={wind} onChange={(event) => setWind(Number(event.target.value))} /></label>
      </StudyShell>

      <StudyShell title="Flower clock">
        <svg viewBox="0 0 150 120" role="img" aria-label="Flower opening with daylight">
          <defs><radialGradient id={flowerId}><stop stopColor="#fff6b8" /><stop offset="1" stopColor="#d5942e" /></radialGradient></defs>
          <path className="meadow-mini-study__ground" d="M 8 105 H 142" />
          <path className="meadow-mini-study__stem" d="M 82 104 Q 75 76 82 54" />
          <g className="meadow-mini-study__petals" style={{ opacity: 0.35 + daylight * 0.65 }}>{petals}</g>
          <circle cx="82" cy="50" r="8" fill={`url(#${flowerId})`} />
        </svg>
        <label>Daylight <output>{Math.round(daylight * 100)}%</output><input aria-label="Flower daylight" type="range" min="0" max="1" step="0.01" value={daylight} onChange={(event) => setDaylight(Number(event.target.value))} /></label>
      </StudyShell>

      <StudyShell title="Cut and regrow">
        <svg viewBox="0 0 150 120" role="img" aria-label="Grass growing back after a cut">
          <path className="meadow-mini-study__ground" d="M 8 105 H 142" />
          <path className="meadow-mini-study__cut" d="M 12 75 L 138 67" />
          <g className="meadow-mini-study__grass meadow-mini-study__grass--regrowth">{shoots}</g>
        </svg>
        <label>Regrowth <output>{Math.round(regrowth * 100)}%</output><input aria-label="Grass regrowth" type="range" min="0" max="1" step="0.01" value={regrowth} onChange={(event) => setRegrowth(Number(event.target.value))} /></label>
      </StudyShell>
    </div>
  )
}
