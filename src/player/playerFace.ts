import { type Object3D, Vector3 } from "three"
import { AnimeFace } from "@/animeFace/AnimeFace"
import { measureHead } from "@/animeFace/headFit"

export const FACE_ANCHOR = { node: "head", frontTurn: Math.PI }

export function attachPlayerFace(model: Object3D) {
  const anchor = model.getObjectByName(FACE_ANCHOR.node)
  if (!anchor)
    throw new Error(`The Player Model has no "${FACE_ANCHOR.node}" node; export it again`)
  const head = measureHead(anchor, anchor, model)
  const face = new AnimeFace()
  face.root.rotation.y = FACE_ANCHOR.frontTurn
  const headCenter = anchor.localToWorld(new Vector3().copy(head.center))
  anchor.add(face.root)
  return { face, head, headCenter }
}
