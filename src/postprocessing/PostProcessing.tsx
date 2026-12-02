import { useFrame } from "@react-three/fiber"
import { drawsScene } from "@/loading/loading"
import type { PostProcessing as Pipeline } from "./postProcessing"
import { usePostProcessing } from "./usePostProcessing"

const TAKES_OVER_RENDERING = 1

export function PostProcessing() {
  const postProcessing = usePostProcessing()
  return postProcessing && <PipelineRendering postProcessing={postProcessing} />
}

function PipelineRendering({ postProcessing }: { postProcessing: Pipeline }) {
  useFrame(() => {
    if (drawsScene()) postProcessing.renderPipeline.render()
  }, TAKES_OVER_RENDERING)
  return null
}
