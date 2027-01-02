import { type ReactNode, useRef } from "react"
import { BackButton } from "@/ui/BackButton"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { useMenuFocus } from "@/ui/useMenuFocus"
import "./modeMenu.css"

const HINTS = [
  { controls: ["choose", "confirm"], does: "Choose" },
  { controls: ["cancel"], does: "Back" },
] as const

type ModeMenuProps = { onBack: () => void; children: ReactNode }

export function ModeMenu({ onBack, children }: ModeMenuProps) {
  const menu = useRef<HTMLDivElement>(null)

  useMenuFocus(menu, {
    cancel() {
      playInterfaceSound("uiBack")
      onBack()
    },
  })

  return (
    <div className="mode-menu">
      <div className="mode-menu-back">
        <BackButton onClick={onBack} />
      </div>
      <div ref={menu} className="mode-menu-choices">
        {children}
      </div>
      <Hints hints={HINTS} />
    </div>
  )
}
