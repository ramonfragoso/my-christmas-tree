import type { ButtonHTMLAttributes } from "react"
import type { InterfaceSound } from "./interfaceSounds"
import "./ui.css"

type CandyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "red" | "green" | "gold"
  size?: "medium" | "large"
  sound?: InterfaceSound
  first?: boolean
}

export function CandyButton({
  tone = "red",
  size = "medium",
  sound = "uiPress",
  first = false,
  className = "",
  children,
  ...props
}: CandyButtonProps) {
  return (
    <button
      type="button"
      className={`candy ${className}`}
      data-tone={tone}
      data-size={size}
      data-sound={sound}
      data-first={first || undefined}
      {...props}
    >
      {children}
    </button>
  )
}
