import { useThrowing } from "@/throwing/useThrowing"
import { useInteract } from "./useInteract"

export function Interact() {
  useInteract()
  useThrowing()
  return null
}
