import type { HTMLAttributes, Ref } from "react"
import "./ui.css"

type CoatPanelProps = HTMLAttributes<HTMLDivElement> & {
  title: string
  ref?: Ref<HTMLDivElement>
}

export function CoatPanel({ title, className = "", children, ...props }: CoatPanelProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`ui coat fluffy ${className}`}
      {...props}
    >
      <div className="coat-inside">
        <h2 className="coat-title">{title}</h2>
        <div className="stripe-rule" />
        {children}
      </div>
    </div>
  )
}
