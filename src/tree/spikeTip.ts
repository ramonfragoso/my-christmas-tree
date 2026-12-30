import { Box3, type BufferGeometry, Vector3 } from "three"

const TIP_DEPTH = 0.001

export function spikeTipOf(holder: BufferGeometry) {
  const position = holder.getAttribute("position")
  const point = new Vector3()
  const points = Array.from({ length: position.count }, (_, index) =>
    point.fromBufferAttribute(position, index).clone(),
  )
  const top = Math.max(...points.map(({ y }) => y))
  const tip = new Box3().setFromPoints(points.filter(({ y }) => y > top - TIP_DEPTH))
  const center = tip.getCenter(new Vector3()).setY(top)
  const radius = (tip.max.x - tip.min.x) / 2
  return { center, radius }
}
