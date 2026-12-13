import { ConvexHullCollider, RigidBody } from "@react-three/rapier"
import { useMemo } from "react"
import { Matrix4, Vector3 } from "three"
import { flattenPoints, outerHullPoints } from "@/models/hullPoints"
import { trianglesOf, verticesIn } from "@/models/meshSurface"
import { useModelPart } from "@/models/useModelPart"
import { CameraWall } from "./CameraWall"
import { TRUNK_MODEL, TRUNK_PART } from "./roomModels"
import { useTrunkTuning } from "./useTrunkTuning"

const FIXED = "fixed"

const COLUMN_BINS = { around: 24, up: 6 }

const widened = new Vector3()

export function TrunkCollider() {
  const { geometry } = useModelPart(TRUNK_MODEL, TRUNK_PART)
  const { scale, columnFrom, columnWidth } = useTrunkTuning()
  const outline = useMemo(
    () => outerHullPoints(geometry, { ...COLUMN_BINS, fromShare: columnFrom, reachDown: true }),
    [geometry, columnFrom],
  )
  const points = useMemo(
    () =>
      flattenPoints(outline, (point) =>
        point.multiplyScalar(scale).multiply(widened.set(columnWidth, 1, columnWidth)),
      ),
    [outline, scale, columnWidth],
  )
  const surface = useMemo(
    () => ({
      vertices: verticesIn(geometry, new Matrix4().makeScale(scale, scale, scale)),
      triangles: trianglesOf(geometry, TRUNK_PART),
    }),
    [geometry, scale],
  )

  return (
    <RigidBody type={FIXED} colliders={false}>
      <ConvexHullCollider key={`${scale}:${columnFrom}:${columnWidth}`} args={[points]} />
      <CameraWall key={`surface:${scale}`} {...surface} />
    </RigidBody>
  )
}
