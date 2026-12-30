import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import type { Mesh } from "three"
import { loading } from "@/loading/loading"
import { createSparkleMaterial } from "./sparkleMaterial"
import { advanceSparkles, anySparkles, sparkleGeometry } from "./sparklePool"

export function Sparkles() {
  const mesh = useRef<Mesh>(null!)
  const geometry = useMemo(sparkleGeometry, [])
  const { material, now } = useMemo(createSparkleMaterial, [])

  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    now.value = advanceSparkles(delta)
    mesh.current.visible = loading.stage !== "ready" || anySparkles()
  })

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={2}
      dispose={null}
    />
  )
}
