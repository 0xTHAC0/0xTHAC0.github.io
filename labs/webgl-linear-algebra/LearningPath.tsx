import { useEffect, useRef } from 'react'

export function LearningPath({ topics, current }: { topics: string[]; current: number }) {
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function dismiss(event: Event) {
      const node = menu.current
      if (!node?.open) return
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return
        node.querySelector('summary')?.focus()
      } else if (event.target instanceof Node && node.contains(event.target)) {
        return
      }
      node.open = false
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  return (
    <nav aria-label="Learning path">
      <details ref={menu}>
        <summary>Learning path</summary>
        <ol>
          {topics.map((topic, i) => (
            <li key={topic}>
              <a
                href={'?lesson=' + (i + 1)}
                aria-current={current === i + 1 ? 'page' : undefined}
              >
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span> {topic}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  )
}
