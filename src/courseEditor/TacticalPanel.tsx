import type { ReactNode } from "react"

type TacticalPanelProps = { className?: string; children: ReactNode }

type PanelSectionProps = {
  title: string
  row?: boolean
  children: ReactNode
}

export function TacticalPanel({ className = "", children }: TacticalPanelProps) {
  return <div className={`tactical-panel pointer-events-auto p-2 ${className}`}>{children}</div>
}

export function PanelSection({ title, row = false, children }: PanelSectionProps) {
  return (
    <section>
      <h3 className="tactical-heading mb-1">{title}</h3>
      <div className={row ? "flex items-center gap-1" : "flex flex-col gap-1"}>{children}</div>
    </section>
  )
}
