import { createRoot } from 'react-dom/client'
import type { ComponentType } from 'react'
import './reader.css'

const topics = [
  'Basis vectors',
  'Inverse sampling',
  'Dot products',
  'Matrix composition',
  'Rotation around a pivot',
  'Points and directions',
  'Perspective division',
]
const modules = import.meta.glob<{ default: ComponentType }>(
  './lessons/*.mdx',
  { eager: true },
)
const chapters = Object.keys(modules)
  .sort()
  .map((path) => modules[path].default)
const number = Number(new URLSearchParams(location.search).get('lesson'))
const current =
  Number.isInteger(number) && number >= 1 && number <= chapters.length
    ? number
    : 1
const Chapter = chapters[current - 1]
document.title = topics[current - 1] + ' · Linear algebra in WebGL'

createRoot(document.getElementById('root')!).render(
  <>
    <header>
      <strong className="reader-brand">
        <span aria-hidden="true">◩</span> Linear algebra in WebGL
      </strong>
      <nav aria-label="Learning path">
        <details>
          <summary>Learning path</summary>
          <ol>
            {topics.map((topic, i) => (
              <li key={topic}>
                <a
                  href={'?lesson=' + (i + 1)}
                  aria-current={current === i + 1 ? 'page' : undefined}
                >
                  {topic}
                </a>
              </li>
            ))}
          </ol>
        </details>
      </nav>
    </header>
    <article>
      <div className="chapter-line">
        <span>
          Lesson {current} of {chapters.length}
        </span>
        {current > 1 && (
          <a href={'?lesson=' + (current - 1)}>← {topics[current - 2]}</a>
        )}
      </div>
      <Chapter />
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
