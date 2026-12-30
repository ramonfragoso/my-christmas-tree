import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo } from "react"
import { CylinderGeometry, Matrix4, MeshStandardMaterial, type Object3D, Vector3 } from "three"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { placeRopeSegment } from "@/plungers/Ropes"
import { stepRopeChain } from "@/plungers/ropeChain"
import { useKeptInstances } from "@/render/keptInstances"
import { DRAW_ROPES_PRIORITY, GRAVITY } from "@/world/physicsSettings"
import { MOST_TETHER_SEGMENTS } from "./tetherEnds"
import type { TetherTie, TetherTies } from "./useTethers"

const UNIT_RADIUS = 1

const UNIT_HEIGHT = 1

const ROUND_SIDES = 6

const TETHER_ROUGHNESS = 0.9

const matrix = new Matrix4()

const from = new Vector3()

const to = new Vector3()

type TethersProps = {
  ties: TetherTies
  count: number
  shown: RefObject<(Object3D | null)[]>
  thickness: number
  color: string
}

const look = { made: null as { geometry: CylinderGeometry; material: MeshStandardMaterial } | null }

function ropeLook() {
  look.made ??= {
    geometry: new CylinderGeometry(UNIT_RADIUS, UNIT_RADIUS, UNIT_HEIGHT, ROUND_SIDES),
    material: fadeNearCamera(new MeshStandardMaterial({ roughness: TETHER_ROUGHNESS })),
  }
  return look.made
}

export function Tethers({ ties, count, shown, thickness, color }: TethersProps) {
  const capacity = count * MOST_TETHER_SEGMENTS
  const { geometry, material } = ropeLook()

  const [mesh] = useKeptInstances([
    {
      name: "tethers",
      geometry,
      material,
      capacity: capacity,
      receiveShadow: false,
    },
  ])

  useEffect(() => {
    material.color.set(color)
  }, [material, color])

  useFrame((_, delta) => {
    let drawn = 0
    for (const tie of ties.current ?? []) {
      if (!endsOf(tie, shown.current)) continue
      stepRopeChain(tie.chain, from, to, GRAVITY[1], delta, tie.chainTuning)
      const points = tie.chain.points
      for (let index = 1; index < points.length; index++) {
        placeRopeSegment(points[index - 1], points[index], thickness, matrix)
        mesh.setMatrixAt(drawn, matrix)
        drawn += 1
      }
    }
    mesh.count = drawn
    mesh.instanceMatrix.needsUpdate = true
  }, DRAW_ROPES_PRIORITY)

  return null
}

function endsOf(tie: TetherTie, shown: readonly (Object3D | null)[]) {
  const target = shown[tie.target]
  if (!target) return false
  target.updateWorldMatrix(true, false)
  target.localToWorld(from.copy(tie.rim))
  const anchor = tie.anchorProp === null ? null : shown[tie.anchorProp]
  if (!anchor) {
    to.copy(tie.anchorWorld)
    return true
  }
  anchor.updateWorldMatrix(true, false)
  anchor.localToWorld(to.copy(tie.anchorLocal))
  return true
}
