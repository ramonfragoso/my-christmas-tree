import type { ReactNode } from "react"

type SubmenuProps = { isOpen: boolean; children: ReactNode; className?: string }

export function Submenu({ isOpen, children, className = "" }: SubmenuProps) {
  return (
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? "opacity-100" : "max-h-0 opacity-0"} ${className}`}
    >
      <div className="space-y-2 pt-2">{children}</div>
    </div>
  )
}
