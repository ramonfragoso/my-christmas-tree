import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { Color, Euler, type InstancedMesh, Matrix4, Quaternion, Vector3 } from "three"
import { createLabelAtlas } from "./playtestLabels"
import { playtestPieces } from "./playtestPieces"

const SHADES = ["#55595e", "#6c7177"].map((shade) => new Color(shade))

export function usePlaytestCourse() {
  const blocks = useRef<InstancedMesh>(null!)
  const { boxes, labels } = useMemo(playtestPieces, [])
  const atlas = useMemo(() => createLabelAtlas(labels), [labels])

  useEffect(
    () => () => {
      atlas.texture.dispose()
      atlas.geometry.dispose()
    },
    [atlas],
  )

  useLayoutEffect(() => {
    const matrix = new Matrix4()
    const turn = new Quaternion()
    const position = new Vector3()
    const scale = new Vector3()
    boxes.forEach(({ center, size, tilt }, index) => {
      turn.setFromEuler(new Euler(tilt, 0, 0))
      matrix.compose(position.fromArray(center), turn, scale.fromArray(size))
      blocks.current.setMatrixAt(index, matrix)
      blocks.current.setColorAt(index, SHADES[index % SHADES.length])
    })
    blocks.current.instanceMatrix.needsUpdate = true
    if (blocks.current.instanceColor) blocks.current.instanceColor.needsUpdate = true
    blocks.current.computeBoundingSphere()
  }, [boxes])

  return { blocks, boxes, atlas }
}
