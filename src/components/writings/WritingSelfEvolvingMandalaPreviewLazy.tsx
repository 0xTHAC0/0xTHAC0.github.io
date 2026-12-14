import { lazy, Suspense } from 'react'

import type { WritingSelfEvolvingMandalaPreviewProps } from '@/components/writings/WritingSelfEvolvingMandalaPreview'

const WritingSelfEvolvingMandalaPreview = lazy(() =>
  import('@/components/writings/WritingSelfEvolvingMandalaPreview').then((module) => ({ default: module.WritingSelfEvolvingMandalaPreview })),
)

export function WritingSelfEvolvingMandalaPreviewLazy(props: WritingSelfEvolvingMandalaPreviewProps) {
  return (
    <Suspense fallback={<figure className="writing-generative-play-preview writing-generative-play-preview--skeleton" aria-busy="true"><figcaption className="writing-preview-controls__bar">Loading self-evolving mandala…</figcaption><div className="writing-generative-play-preview__canvas-wrap" style={{ height: `${props.height ?? 360}px` }} /></figure>}>
      <WritingSelfEvolvingMandalaPreview {...props} />
    </Suspense>
  )
}
