import type { ReactNode } from 'react'

export function WorkedExample({
  title,
  children,
  stage,
  code,
}: {
  title: string
  children: ReactNode
  stage: 'Vertex' | 'Fragment'
  code: string
}) {
  return (
    <section className="worked-example">
      <div>
        <h2>{title}</h2>
        {children}
      </div>
      <div className="shader-note">
        <span>{stage} shader</span>
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </section>
  )
}
