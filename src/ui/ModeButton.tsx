import type { ReactNode } from "react"
import type { InterfaceSound } from "./interfaceSounds"
import "./modeButton.css"

type ModeButtonProps = {
  name: string
  icon: ReactNode
  tone: "red" | "green"
  sound?: InterfaceSound
  first?: boolean
  onClick: () => void
}

export function ModeButton({
  name,
  icon,
  tone,
  sound = "uiPress",
  first = false,
  onClick,
}: ModeButtonProps) {
  return (
    <button
      type="button"
      className="candy mode-button"
      data-tone={tone}
      data-sound={sound}
      data-first={first || undefined}
      onClick={onClick}
    >
      {icon}
      <span>{name}</span>
    </button>
  )
}
