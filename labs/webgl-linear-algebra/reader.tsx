import { createRoot } from 'react-dom/client'
import { lazy, Suspense, type ComponentType } from 'react'
import { LearningPath } from './LearningPath'
import './reader.css'

const topics = [
  'Basis vectors',
  'Inverse sampling',
  'Dot products',
  'Matrix composition',
  'Rotation around a pivot',
  'Points and directions',
  'Perspective division',
  'Perspective projection',
  'Field of view',
  'Aspect ratio',
]
const modules = import.meta.glob<{ default: ComponentType }>(
  './lessons/*.mdx',
)
const chapters = Object.keys(modules)
  .sort()
  .map((path) => lazy(modules[path]))
const number = Number(new URLSearchParams(location.search).get('lesson'))
const current =
  Number.isInteger(number) && number >= 1 && number <= chapters.length
    ? number
    : 1
const Chapter = chapters[current - 1]
document.title = topics[current - 1] + ' · Linear algebra in WebGL'

createRoot(document.getElementById('root')!).render(
  <>
    <a className="skip-link" href="#lesson">Skip to lesson</a>
    <header>
      <strong className="reader-brand">
        <span aria-hidden="true">◩</span> Linear algebra in WebGL
      </strong>
      <LearningPath topics={topics} current={current} />
    </header>
    <article id="lesson" tabIndex={-1}>
      <div className="chapter-line">
        <span>
          Lesson {current} of {chapters.length}
        </span>
        <strong>{topics[current - 1]}</strong>
        <div className="lesson-progress" aria-hidden="true">
          {topics.map((topic, i) => (
            <i key={topic} className={i < current ? 'filled' : undefined} />
          ))}
        </div>
      </div>
      <Suspense fallback={<p role="status">Loading lesson…</p>}>
        <Chapter />
      </Suspense>
    </article>
    <footer>
      {current > 1 && (
        <a href={'?lesson=' + (current - 1)}>← {topics[current - 2]}</a>
      )}
      {current < chapters.length && (
        <a href={'?lesson=' + (current + 1)}>Next · {topics[current]} →</a>
      )}
    </footer>
  </>,
)
