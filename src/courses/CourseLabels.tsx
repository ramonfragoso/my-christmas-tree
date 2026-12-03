import { useEffect, useMemo } from "react"
import type { CourseLabel } from "./course"
import { createLabelAtlas } from "./courseLabels"

export function CourseLabels({ labels }: { labels: readonly CourseLabel[] }) {
  if (labels.length === 0) return null
  return <ShownCourseLabels labels={labels} />
}

function ShownCourseLabels({ labels }: { labels: readonly CourseLabel[] }) {
  const atlas = useMemo(() => createLabelAtlas(labels), [labels])

  useEffect(
    () => () => {
      atlas.texture.dispose()
      atlas.geometry.dispose()
    },
    [atlas],
  )

  return (
    <mesh geometry={atlas.geometry}>
      <meshBasicMaterial map={atlas.texture} transparent depthWrite={false} />
    </mesh>
  )
}
