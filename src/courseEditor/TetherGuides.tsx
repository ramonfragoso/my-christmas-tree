import { useMemo } from "react"
import { Euler, MathUtils, Quaternion, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { lookOf } from "@/props/propModels"
import { usePropLooks } from "@/props/usePropLooks"
import { rimTopOf } from "@/tethers/tetherEnds"
import { GuideLines } from "./GuideLines"
import { SELECTION_COLOR } from "./selectionColor"

const MARKER_RADIUS = 0.3

const MARKER_SEGMENTS = 12

const angles = new Euler()

const turn = new Quaternion()

export function TetherGuides({ props }: { props: readonly Prop[] }) {
  const looks = usePropLooks()
  const tied = useMemo(() => props.filter((prop) => prop.kind === "target" && prop.tether), [props])
  const ends = useMemo(
    () =>
      tied.flatMap((prop) => {
        const face = looks[lookOf(prop)]?.face
        if (!face) return []
        angles.set(...(prop.rotation.map(MathUtils.degToRad) as [number, number, number]))
        const rim = rimTopOf(face, prop.scale, new Vector3())
          .applyQuaternion(turn.setFromEuler(angles))
          .add(new Vector3(...prop.position))
        return [rim, new Vector3(...prop.tether!.to)]
      }),
    [tied, looks],
  )

  return (
    <>
      <GuideLines ends={ends} color={SELECTION_COLOR} />
      {tied.map((prop, index) => (
        <mesh key={index} position={prop.tether!.to}>
          <sphereGeometry args={[MARKER_RADIUS, MARKER_SEGMENTS, MARKER_SEGMENTS]} />
          <meshBasicMaterial color={SELECTION_COLOR} wireframe />
        </mesh>
      ))}
    </>
  )
}
