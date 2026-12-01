import { lazy, Suspense } from 'react'

const WritingBladeInTuftPreview = lazy(() =>
  import('@/components/writings/WritingBladeInTuftPreview').then((module) => ({ default: module.WritingBladeInTuftPreview })),
)

export function WritingBladeInTuftPreviewLazy() {
  return (
    <Suspense fallback={<p>Loading blade study…</p>}>
      <WritingBladeInTuftPreview />
    </Suspense>
  )
}
