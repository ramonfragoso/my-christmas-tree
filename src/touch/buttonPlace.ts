import type { CSSProperties } from "react"
import type { PlacedButton, TouchTuning } from "./useTouchTuning"

const LABEL_SHARE = 0.19

export function buttonPlace(tuning: TouchTuning, button: PlacedButton): CSSProperties {
  const { buttonScale, buttonOpacity } = tuning
  const size = tuning[`${button}Size`] * buttonScale
  const right = tuning[`${button}Right`] * buttonScale
  const bottom = tuning[`${button}Bottom`] * buttonScale
  return {
    width: size,
    height: size,
    right: `calc(${right}px + var(--safe-right, 0px))`,
    bottom: `calc(${bottom}px + var(--safe-bottom, 0px))`,
    fontSize: size * LABEL_SHARE,
    opacity: buttonOpacity,
  }
}
