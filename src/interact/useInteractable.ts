import { useEffect } from "react"
import { addInteractable, type Interactable } from "./interactables"

export function useInteractable(interactable: Interactable) {
  useEffect(() => addInteractable(interactable), [interactable])
}
