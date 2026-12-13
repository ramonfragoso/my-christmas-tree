import { type BufferGeometry, Matrix4, Vector3 } from "three"

const placed = new Vector3()

const UNMOVED = new Matrix4()

export function verticesIn(geometry: BufferGeometry, matrix: Matrix4 = UNMOVED) {
  const position = geometry.getAttribute("position")
  const vertices = new Float32Array(position.count * 3)
  for (let index = 0; index < position.count; index++) {
    placed
      .fromBufferAttribute(position, index)
      .applyMatrix4(matrix)
      .toArray(vertices, index * 3)
  }
  return vertices
}

export function trianglesOf(geometry: BufferGeometry, name: string) {
  if (!geometry.index) throw new Error(`"${name}" has no triangle indices`)
  return Uint32Array.from(geometry.index.array)
}
