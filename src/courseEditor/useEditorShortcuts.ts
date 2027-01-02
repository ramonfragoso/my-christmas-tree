import { useEffect } from "react"
import { currentDraft } from "./courseDraft"
import { handleEditorKey } from "./editorShortcuts"
import { isTyping } from "@/input/typing"
import { flyLook } from "./useFlyCamera"

export function useEditorShortcuts() {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (isTyping(event) || event.repeat || !currentDraft()) return
      handleEditorKey(event, flyLook.looking)
    }

    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      if (currentDraft()?.dirty) event.preventDefault()
    }

    window.addEventListener("keydown", handleKey)
    window.addEventListener("beforeunload", warnBeforeLeaving)
    return () => {
      window.removeEventListener("keydown", handleKey)
      window.removeEventListener("beforeunload", warnBeforeLeaving)
    }
  }, [])
}
