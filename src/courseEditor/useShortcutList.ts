import { useMemo } from "react"
import { useAddPickerOpen } from "./addPicker"
import { EDIT_SHORTCUTS, PLAY_SHORTCUTS, type Shortcut } from "./editorShortcuts"
import { useLift } from "./lift"
import { padShortcuts } from "./padShortcuts"
import { useEditorDevice, usePadModifier, useSettingsOpen } from "./padState"

export function useShortcutList(playing: boolean): readonly Shortcut[] {
  const device = useEditorDevice()
  const lift = useLift()
  const picking = useAddPickerOpen()
  const setting = useSettingsOpen()
  const modifier = usePadModifier()

  return useMemo(() => {
    if (device === "keyboard" || device === "touch")
      return playing ? PLAY_SHORTCUTS : EDIT_SHORTCUTS
    return padShortcuts({
      family: device,
      playing,
      picking,
      setting,
      lift,
      modifier,
    })
  }, [device, playing, picking, setting, lift, modifier])
}
