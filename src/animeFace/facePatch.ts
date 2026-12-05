import { PlaneGeometry } from "three"

const PATCH_SEGMENTS = 14

export function createFacePatch(width: number, height: number, radius: number) {
  const geometry = new PlaneGeometry(width, height, PATCH_SEGMENTS, PATCH_SEGMENTS)
  const position = geometry.attributes.position
  for (let index = 0; index < position.count; index++) {
    const around = position.getX(index) / radius
    const up = position.getY(index) / radius
    position.setXYZ(
      index,
      radius * Math.sin(around) * Math.cos(up),
      radius * Math.sin(up),
      radius * Math.cos(around) * Math.cos(up),
    )
  }
  geometry.computeVertexNormals()
  return geometry.translate(0, 0, -radius)
}
