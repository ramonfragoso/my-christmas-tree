import type { ButtonHTMLAttributes } from "react"

type TacticalButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  shortcut?: string
  active?: boolean
  tone?: "plain" | "danger" | "go"
}

export function TacticalButton({
  shortcut,
  active = false,
  tone = "plain",
  className = "",
  children,
  ...props
}: TacticalButtonProps) {
  return (
    <button
      type="button"
      className={`tactical-button ${className}`}
      data-active={active}
      data-tone={tone}
      {...props}
    >
      <span className="truncate">{children}</span>
      {shortcut && <kbd className="tactical-key">{shortcut}</kbd>}
    </button>
  )
}
