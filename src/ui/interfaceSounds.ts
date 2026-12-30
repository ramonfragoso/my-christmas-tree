import { type RefObject, useEffect } from "react"
import { isPointing } from "@/input/useFollowedInput"
import { preloadSounds } from "@/sound/audioEngine"
import { playSound } from "@/sound/playSound"
import type { SoundName } from "@/sound/sounds"
import { useAudioUnlock } from "@/sound/useAudioUnlock"

export type InterfaceSound = Extract<SoundName, `ui${string}`>

export const INTERFACE_SOUNDS: InterfaceSound[] = [
  "uiHover",
  "uiPress",
  "uiConfirm",
  "uiBack",
  "uiJingle",
  "uiCurtain",
  "uiStarCount",
  "uiRefuse",
  "uiAppear",
  "uiReturn",
]

const SOUNDING = "[data-sound]"

const FOCUS_SOUNDING = "[data-sound], [role=slider]"

const MOUSE = "mouse"

const PITCH_SPREAD = 0.6

export function playInterfaceSound(name: InterfaceSound, pitch = 0) {
  const spread = (Math.random() - 0.5) * 2 * PITCH_SPREAD
  playSound(name, { pitch: pitch + spread, forInterface: true })
}

export function useInterfaceSounds(stage: RefObject<HTMLElement | null>) {
  useAudioUnlock()

  useEffect(() => {
    preloadSounds(INTERFACE_SOUNDS)
    const root = stage.current
    if (!root) return
    let hovered: Element | null = null

    function handleOver(event: PointerEvent) {
      const over = soundingAt(event.target)
      if (event.pointerType !== MOUSE || over === hovered) return
      hovered = over
      if (over && !isDisabled(over)) playInterfaceSound("uiHover")
    }

    function handleFocus(event: FocusEvent) {
      if (!isPointing() && focusSounds(event.target)) playInterfaceSound("uiHover")
    }

    function handleClick(event: MouseEvent) {
      const clicked = soundingAt(event.target)
      if (clicked) playInterfaceSound(clicked.dataset.sound as InterfaceSound)
    }

    root.addEventListener("pointerover", handleOver)
    root.addEventListener("focusin", handleFocus)
    root.addEventListener("click", handleClick, { capture: true })
    return () => {
      root.removeEventListener("pointerover", handleOver)
      root.removeEventListener("focusin", handleFocus)
      root.removeEventListener("click", handleClick, { capture: true })
    }
  }, [stage])
}

function soundingAt(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>(SOUNDING) : null
}

function isDisabled(element: HTMLElement) {
  return element.matches(":disabled")
}

function focusSounds(target: EventTarget | null) {
  return target instanceof Element && target.matches(FOCUS_SOUNDING)
}
