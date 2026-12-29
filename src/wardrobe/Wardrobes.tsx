import type { RefObject } from "react"
import type { Object3D } from "three"
import type { Prop } from "@/courses/course"
import type { PropBox } from "@/props/usePropLooks"
import { useWardrobes } from "./useWardrobes"
import { useWardrobeTiles } from "./useWardrobeTiles"

type WardrobesProps = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  box: PropBox
  active: boolean
}

export function Wardrobes(wardrobes: WardrobesProps) {
  useWardrobes(wardrobes)
  const inCourse = wardrobes.props.some(({ kind }) => kind === "wardrobe")
  return inCourse ? <WardrobeTiles /> : null
}

function WardrobeTiles() {
  useWardrobeTiles()
  return null
}
